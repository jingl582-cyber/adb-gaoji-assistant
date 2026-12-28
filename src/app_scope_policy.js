};
/**
 * 应用管理「作用范围」策略（V2.0）。
 *
 * 背景：V1.2.1 起，安装侧 clone_policy.js 已经懂多用户分身；
 * 但卸载 / 清数据 / 冻结 / 解冻这些写操作一直写死 `--user 0`，
 * 在多分身机型上表现为「主空间卸干净了，分身里图标还在」。
 *
 * 用户拍板三档作用范围：
 *   - primary  仅主空间（默认，与旧版行为完全一致，零回归）
 *   - existing 主空间 + 已有该应用的分身（与安装策略对称）
 *   - all      全部运行中的空间
 *
 * ★ 红线：本模块只用于「写操作」（卸载/清数据/冻结/解冻），
 *   绝不涉及「把应用装进分身」。因此天然不会触犯 V1.2.1 那条
 *   「绝不把应用装进原本没有的分身」的血泪教训。
 *
 * 纯函数，主进程与渲染进程共用，配单元测试固定行为。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.APP_SCOPE_POLICY = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PRIMARY_USER = 0;

  const SCOPES = Object.freeze({
    PRIMARY: 'primary',
    EXISTING: 'existing',
    ALL: 'all'
  });

  // 危险操作默认保持旧行为：只作用于主空间。
  // 想联动分身必须让用户在界面上主动选档，绝不悄悄改变默认值。
  const DEFAULT_SCOPE = SCOPES.PRIMARY;

  const SCOPE_LABELS = Object.freeze({
    [SCOPES.PRIMARY]: '仅主空间',
    [SCOPES.EXISTING]: '主空间 + 已有该应用的分身',
    [SCOPES.ALL]: '全部空间'
  });

  /** 把界面/载荷里传来的值归一化；非法值一律回退到默认档。 */
  function parseScope(value) {
    const v = String(value == null ? '' : value).trim().toLowerCase();
    return v === SCOPES.PRIMARY || v === SCOPES.EXISTING || v === SCOPES.ALL ? v : DEFAULT_SCOPE;
  }

  /**
   * 从 captureCloneSnapshot 的批量快照里，算出某个包装在哪些分身中。
   * 返回的数组只含分身用户 id（不含主空间 0）。
   *
   * @param {object|null} snapshot captureCloneSnapshot 的产物
   *   { users, clones, primaryPackages: string[], clonePackages: { [id]: Set<string> } }
   * @param {string} pkg 包名
   * @returns {number[]}
   */
  function installedClonesFromSnapshot(snapshot, pkg) {
    const name = String(pkg || '');
    if (!snapshot || !snapshot.clonePackages || !name) return [];
    const ids = [];
    for (const key of Object.keys(snapshot.clonePackages)) {
      const set = snapshot.clonePackages[key];
      const id = Number(key);
      if (!Number.isInteger(id) || id === PRIMARY_USER) continue;
      if (set && typeof set.has === 'function' && set.has(name)) ids.push(id);
    }
    return [...new Set(ids)].sort((a, b) => a - b);
  }

  /**
   * 计算一次写操作要落到哪些用户空间。
   *
   * @param {object} options
   * @param {string} options.scope              三档之一
   * @param {Array}  options.users              parseUserSpaces 产物（含 running）
   * @param {number[]} options.installedUsers  该包当前已安装的分身用户 id
   *        （installedClonesFromSnapshot 的产物；仅 existing 档需要）
   * @returns {{ targets:number[], reason:string, cloneCount:number }}
   */
  function resolveScope(options) {
    const opts = options || {};
    const scope = parseScope(opts.scope);
    const users = Array.isArray(opts.users) ? opts.users : [];
    const runningClones = users
      .filter((user) => user && Number.isInteger(user.id) && user.id !== PRIMARY_USER && user.running !== false)
      .map((user) => user.id)
      .sort((a, b) => a - b);
    const installed = new Set((Array.isArray(opts.installedUsers) ? opts.installedUsers : []).map(Number));

    // 仅主空间，或设备根本没有运行中的分身 —— 一律只作用主空间。
    if (scope === SCOPES.PRIMARY || !runningClones.length) {
      return {
        targets: [PRIMARY_USER],
        reason: scope === SCOPES.PRIMARY ? '按当前设置只作用主空间。' : '设备没有运行中的分身空间，只作用主空间。',
        cloneCount: 0
      };
    }

    if (scope === SCOPES.EXISTING) {
      const clones = runningClones.filter((id) => installed.has(id));
      return {
        targets: [PRIMARY_USER, ...clones],
        reason: clones.length
          ? `该应用还在 ${clones.length} 个分身里，将一并处理；其余分身保持不变。`
          : '没有分身装过该应用，只作用主空间——不会新建分身。',
        cloneCount: clones.length
      };
    }

    // all：全部运行中的空间。对没装该应用的空间，pm 命令本身会失败，
    // 逐空间回显里会如实标注，不会静默跳过。
    return {
      targets: [PRIMARY_USER, ...runningClones],
      reason: `将作用于全部 ${runningClones.length + 1} 个空间（含主空间）。`,
      cloneCount: runningClones.length
    };
  }

  /** 逐空间结果汇总成一句人话，用于操作完成后的 stdout。 */
  function summarizePerUser(results) {
    const items = Array.isArray(results) ? results : [];
    const okCount = items.filter((item) => item && item.code === 0).length;
    const failCount = items.length - okCount;
    const lines = items.map((item) => `  · 空间 ${item.userId}：${item.code === 0 ? '成功' : `失败（${(item.message || '').trim() || '未知原因'}）`}`);
    return {
      okCount,
      failCount,
      text: [`作用范围执行完毕：成功 ${okCount} 个空间，失败 ${failCount} 个空间。`, ...lines].join('\n')
    };
  }

  return {
    PRIMARY_USER,
    SCOPES,
    DEFAULT_SCOPE,
    SCOPE_LABELS,
    parseScope,
    installedClonesFromSnapshot,
    resolveScope,
    summarizePerUser
  };
}