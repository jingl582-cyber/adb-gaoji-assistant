 };/**
 * 设备身份条 —— V2.0「以设备为中心」的纯逻辑层。
 *
 * 背景：工程有 100+ 个动作，其中不少（刷机、解锁、清数据）会写设备。
 * 设备身份原本只在「设备概览」页显示，用户切到「固件刷机」「引导刷入」
 * 后就看不见当前操作目标了 —— 认错手机是真实事故来源。
 *
 * 本模块只做「把状态对象变成一行人话」的纯计算：
 *   - 不读 DOM、不碰 adb、不联网、不发起任何写操作；
 *   - 主进程/渲染进程/单测三处共用同一套口径，避免各写一份判定；
 *   - renderer.js 是纯浏览器脚本不能 require，故写成 UMD，
 *     由 renderer.html 用普通 <script> 引入（与既有 3 个 UMD 一致）。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DEVICE_IDENTITY = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** 连接模式 → 展示状态。与 renderer.js 的 connectionState 保持同一口径。 */
  function stateOf(mode) {
    if (mode === '系统模式') return 'online';
    if (mode === 'Fastboot') return 'fastboot';
    // 手机在 Fastboot、问题在电脑驱动：单列状态，和"没连设备"区分开。
    if (mode === 'Fastboot 驱动异常') return 'driver';
    if (mode === '未授权') return 'unauthorized';
    return 'offline';
  }

  /** 状态对象里的第一台设备（未选择时的兜底）。 */
  function firstDevice(status) {
    return status.adbDevices?.[0]?.serial || status.fastbootDevices?.[0]?.serial || '';
  }

  /**
   * 决定「命令真正会发给谁」。
   *
   * ★ 优先级：用户在设备下拉里显式选中的序列号 > 自动检测到的第一台。
   * 这与 runAction 里 payload.serial 的取值规则一致（deviceSelect 的 value），
   * 所以设备条显示的永远就是本次操作的真实目标，不会自相矛盾。
   */
  function pickTarget(status, selectedSerial) {
    const chosen = String(selectedSerial || '').trim();
    // 首帧刷新前，下拉里还是占位项「自动选择」，它不是真实序列号，按未选择处理。
    if (chosen && chosen !== '自动选择') {
      const all = [...(status.adbDevices || []), ...(status.fastbootDevices || [])];
      const found = all.find((d) => d.serial === chosen);
      return {
        serial: chosen,
        transport: found ? (found.state === 'fastboot' ? 'fastboot' : 'adb') : '',
        fromSelection: true,
        known: Boolean(found)
      };
    }
    const serial = firstDevice(status);
    const fastboot = (status.fastbootDevices || []).some((d) => d.serial === serial);
    return { serial, transport: serial ? (fastboot ? 'fastboot' : 'adb') : '', fromSelection: false, known: Boolean(serial) };
  }

  /**
   * 生成设备身份条要显示的文案。
   *
   * 诚实性约定：
   *   - 没连设备就直说「未连接设备」，绝不拿型号/安卓版本伪装成已连接；
   *   - 型号读不到时退回序列号，读不到序列号才说「未检测到设备」；
   *   - Fastboot 下 needsAttention=true（写分区前最后一道目视确认），
   *     但文案只陈述事实，不替用户做判断。
   */
  function describeIdentity(status, selectedSerial) {
    const mode = status.mode || '未连接';
    const state = stateOf(mode);
    const target = pickTarget(status, selectedSerial);
    const model = String(status.props?.model || '').trim();
    const android = String(status.props?.android || '').trim();
    const rawSlot = String(status.props?.slot || '').replace(/^_/, '').toLowerCase();
    const slot = /^[ab]$/.test(rawSlot) ? rawSlot.toUpperCase() : '';

    const parts = [];
    if (model) parts.push(model);
    if (android) parts.push(`Android ${android}`);
    const title = parts.length ? parts.join(' · ') : (target.serial || '未检测到设备');

    const subParts = [];
    if (target.serial) subParts.push(target.serial);
    else subParts.push('未连接设备');
    if (slot) subParts.push(`槽位 ${slot}`);
    subParts.push(mode);
    const subtitle = subParts.join(' · ');

    return {
      title,
      subtitle,
      state,
      serial: target.serial,
      transport: target.transport,
      fromSelection: target.fromSelection,
      hasTarget: Boolean(target.serial),
      needsAttention: state === 'fastboot' || state === 'unauthorized' || state === 'driver'
    };
  }

  /** 状态点/文案的颜色语义，供 CSS data-state 使用（不引入新变量）。 */
  const STATE_LABELS = Object.freeze({
    online: '已连接',
    fastboot: 'Fastboot',
    driver: 'Fastboot 驱动异常',
    unauthorized: '待授权',
    offline: '未连接'
  });

  return { stateOf, firstDevice, pickTarget, describeIdentity, STATE_LABELS };
}