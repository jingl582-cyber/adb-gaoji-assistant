};
/**
 * 手机 Wi-Fi IPv4 的判定与诊断 —— V2.0.6 追加修复（2026-11-13）。
 *
 * ★ 真实故障（用户点了「开启无线投屏（打开 5555 端口）」后回报）：
 *   按钮报「未能读取到手机的 Wi-Fi 地址」，并让用户「请先用 USB 线把手机
 *   连到本电脑」——但 USB 明明已经连好（requireSelectedAdb 已放行）。
 *
 *   实机取证（NFTC430002 / XT2241_1）：`ip -o -4 addr show` 里只有
 *     1: lo         inet 127.0.0.1/8
 *     20: rmnet_data3 inet 10.89.95.21/30
 *   即手机没连 Wi-Fi、正在走 5G 移动数据（rmnet_data3）。旧 detectDeviceIp
 *   只试 `ip -f inet addr show wlan0`（空）+ `ip route`（蜂窝 src），
 *   读不到就一律回一句「先插 USB」，把人往错误方向引。
 *
 * ★ 两条硬规则：
 *   1) 只认 wlan* 接口上的 IPv4。蜂窝 rmnet_dataX 的地址（也可能是 10.x）
 *      绝不能当 Wi-Fi IP —— 否则 adb connect 会连到电脑根本到不了的地址。
 *   2) 没连 Wi-Fi 时**不能**开 5555 端口：adbd 重启后手机会既丢 USB 又没
 *      无线，反而失联。所以按钮必须停下来，但要精准说「缺的是 Wi-Fi」。
 *
 * 本模块只做纯文本判定（不碰进程、不碰设备），便于无真机的 CI 覆盖。
 */

'use strict';

const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

/**
 * 是不是一个「可能用于局域网」的 IPv4。
 * 保留 10.x / 172.16 / 192.168（Wi-Fi 路由器都可能分这些段），
 * 只排掉 0/8、127/8、>=224 的组播保留、169.254 link-local。
 */
function isLanIpv4(ip) {
  const s = String(ip || '').trim();
  if (!IPV4_RE.test(s)) return false;
  const parts = s.split('.').map(Number);
  if (parts.some((n) => n > 255)) return false;
  const [a, b] = parts;
  if (a === 0 || a === 127 || a >= 224) return false;
  if (a === 169 && b === 254) return false;
  return true;
}

/**
 * 解析 `ip -o -4 addr show` / `ip addr` / `ip -f inet addr show wlan0`
 * 的输出，抽出每条 IPv4 及其归属接口。
 *
 * 三种格式都要能吃下：
 *   · ip -o -4 : "20: rmnet_data3    inet 10.89.95.21/30 scope global ..."
 *   · ip addr  : 先 "32: wlan0: <...>"，再缩进 "inet 192.168.1.88/24 ..."
 *   · 简化输出: 只有 "inet 192.168.1.88/24 ... scope global wlan0"
 *
 * @returns {Array<{iface:string, ip:string, prefix:number}>}
 */
function parseIpv4Interfaces(text) {
  const entries = [];
  let currentIface = '';
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = String(raw).trim();
    if (!line) continue;
    // 接口头行："N: iface:" 或 "N: iface    inet ..."
    const head = line.match(/^\d+:\s+([^\s:]+)/);
    if (head) currentIface = head[1].replace(/@.*$/, '');
    const inet = line.match(/\binet\s+(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,3})/);
    if (!inet) continue;
    let iface = currentIface;
    // 简化/多行输出里，inet 行尾常写 "scope global wlan0"，据此补接口名
    const inline = line.match(/\b(wlan\d+|wifi\d*)\b/i);
    if (!/^wlan/i.test(iface) && inline) iface = inline[1];
    entries.push({ iface, ip: inet[1], prefix: Number(inet[2]) });
  }
  return entries;
}

/** 从一段 ip 输出里挑出 Wi-Fi（wlan*）接口的 IPv4；没有就返回空串。 */
function pickWifiIp(text) {
  const hit = parseIpv4Interfaces(text)
    .find((entry) => /^wlan\d*$/i.test(entry.iface) && isLanIpv4(entry.ip));
  return hit ? hit.ip : '';
}

/**
 * 从 `ip route` 输出里挑 Wi-Fi 地址 —— 只认带 `dev wlanN` 且写了 `src` 的行。
 * 形如：`192.168.1.0/24 dev wlan0 proto kernel scope link src 192.168.1.88`
 * 或：`default via 192.168.1.1 dev wlan0 proto static src 192.168.1.88`
 *
 * ★ 这条只做兜底：真机上 `ip -o -4 addr show` 更可靠。蜂窝路由
 *   （`dev rmnet_data3 src 10.89.95.21`）绝不会被认成 Wi-Fi。
 */
function pickWifiIpFromRoute(text) {
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = String(raw).trim();
    if (!/\bdev\s+wlan\d+\b/i.test(line)) continue;
    const src = line.match(/\bsrc\s+(\d{1,3}(?:\.\d{1,3}){3})/);
    if (src && isLanIpv4(src[1])) return src[1];
  }
  return '';
}

/**
 * 读不到 Wi-Fi IP 时的人话诊断。宁可多说一句，也不要再把人往「没插 USB」引。
 * 优先识别「在用移动数据」——这是本次真机踩到的情形。
 */
function describeIpProblem(text) {
  const entries = parseIpv4Interfaces(text);
  const raw = String(text || '');
  const cellular = entries.find((entry) =>
    /^(rmnet|ccmni|pdp|wwan|v4-)/i.test(entry.iface) && isLanIpv4(entry.ip));
  if (cellular) {
    return `手机当前用的是移动数据（接口 ${cellular.iface}，地址 ${cellular.ip}），没有连 Wi-Fi。`;
  }
  const wifiSeen = entries.some((entry) => /^wlan/i.test(entry.iface)) || /\bwlan\d+\b/i.test(raw);
  if (wifiSeen) {
    return '手机有 Wi-Fi 接口但还没拿到局域网 IP —— 通常是没连上热点，或路由器还没分配地址。';
  }
  return '没读到手机的局域网 IP（连上 Wi-Fi 后 wlan0 会出现 192.168 / 10.x 这类地址）。';
}

module.exports = {
  IPV4_RE,
  isLanIpv4,
  parseIpv4Interfaces,
  pickWifiIp,
  pickWifiIpFromRoute,
  describeIpProblem
