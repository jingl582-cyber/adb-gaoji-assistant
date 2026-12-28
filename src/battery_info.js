B`�/* ================================================================
 * 电池信息解析（V2.0.2）
 *
 * 把 adb shell dumpsys battery 的原始多行文本解析成可直接渲染的结构。
 * 只做字符串解析，不依赖 electron / DOM / 网络 / adb，主进程与渲染进程共用。
 *
 * 兼容三种输入：
 *   1) 完整 dumpsys battery 输出（V2.0.2 起 main.js 采集全量）
 *   2) 旧版单行 "  level: 86"（V2.0.1 及更早）
 *   3) 纯数字 "86"
 *
 * Android BatteryManager 常量：
 *   status: 1=UNKNOWN 2=CHARGING 3=DISCHARGING 4=NOT_CHARGING 5=FULL
 *   health: 1=UNKNOWN 2=GOOD 3=OVERHEAT 4=DEAD 5=OVER_VOLTAGE
 *           6=UNSPECIFIED_FAILURE 7=COLD
 *   plugged: 由 "AC/USB/Wireless powered: true" 判定
 * ================================================================ */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BATTERY_INFO = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STATUS_LABELS = {
    1: '状态未知',
    2: '充电中',
    3: '放电中',
    4: '未充电',
    5: '已充满'
  };

  var HEALTH_LABELS = {
    1: '健康度未知',
    2: '良好',
    3: '过热',
    4: '电池损坏',
    5: '电压过高',
    6: '电池异常',
    7: '温度过低'
  };

  function matchInt(text, re) {
    var m = String(text).match(re);
    return m ? Number(m[1]) : null;
  }

  function matchStr(text, re) {
    var m = String(text).match(re);
    return m ? m[1].trim() : '';
  }

  /** 从完整/单行/纯数字文本里取电量百分比（0-100）。 */
  function readLevel(text) {
    var raw = String(text == null ? '' : text);
    var m = raw.match(/^\s*level:\s*(\d+)\s*$/mi);
    if (!m) m = raw.match(/(?:^|[\s,])level[:=]\s*(\d+)/i);
    if (!m) m = raw.match(/^\s*(\d{1,3})\s*$/m);
    if (!m) return null;
    return Math.max(0, Math.min(100, Number(m[1])));
  }

  /** 判定外接电源类型，返回 'ac' | 'usb' | 'wireless' | ''。 */
  function readPlugged(text) {
    var raw = String(text == null ? '' : text);
    if (/^\s*AC powered:\s*true\s*$/mi.test(raw)) return 'ac';
    if (/^\s*Wireless powered:\s*true\s*$/mi.test(raw)) return 'wireless';
    if (/^\s*USB powered:\s*true\s*$/mi.test(raw)) return 'usb';
    return '';
  }

  /**
   * 颜色/语气档位，供 CSS 用 data-tone 上色：
   *   unknown 无数据 / critical ≤15 / low ≤30 / medium ≤60 / good 其余
   *   charging 充电中 / full 已充满（优先级高于 low/medium/good）
   */
  function toneOf(info) {
    if (!info || !info.known) return 'unknown';
    if (info.full) return 'full';
    if (info.charging) return 'charging';
    if (info.level <= 15) return 'critical';
    if (info.level <= 30) return 'low';
    if (info.level <= 60) return 'medium';
    return 'good';
  }

  /**
   * 解析主入口。返回字段：
   *   known, level, scale, charging, full, plugged, statusLabel,
   *   healthLabel, temperatureC, voltageV, technology, tone, detail
   */
  function parseBatteryInfo(text) {
    var raw = String(text == null ? '' : text);
    var level = readLevel(raw);
    if (level === null) {
      return {
        known: false, level: 0, scale: 100, charging: false, full: false,
        plugged: '', statusLabel: '电量未知', healthLabel: '', temperatureC: null,
        voltageV: null, technology: '', tone: 'unknown', detail: '等待设备'
      };
    }

    var scale = matchInt(raw, /^\s*scale:\s*(\d+)\s*$/mi);
    if (!scale || scale <= 0) scale = 100;
    if (scale !== 100) level = Math.max(0, Math.min(100, Math.round(level * 100 / scale)));

    var status = matchInt(raw, /^\s*status:\s*(\d+)\s*$/mi);
    var health = matchInt(raw, /^\s*health:\s*(\d+)\s*$/mi);
    var plugged = readPlugged(raw);
    var full = status === 5 || (level >= 100 && status === 2);
    var charging = !full && (status === 2 || (!!plugged && status === null));

    var temp = matchInt(raw, /^\s*temperature:\s*(\d+)\s*$/mi);
    var volt = matchInt(raw, /^\s*voltage:\s*(\d+)\s*$/mi);
    var temperatureC = temp === null ? null : Math.round(temp / 10 * 10) / 10;
    var voltageV = volt === null ? null : Math.round(volt / 1000 * 100) / 100;
    var technology = matchStr(raw, /^\s*technology:\s*(.+?)\s*$/mi);

    var statusLabel = full
      ? '已充满'
      : charging
        ? '充电中'
        : (STATUS_LABELS[status] || (plugged ? '已接电源' : '放电中'));
    var healthLabel = health === null ? '' : (HEALTH_LABELS[health] || '健康度未知');

    var source = plugged === 'ac' ? '交流充电' : plugged === 'usb' ? 'USB 充电'
      : plugged === 'wireless' ? '无线充电' : '';
    var parts = [];
    if (source) parts.push(source);
    if (temperatureC !== null) parts.push(temperatureC + '°C');
    if (voltageV !== null) parts.push(voltageV + 'V');
    if (technology) parts.push(technology);
    var detail = parts.length ? parts.join(' · ') : (healthLabel || '电池状态正常');

    var info = {
      known: true, level: level, scale: scale, charging: charging, full: full,
      plugged: plugged, statusLabel: statusLabel, healthLabel: healthLabel,
      temperatureC: temperatureC, voltageV: voltageV, technology: technology,
      detail: detail
    };
    info.tone = toneOf(info);
    return info;
  }

  return {
    STATUS_LABELS: STATUS_LABELS,
    HEALTH_LABELS: HEALTH_LABELS,
    readLevel: readLevel,
    readPlugged: readPlugged,
    toneOf: toneOf,
    parseBatteryInfo: parseBatteryInfo
  };
}