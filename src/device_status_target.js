};
'use strict';

/**
 * V2.0.7 多设备修复 · 状态采集目标设备选择（纯函数，可离线单测）。
 *
 * 背景：插两台以上设备时，`adb()` 不再自动补 `-s`，裸 `adb shell ...`
 * 会报 `more than one device/emulator`，导致总控台电量/型号/root 全部采集失败；
 * 而且 `props` 是单例，界面无法区分是哪台设备的数据。
 *
 * 本模块只回答一个问题：**这次状态采集 targeting 哪台设备？**
 * 规则（优先级从高到低）：
 *   1. 前端下拉选中的 serial，若确实在线且已授权（state === 'device'）→ 用它；
 *   2. 否则若恰好一台在线真机 → 用那台（兼容旧的单设备行为，零回归）；
 *   3. 否则若有多台在线 → 用第一台（至少能显示一台的数据，不再全空）；
 *   4. 没有任何在线设备 → 返回空串。
 *
 * 刻意忽略 unauthorized / offline / fastboot 状态的设备：设备级 adb 命令
 * 只能对已授权在线设备下发。模拟器由 parseAdbDevices 在调用前已剔除。
 */

/** 在线、已授权、可下发设备级 adb 命令。 */
function isReadyDevice(device) {
  return Boolean(device) && device.state === 'device' && Boolean(device.serial);
}

/**
 * 选出本次状态采集的目标设备 serial。
 * @param {Array<{serial:string,state:string}>} devices adb devices -l 解析结果
 * @param {string} requestedSerial 前端下拉框选中的 serial（可为空）
 * @returns {string} 目标 serial；无在线设备时返回 ''
 */
function pickStatusTargetSerial(devices, requestedSerial = '') {
  const ready = (Array.isArray(devices) ? devices : []).filter(isReadyDevice);
  if (!ready.length) return '';
  if (requestedSerial && ready.some((d) => d.serial === requestedSerial)) return requestedSerial;
  if (ready.length === 1) return ready[0].serial;
  return ready[0].serial;
}

module.exports = { isReadyDevice, pickStatusTargetSerial 