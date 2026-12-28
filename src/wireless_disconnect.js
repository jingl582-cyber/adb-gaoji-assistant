s;
/**
 * 无线投屏「断不掉」的判定与断开计划 —— V2.0.6 新增。
 *
 * ★ 真实故障（用户 2026-11-12 反馈，标为「非常严重」）：
 *   在**别的电脑**上做过无线投屏之后，手机就一直处于「可被投屏」状态，
 *   换到本电脑、重启本软件都断不掉。根因不在电脑，而在手机：
 *
 *   一键无线投屏会执行 `adb tcpip 5555`，把**手机里的 adbd** 重启成
 *   「Wi-Fi 上监听 5555 端口」的模式。这是**手机侧开关**——只要手机连着
 *   Wi-Fi，任何同网段的电脑 `adb connect 手机IP:5555` 都能接管投屏。
 *   所以在别的电脑上投过一次后，手机就一直挂在这个状态里。
 *
 *   旧版 `stop-mirror` 只去内存表 `mirrorSessions` 里找**本程序这一次启动
 *   的** scrcpy 子进程并 kill：别的电脑开的会话根本不在表里，点了直接回
 *   一句「没有正在运行的投屏会话」，等于什么都没断。全项目也没有
 *   `adb usb`（治本）、`adb disconnect`（断无线连接）这两个动作。
 *
 * 治本命令是 `adb usb`：把手机 adbd 拉回 USB 模式，Wi-Fi 上的 5555 监听
 * 随即消失，别的电脑当场断、以后也连不上。
 *
 * 本模块只做**纯判定与计划**（不碰进程、不碰设备），便于单测覆盖；
 * 真正的执行放在 action_handlers.js 的 force-disconnect-wireless handler。
 * 之所以拆出来，和 fastboot_driver.js / wireless_profile.js 是同一套思路：
 * 判定逻辑要能被没有真机、没有 adb 的 CI 环境验证。
 */

'use strict';

/**
 * 局域网 IPv4:端口 形式的无线 ADB 序列号（`adb tcpip` / 无线调试）。
 * 与 adb_parser.js 的 isEmulator 口径保持一致：真机无线调试是局域网地址，
 * 而 `127.0.0.1:5555` / `localhost:62001` 属模拟器，不算无线目标。
 */
const WIRELESS_SERIAL_RE = /^(\d{1,3}\.){3}\d{1,3}:\d{1,5}$/;
const LOOPBACK_SERIAL_RE = /^(127\.0\.0\.1|localhost|0\.0\.0\.0):\d+$/i;

/** 判断一个 adb 序列号是不是「无线 TCP 设备」（排除回环模拟器）。 */
function isWirelessSerial(serial) {
  const s = String(serial || '').trim();
  return WIRELESS_SERIAL_RE.test(s) && !LOOPBACK_SERIAL_RE.test(s);
}

/**
 * 从 `adb devices -l` 的解析结果里挑出需要断开的无线目标。
 *
 * 只把 state === 'device'（在线且已授权）的设备标成 online——只有它们
 * 才值得发 `adb -s <serial> usb`；offline/unauthorized 发了也连不上，
 * 但仍保留在列表里供报告展示，让用户知道确实检测到了无线条目。
 *
 * @param {Array<{serial:string, state:string, detail?:string}>} devices
 *        parseAdbDevices() 的输出（已剔除模拟器）。
 */
function pickWirelessTargets(devices = []) {
  const wireless = [];
  for (const d of devices) {
    if (!d || !isWirelessSerial(d.serial)) continue;
    wireless.push({
      serial: String(d.serial),
      state: String(d.state || ''),
      online: d.state === 'device'
    });
  }
  return { wireless, hasWireless: wireless.length > 0 };
}

/**
 * 挑出所有「在线真机」的序列号，供逐个执行 `adb -s <serial> usb`。
 *
 * 为什么发给所有在线设备、而不只发给无线 serial：
 *   `adb usb` 的本质是「让 adbd 重启回 USB 监听」，一旦执行，手机上的
 *   Wi-Fi 5555 监听就关了。手机此刻可能同时以 USB 序列号和 IP:5555
 *   两种身份出现在列表里（或只剩 USB 一种），两种身份都能收到这条命令。
 *   全发一遍才能覆盖「插着 USB」「只连着 Wi-Fi」「两种都在」三种情形。
 *
 * 传入的是 parseAdbDevices() 的输出，模拟器已被剔除，这里只按状态和
 * 序列号非空过滤即可。
 */
function pickUsbModeTargets(devices = []) {
  return devices
    .filter((d) => d && d.state === 'device' && String(d.serial || '').trim())
    .map((d) => String(d.serial));
}

/**
 * 生成一份「尽力而为」的断开计划，供 UI / 日志 / 报告展示。
 *
 * ★ 必须如实写明物理边界：本机既没插 USB、也连不上手机所在 Wi-Fi 时，
 *   软件无法隔空改变手机状态——这种情况只能由用户在手机端关开关。
 *   隐瞒这一点会让用户以为「点了按钮就一定断」，反而更困惑。
 */
function buildDisconnectPlan(devices = []) {
  const { wireless, hasWireless } = pickWirelessTargets(devices);
  const usbTargets = pickUsbModeTargets(devices);
  return {
    wireless,
    hasWireless,
    usbTargets,
    steps: [
      '停止本程序所有投屏进程（含其它会话残留）',
      'adb disconnect：断开本电脑 ADB 服务的全部无线连接',
      ...usbTargets.map((s) => `adb -s ${s} usb：把该设备切回 USB 模式（治本）`),
      '复查 adb devices：确认无线条目已消失'
    ],
    physicalLimit: '若本电脑既没插 USB、也连不上手机所在 Wi-Fi，则无法隔空改变手机状态；此时请在手机上关闭「无线调试」或重启手机。'
  };
}

module.exports = {
  WIRELESS_SERIAL_RE,
  isWirelessSerial,
  pickWirelessTargets,
  pickUsbModeTargets,
  buildDisconnectPlan
