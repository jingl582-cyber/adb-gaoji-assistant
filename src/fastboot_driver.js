};
/**
 * Fastboot 驱动诊断与修复 —— V2.0.4 新增。
 *
 * ★ 真实故障（用户实测两轮）：
 *   手机明明在 Fastboot（设备自报 `Fastboot eqs S`），左下角却显示「未连接」，
 *   而且「一刷机就掉」。两个独立原因：
 *
 *   1) **状态轮询抢占 USB 句柄**（主因，见 main.js 的 statusSuspendDepth）：
 *      前端每 7 秒 fork 一次 `fastboot devices`，刷机时把 WinUSB 独占句柄抢走。
 *
 *   2) **驱动绑定不对**：Windows 按「兼容 ID」把 Fastboot 设备绑到了
 *      Google 2014 年的 `Android ADB Interface`（oem23.inf）。绑定本身能建立，
 *      但 fastboot.exe 打开接口后拿不到响应，典型输出：
 *        `????????????	fastboot`      ← 序列号全是问号
 *        `Write to device failed (no link)`
 *      旧版把这些都当成"没连设备"，用户根本不知道要去修驱动。
 *
 * 本模块只做**判定与计划**，真正的执行放在 main.js（需要 runProcess / shell）。
 * 之所以拆出来：判定逻辑要能被单测覆盖，而单测跑不了 pnputil。
 */

'use strict';

/** 摩托罗拉/联想在 Fastboot 下的常见 PID（含历史机型）。 */
const MOTOROLA_FASTBOOT_PIDS = ['2E80', '2E81', '2E82', '2E84', '2E76', '2EB7'];

/** Google 官方 USB 驱动在驱动库里的标识（r13 = oem21.inf，随机器不同可能变）。 */
const GOOGLE_DRIVER_HINTS = ['android_winusb.inf', 'oem21.inf', 'oem23.inf'];

/**
 * 从 `fastboot devices` 的输出判断驱动是否异常。
 *
 * 与 adb_parser.detectFastbootDriverIssue 的区别：
 *   - 那个给 getStatus 用（只要 broken 标志）；
 *   - 这个给修复流程用（要能说清是"问号序列号"还是"no link"）。
 *
 * @param {string} text `fastboot devices -l` 的原始 stdout+stderr
 * @returns {{broken:boolean, kind:string, serials:string[], questionMarks:number, messages:string[]}}
 *          kind: 'ok' | 'unknown-serial' | 'no-link' | 'empty'
 */
