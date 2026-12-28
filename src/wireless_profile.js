};
/**
 * 无线投屏设备档案与链路策略（V2.0 alpha 第 2 批）。
 *
 * ★ 红线：本模块是**纯函数 + 本地 JSON**，绝不联网、绝不发起任何网络请求。
 *   设备发现只用手机自己上报的 `ip addr` / `ip route`，以及本机 ARP 缓存文本，
 *   两者都是本机/局域网只读信息，符合「核心功能完全不联网」的约束。
 *
 * 为什么单独成模块：这些判定既要被主进程用、又要被单测逐条验证，
 * 混进 action_handlers.js 就只能靠起 Electron 才能测。
 * UMD 导出，主进程 require；renderer.js 是纯浏览器脚本，不 require，
 * 档案列表通过 IPC 动作 wireless-profiles 拿，不复制一份逻辑。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WirelessProfile = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PROFILE_VERSION = 1;
  const MAX_DEVICES = 24;
  const MAX_RECONNECT = 3;

  /**
   * 画质预设。★ 默认 '5g' 必须产出与旧版完全一致的 8M / 1280 / 30，
   * 否则会破坏 v1.2.8 / v20.5.6 的既有回归断言。
   */
  const QUALITY_PRESETS = Object.freeze({
    '2.4g': Object.freeze({ bitrate: 4, maxSize: 960, fps: 24, label: '2.4G 稳健档（卡顿优先救回来）' }),
    '5g': Object.freeze({ bitrate: 8, maxSize: 1280, fps: 30, label: '5G 均衡档（默认，等同旧版）' }),
    hq: Object.freeze({ bitrate: 12, maxSize: 1920, fps: 60, label: '高画质档（近距离 5G 才建议）' })
  });
  const DEFAULT_PRESET = '5g';

  const clamp = (value, min, max, fallback) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
  };

  /** 把界面传来的画质值规范化成 {bitrate,maxSize,fps,label,preset}。非法值回退默认档。 */
  function parseQuality(value) {
    if (!value) return { ...QUALITY_PRESETS[DEFAULT_PRESET], preset: DEFAULT_PRESET };
    if (typeof value === 'string' && QUALITY_PRESETS[value]) {
      return { ...QUALITY_PRESETS[value], preset: value };
    }
    if (typeof value === 'object') {
      const base = QUALITY_PRESETS[value.preset] || QUALITY_PRESETS[DEFAULT_PRESET];
      const preset = QUALITY_PRESETS[value.preset] ? value.preset : 'custom';
      // 只有显式给了数字字段才覆盖，避免把 undefined 算成 NaN。
      const bitrate = value.bitrate === undefined || value.bitrate === ''
        ? base.bitrate : clamp(value.bitrate, 1, 100, base.bitrate);
      const maxSize = value.maxSize === undefined || value.maxSize === ''
        ? base.maxSize : clamp(value.maxSize, 480, 4320, base.maxSize);
      const fps = value.fps === undefined || value.fps === ''
        ? base.fps : clamp(value.fps, 15, 120, base.fps);
      return { bitrate, maxSize, fps, label: base.label, preset };
    }
    return { ...QUALITY_PRESETS[DEFAULT_PRESET], preset: DEFAULT_PRESET };
  }

  /** 由画质生成 scrcpy 参数。默认档输出与旧版逐字一致。 */
  function buildScrcpyArgs(quality) {
    const q = parseQuality(quality);
    return [
      `--video-bit-rate=${q.bitrate}M`,
      `--max-size=${q.maxSize}`,
      `--max-fps=${q.fps}`,
      '--print-fps'
    ];
  }

  /** 用户是否显式改过画质（用于后端决定要不要替换默认字面量数组）。 */
  function isCustomQuality(value) {
    if (!value) return false;
    if (typeof value === 'string') return value !== DEFAULT_PRESET;
    if (typeof value === 'object') {
      return value.preset !== undefined && value.preset !== DEFAULT_PRESET
        || value.bitrate !== undefined || value.maxSize !== undefined || value.fps !== undefined;
    }
    return false;
  }

  const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  function isIpv4(value) {
    const m = IPV4_RE.exec(String(value || '').trim());
    return Boolean(m) && m.slice(1).every((part) => Number(part) <= 255);
  }

  /** 校验并规范化一条档案；不合法返回 null（绝不把脏数据写进本地文件）。 */
  function normalizeProfile(raw, at) {
    if (!raw || typeof raw !== 'object') return null;
    const serial = String(raw.serial || '').trim();
    const host = String(raw.host || '').trim();
    if (!serial || !isIpv4(host)) return null;
    const port = clamp(raw.port, 1, 65535, 5555);
    return {
      serial,
      host,
      port,
      model: String(raw.model || '').slice(0, 80),
      quality: raw.quality === undefined ? DEFAULT_PRESET : raw.quality,
      bandwidth: raw.bandwidth === '2.4g' || raw.bandwidth === '5g' ? raw.bandwidth : '',
      lastUsedAt: String(at || raw.lastUsedAt || new Date().toISOString()),
      successCount: Math.max(0, Number(raw.successCount) || 0)
    };
  }

  /** 读档案：坏 JSON / 缺字段 / 数组里夹脏数据，全部容错成空库，不抛异常。 */
  function loadProfiles(raw) {
    let data = raw;
    if (typeof raw === 'string') {
      try { data = JSON.parse(raw); } catch (_) { data = null; }
    }
    if (!data || typeof data !== 'object' || !Array.isArray(data.devices)) {
      return { version: PROFILE_VERSION, devices: [] };
    }
    const devices = data.devices
      .map((item) => normalizeProfile(item))
      .filter(Boolean);
    return { version: PROFILE_VERSION, devices: devices.slice(0, MAX_DEVICES) };
  }

  /** 序列化档案（写本地文件用）。 */
  function saveProfiles(store) {
    const clean = loadProfiles(store);
    return JSON.stringify(clean, null, 2);
  }

  /** 记住一次成功的无线连接；纯函数，返回新 store，不改入参。 */
  function rememberDevice(store, record, at) {
    const clean = loadProfiles(store);
    const normalized = normalizeProfile(record, at);
    if (!normalized) return clean;
    const devices = clean.devices.filter((item) => item.serial !== normalized.serial);
    const previous = clean.devices.find((item) => item.serial === normalized.serial);
    devices.unshift({
      ...normalized,
      successCount: (previous?.successCount || 0) + 1,
      model: normalized.model || previous?.model || '',
      bandwidth: normalized.bandwidth || previous?.bandwidth || ''
    });
    return { version: PROFILE_VERSION, devices: devices.slice(0, MAX_DEVICES) };
  }

  function findDevice(store, serial) {
    if (!serial) return null;
    return loadProfiles(store).devices.find((item) => item.serial === String(serial)) || null;
  }

  function forgetDevice(store, serial) {
    const clean = loadProfiles(store);
    return { version: PROFILE_VERSION, devices: clean.devices.filter((item) => item.serial !== String(serial)) };
  }

  /** 断线重连退避：第 0 次 800ms、第 1 次 1600ms、第 2 次 3200ms，封顶 8s。 */
  function backoffDelay(attempt, baseMs = 800, capMs = 8000) {
    const n = Math.max(0, Math.floor(Number(attempt) || 0));
    return Math.min(capMs, baseMs * Math.pow(2, n));
  }

  /**
   * 生成「等 adbd 回来」的轮询间隔序列，取代旧的固定 setTimeout(2000)。
   * 纯函数：先把计划算出来，后端按 delays 逐次 sleep + 查 devices，
   * 这样单测不用真等 10 秒也能验证节奏与总时长。
   */
  function pollPlan(options = {}) {
    const timeoutMs = clamp(options.timeoutMs, 500, 60000, 10000);
    const firstMs = clamp(options.intervalMs, 100, 5000, 400);
    const capMs = clamp(options.maxIntervalMs, firstMs, 10000, 1600);
    const delays = [];
    let elapsed = 0;
    let wait = firstMs;
    while (elapsed < timeoutMs) {
      const step = Math.min(wait, timeoutMs - elapsed);
      if (step <= 0) break;
      delays.push(step);
      elapsed += step;
      wait = Math.min(capMs, Math.round(wait * 1.6));
    }
    return { delays, timeoutMs: elapsed };
  }

  /**
   * 从本机 `arp -a` 文本里挑与手机同 /24 的候选 IP。
   * 只解析文本、不主动 ping / 不发包 —— 离线红线。
   */
  function parseArpCandidates(text, deviceIp) {
    const output = String(text || '');
    if (!isIpv4(deviceIp)) return [];
    const prefix = deviceIp.split('.').slice(0, 3).join('.');
    const found = new Set();
    for (const match of output.matchAll(/(\d{1,3}(?:\.\d{1,3}){3})/g)) {
      const ip = match[1];
      if (!isIpv4(ip) || !ip.startsWith(`${prefix}.`)) continue;
      const last = Number(ip.split('.')[3]);
      if (last === 0 || last === 255 || ip === deviceIp) continue;
      found.add(ip);
    }
    return [...found].slice(0, 32);
  }

  /**
   * ★ 失败说人话：把无线调试的原始输出归到 5 类，每类给一句人话 + 一个可点的下一步动作。
   * 规划 W3 要求「失败按 5 类分步提示」，这里就是判定核心。
   */
  function classifyWirelessFailure(input = {}) {
    const text = String(input.text || '');
    const deviceIp = String(input.deviceIp || '').trim();
    const endpointHost = String(input.endpointHost || '').trim();
    const lower = text.toLowerCase();

    if (deviceIp && endpointHost && isIpv4(deviceIp) && isIpv4(endpointHost) && deviceIp !== endpointHost) {
      const sameSubnet = deviceIp.split('.').slice(0, 3).join('.') === endpointHost.split('.').slice(0, 3).join('.');
      return sameSubnet
        ? {
          kind: 'wrong-ip',
          message: `手机实际 Wi-Fi 地址是 ${deviceIp}，填写的是 ${endpointHost}（同一网段但末段不对）。`,
          action: 'fill-detected-ip',
          actionLabel: `改用检测到的 ${deviceIp}`
        }
        : {
          kind: 'subnet-mismatch',
          message: `手机在 ${deviceIp}，与填写的 ${endpointHost} 不在同一网段，无线连接必然超时。`,
          action: 'check-same-wifi',
          actionLabel: '确认手机与电脑连同一个 Wi-Fi'
        };
    }
    if (/unauthorized|unauthorised|未授权|allow usb debugging|denied/i.test(lower)) {
      return {
        kind: 'unauthorized',
        message: '手机拒绝了本次调试授权。首次连接需要在手机上点「允许 USB 调试 / 允许无线调试」。',
        action: 'adb-authorize',
        actionLabel: '重启 ADB 服务后重新授权'
      };
    }
    if (/encoder|video encoder|codec|media codec|could not create/i.test(lower)) {
      return {
        kind: 'encoder',
        message: '手机编码器不支持当前画质，scrcpy 无法建立视频流。',
        action: 'lower-quality',
        actionLabel: '降到 2.4G 稳健档重试'
      };
    }
    if (/refused|cannot connect|unable to connect|timed out|timeout|no route|host unreachable|failed to connect/i.test(lower)) {
      return {
        kind: 'port-closed',
        message: `端口 ${endpointHost || '目标地址'} 连不上：设备的无线 adbd 还没起来，或端口被防火墙挡了。`,
        action: 'wireless-pair',
        actionLabel: '用无线配对重新建立连接'
      };
    }
    return {
      kind: 'unknown',
      message: text.trim() ? `连接未完成：${text.trim().slice(0, 300)}` : '连接未完成，设备没有给出明确原因。',
      action: 'wireless-pair',
      actionLabel: '打开无线配对向导重试'
    };
  }

  /** 给界面展示的一行摘要。 */
  function describeProfile(profile) {
    const p = normalizeProfile(profile);
    if (!p) return '';
    const when = p.lastUsedAt ? p.lastUsedAt.slice(0, 16).replace('T', ' ') : '未知时间';
    return `${p.model ? `${p.model} · ` : ''}${p.host}:${p.port} · 上次成功 ${when} · 共 ${p.successCount} 次`;
  }

  return {
    PROFILE_VERSION,
    MAX_DEVICES,
    MAX_RECONNECT,
    QUALITY_PRESETS,
    DEFAULT_PRESET,
    parseQuality,
    buildScrcpyArgs,
    isCustomQuality,
    isIpv4,
    normalizeProfile,
    loadProfiles,
    saveProfiles,
    rememberDevice,
    findDevice,
    forgetDevice,
    backoffDelay,
    pollPlan,
    parseArpCandidates,
    classifyWirelessFailure,
    describeProfile
  };
}