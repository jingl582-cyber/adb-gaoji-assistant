);
/* ================================================================
 * 安装进度百分比（V2.0.10）
 *
 * 背景：`adb install` **不输出任何进度**（不像 `adb push` 有 "1234 KB/s (xx%)"），
 * 它在设备端做 streamed install，全程只有一行最终结果。所以「真实逐字节百分比」
 * 在物理上拿不到 —— 谁要说能拿到，那是编的。
 *
 * 用户诉求「想看到 10%、20%、30%…一直往上走」如何满足？
 *   **阶段锚点 + 前端补间**：
 *     1. 主进程在安装过程的真实节点上报「阶段」（准备 / 传输 / 设备端安装 / 分身同步 / 完成）；
 *     2. 每个阶段有一个百分比区间（见 STAGE_RANGES），进入阶段就从区间起点开始；
 *     3. 前端在区间内按时间平滑补间，数字持续往上爬，不会长时间卡住，也不会没装完就先到 100%。
 *
 *   这是所有拿不到真实字节进度的安装器的通行做法（含 Android 官方 Play 商店）。
 *
 * V2.0.10 修复（用户实测反馈）：V2.0.9 的补间在「爬到阶段上限」时会**完全静止**
 * （transfer 上限 72%，大包传输十几秒就卡在 72% 不动，用户以为卡死）。
 * 现在改成 **软上限 + 慢速蠕升**：
 *   - 到阶段上限前：按剩余距离渐近加速→减速，快速逼近；
 *   - 到阶段上限后：以 **1% / 3 秒** 的最低速度继续向上蠕升，直到该阶段的
 *     「蠕升天花板」（cap + 18，且不超过 99）；
 *   - 除 done 外永不越过 99，真实阶段事件到来时用 max() 接管，绝不倒退。
 *   这样任何一帧都在动，「不动」这个观感被彻底消除。
 *
 * 红线：
 *   - 只增不减：任何输入都不能让百分比回退（用户会以为出错了）；
 *   - 不虚报 100%：只有 done 阶段才允许到 100；
 *   - 没有事件也不静止：到阶段上限后继续极慢蠕升，永不 hard stop。
 *
 * 纯函数，不依赖 electron / DOM / adb，主进程与渲染进程共用。
 * 返回值可以是小数（界面负责四舍五入显示），这样低速蠕升才不会被整数取整吃掉。
 * ================================================================ */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.INSTALL_PROGRESS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** 阶段 → 百分比区间 [起点, 上限]。上限均 < 100，避免「还没完就显示 100%」。 */
  var STAGE_RANGES = {
    prepare: [0, 12],
    transfer: [12, 72],
    commit: [72, 95],
    clone: [95, 99],
    done: [100, 100]
  };

  var STAGE_ORDER = ['prepare', 'transfer', 'commit', 'clone', 'done'];

  var STAGE_LABELS = {
    prepare: '正在校验安装包…',
    transfer: '正在传输到手机…',
    commit: '手机正在安装…',
    clone: '正在同步分身…',
    done: '安装完成'
  };

  /** 除 done 外，任何阶段最多蠕升到 99，绝不虚报 100。 */
  var HARD_CAP = 99;

  /** 兼容旧的 headroom 常量（保留导出，避免外部按老值判断）。 */
  var CREEP_HEADROOM = 18;

  /**
   * 蠕升曲线：**渐近逼近 99**，而不是撞到某个天花板就停。
   *
   * 为什么放弃了「阶段天花板」方案：实测 176MB 装 23 秒、32MB 装 18 秒，
   * 时长随包大小和机型浮动很大。任何一个固定天花板（72、95、97）都只是把
   * 「卡在 72%」换成「卡在 95%」——用户还是会看到数字冻住。
   *
   * 现在改成：过了阶段上限后，每帧步长 = max(MIN, 剩余距离 × RATIO)，
   *   - 离 99 远 → 步子大（72% 处约 1% / 1.5 秒，肉眼明显在动）；
   *   - 离 99 近 → 步子自动缩小（95% 处约 1% / 6 秒）；
   *   - 永远 > 0 → **任何一帧都在推进，不存在"静止"这个状态**。
   *
   * 实测标定：72% → 99% 全程约 120 秒，覆盖从 20 秒小包到 2 分钟超大包的
   * 全部真实安装时长，正常安装绝不会爬到一半就停。
   */
  var CREEP_RATIO = 0.003;

  /** 蠕升最低步长（120ms/帧时约 1% / 10 秒）—— 保证渐近到 99 的最后一段仍在动。 */
  var MIN_CREEP = 0.012;

  /** 上限前的单帧最小步长，保证有下限推进（不会被浮点取整吞掉）。 */
  var MIN_STEP = 0.25;

  /**
   * 算某个阶段内的插值百分比。
   * @param {string} stage 阶段名
   * @param {number} ratio 该阶段内的完成比例 0~1
   * @returns {number} 0~100 的整数百分比
   */
  function stagePercent(stage, ratio) {
    var range = STAGE_RANGES[stage];
    if (!range) return 0;
    var clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
    return Math.round(range[0] + (range[1] - range[0]) * clamped);
  }

  /**
   * 把「当前阶段 + 阶段内比例」换算成展示百分比，并保证单调递增。
   * @param {object} state 上一次的进度状态 { stage, percent }
   * @param {string} stage 新阶段
   * @param {number} ratio 阶段内比例 0~1
   * @returns {{stage: string, percent: number}}
   */
  function advanceProgress(state, stage, ratio) {
    var prev = state && typeof state === 'object' ? state : {};
    var prevPercent = Math.max(0, Math.min(100, Number(prev.percent) || 0));
    var prevStageIndex = STAGE_ORDER.indexOf(prev.stage);
    var nextStageIndex = STAGE_ORDER.indexOf(stage);

    // 阶段回退视为无效输入：保持旧阶段与旧百分比，绝不倒退。
    if (nextStageIndex >= 0 && prevStageIndex >= 0 && nextStageIndex < prevStageIndex) {
      return { stage: prev.stage, percent: prevPercent };
    }

    var candidate = stagePercent(stage, ratio);
    // 只增不减；且除 done 外不得达到 100。
    var capped = stage === 'done' ? 100 : Math.min(candidate, HARD_CAP);
    return { stage: stage, percent: Math.max(prevPercent, capped) };
  }

  /**
   * 某阶段允许蠕升到的上限。除 done 外一律是 HARD_CAP(99)。
   *
   * 不再有「每个阶段一个天花板」——那只会把卡死点从 72% 挪到 95%。
   * @param {string} stage 阶段名
   * @returns {number}
   */
  function creepCeiling(stage) {
    if (stage === 'done') return 100;
    return HARD_CAP;
  }

  /**
   * 前端补间用：给当前显示百分比和当前阶段，算出这一帧该爬到哪。
   *
   * 两段速度：
   *   1. 还没到阶段上限 —— 剩余越多步子越大，逼近时减速（看起来像真实进度）。
   *   2. 已到阶段上限 —— **不再 hard stop**，改为极慢蠕升（1% / 3 秒），
   *      一直爬到蠕升天花板为止。这是 V2.0.10 针对「卡在 72% 不动」的修复。
   *
   * @param {number} current 当前显示百分比（可为小数）
   * @param {string} stage 当前阶段
   * @param {number} tickMs 每帧间隔（毫秒），默认 120
   * @returns {number} 下一帧应显示的百分比（可能带小数，界面四舍五入显示）
   */
  function stepTowardStageCap(current, stage, tickMs) {
    var range = STAGE_RANGES[stage];
    if (!range) return current;
    var now = Number(current) || 0;
    if (stage === 'done') return 100;

    // 帧长换算：120ms 为基准，避免定时器漂移导致速度快慢不一。
    var scale = Math.max(0.1, Math.min(3, (Number(tickMs) || 120) / 120));
    var cap = range[1];

    if (now < cap) {
      // 逼近阶段上限：剩余越多步子越大，接近时减速。
      var remaining = cap - now;
      var step = Math.max(MIN_STEP, Math.min(6, remaining * 0.08)) * scale;
      return Math.min(cap, now + step);
    }

    // 已到（或超过）阶段上限：**渐近逼近 99，永不静止**。
    // 步长随剩余距离缩小，但没有下限地趋零 —— 每帧至少走 MIN_CREEP。
    var ceiling = creepCeiling(stage);
    if (now >= ceiling) return ceiling;
    var gap = ceiling - now;
    var creep = Math.max(MIN_CREEP, gap * CREEP_RATIO) * scale;
    return Math.min(ceiling, now + creep);
  }

  /**
   * V2.0.11 只增不减闸门（用户实测「装到二十几% 突然回 0 重来」的根治）。
   *
   * 背景：前端在用户点按钮的那一刻就 showInstallProgress() 把进度条摆出来并从 0 开始
   * 爬补间；但主进程的 start / item 事件要等「读包名 + 拍分身快照」跑完才到达 ——
   * 手机有 11 个分身时要对每个执行 pm list packages，得好几秒。等事件姗姗来迟，
   * 里面写的 0% 就把已经爬到二十几%的进度弹回 0，用户看到的就是「重新开始」。
   *
   * 这道闸门保证：除「新任务真正开始」（forceReset，只有 showInstallProgress 传）
   * 之外，任何写入都不能把进度往回拨。迟到的 start/item 事件目标值更小 → 保持当前值；
   * 正常的递增（item-done / stage / done）→ 照常放行。
   *
   * @param {number} current 当前进度（含小数）
   * @param {number} target  本次想写入的进度（可为 0~100 或按比例传进来的值）
   * @param {boolean} forceReset 是否强制重置（仅新任务开始时为 true）
   * @returns {number} 闸门后的进度，0~100，只增不减
   */
  function applyProgressGate(current, target, forceReset) {
    var next = Math.max(0, Math.min(100, Number(target) || 0));
    if (forceReset === true) return next;
    var cur = Number(current);
    if (Number.isFinite(cur) && next < cur) return cur;
    return next;
  }

  /** 取阶段的中文说明。 */
  function stageLabel(stage) {
    return STAGE_LABELS[stage] || '';
  }

  return {
    STAGE_RANGES: STAGE_RANGES,
    STAGE_ORDER: STAGE_ORDER,
    STAGE_LABELS: STAGE_LABELS,
    HARD_CAP: HARD_CAP,
    CREEP_RATIO: CREEP_RATIO,
    MIN_CREEP: MIN_CREEP,
    CREEP_HEADROOM: CREEP_HEADROOM,
    stagePercent: stagePercent,
    advanceProgress: advanceProgress,
    creepCeiling: creepCeiling,
    stepTowardStageCap: stepTowardStageCap,
    applyProgressGate: applyProgressGate,
    stageLabel: stageLabel
  };
}