function diagnoseFastbootOutput(text) {
  const raw = String(text || '');
  const result = { broken: false, kind: 'empty', serials: [], questionMarks: 0, messages: [] };

  if (/Write to device failed/i.test(raw)) result.messages.push('Write to device failed');
  if (/no link/i.test(raw)) result.messages.push('no link');
  if (/Couldn't open the USB device/i.test(raw)) result.messages.push("Couldn't open the USB device");
  if (/LIBUSB_ERROR/i.test(raw)) result.messages.push('LIBUSB_ERROR');

  const rows = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  for (const line of rows) {
    if (/^List of devices/i.test(line)) continue;
    if (/^< waiting for any device >$/i.test(line)) continue;
    const parts = line.split(/\s+/);
    const serial = parts[0] || '';
    if (!serial) continue;
    if (/^\?+$/.test(serial)) {
      result.questionMarks += 1;
      result.broken = true;
      continue;
    }
    // `fastboot devices` 正常行至少是「序列号\tfastboot」
    if (/fastboot/i.test(line)) result.serials.push(serial);
  }

  if (result.messages.length) result.broken = true;

  if (result.broken) {
    result.kind = result.questionMarks > 0 ? 'unknown-serial' : 'no-link';
  } else if (result.serials.length) {
    result.kind = 'ok';
  } else {
    result.kind = 'empty';
  }
  return result;
}

/**
 * 判断一台已枚举的 PnP 设备该不该被"修"。
 *
 * 关键点：**绑定到 ADB 驱动不等于坏了**。很多机型 Fastboot 和 ADB 共用同一套
 * WinUSB 接口（Class FF / SubClass 42 / Prot 03），此时 ADB 驱动能正常承担
 * fastboot 通信 —— 本轮实测就是这样：驱动从没换绑成功，但 fastboot 恢复可用。
 * 所以这里只在「服务不是 WinUSB」或「设备有错误码」时才建议修，
 * 避免让用户把本来能用的设备折腾坏。
 *
 * @param {{service?:string, problemCode?:number, infPath?:string, friendlyName?:string}} device
 * @returns {{needsFix:boolean, reasons:string[], severity:string}}
 */
function evaluateDriverBinding(device = {}) {
  const reasons = [];
  const service = String(device.service || '').toLowerCase();
  const problemCode = Number(device.problemCode || 0);
  const infPath = String(device.infPath || '');
  const name = String(device.friendlyName || '');

  if (problemCode !== 0) reasons.push(`设备有错误码 ${problemCode}`);
  if (service && service !== 'winusb') reasons.push(`当前驱动服务是 ${device.service}，不是 WinUSB`);
  if (!service) reasons.push('读不到驱动服务名');

  // ADB 驱动能跑 fastboot 是常态，只在上面两条硬伤同时不存在时才不提示。
  const looksLikeAdb = /adb/i.test(name) || /android_winusb/i.test(infPath);
  let severity = 'none';
  if (reasons.length) severity = 'high';
  else if (looksLikeAdb) severity = 'info';

  return { needsFix: severity === 'high', reasons, severity, looksLikeAdb };
}

/**
 * 生成修复步骤清单。
 *
 * 全部是**可重放、非破坏性**的 PnP 操作：不加驱动、不删驱动、不改注册表，
 * 只做「重新扫描 / 重启节点 / 重新枚举」。真正换绑驱动交给用户在设备管理器里选，
 * 因为强行换绑需要签名 INF，而本机没有可用的 inf2cat 与 SDK signtool
 * （实测自签 INF 被拒：`The third-party INF does not contain digital signature information.`）。
 *
 * @param {{present?:boolean, driver?:object, elevationRequired?:boolean}} input
 * @returns {Array<{id:string, title:string, command:string[], needsAdmin:boolean, why:string}>}
 */
function buildFixPlan(input = {}) {
  const steps = [];
  const driver = input.driver || {};
  const evaluation = evaluateDriverBinding(driver);

  steps.push({
    id: 'rescan',
    title: '重新扫描硬件改动',
    // 拔插后设备节点常常停在"已移除"，scan 能让 Windows 重新枚举一遍。
    command: ['pnputil', '/scan-devices'],
    needsAdmin: false,
    why: '拔插数据线后设备可能停在已移除状态，重新扫描可让它重新出现。'
  });

  if (evaluation.needsFix) {
    steps.push({
      id: 'restart',
      title: '重启设备节点',
      // restart-device 会释放被占用的 WinUSB 句柄并重新加载驱动，
      // 是"驱动能用但被打死"这类问题最有效的一步。
      command: ['pnputil', '/restart-device', String(driver.instanceId || '')],
      needsAdmin: true,
      why: '释放被占用的 USB 句柄，让 Windows 重新加载驱动。'
    });
    steps.push({
      id: 'install-google-driver',
      title: '安装 Google 官方驱动到驱动库',
      command: [],
      needsAdmin: true,
      why: '把 r13 驱动加入驱动库，供设备管理器手动指定（不会自动换绑，安全）。'
    });
  }

  return steps;
}

module.exports = {
  MOTOROLA_FASTBOOT_PIDS,
  GOOGLE_DRIVER_HINTS,
  diagnoseFastbootOutput,
  evaluateDriverBinding,
  buildFixPlan
