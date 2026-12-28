};
/**
 * 安装包库：把本地散落的 APK/APKS/APKM/XAPK 建成可检索的索引，
 * 并与手机上已装版本做比较，给出「可升级 / 同版本 / 会降级 / 未安装」。
 *
 * 设计原则（V2.0 红线）：
 *   - 全程只读本地文件与传入的文本，不联网、不改手机；
 *   - 所有判定逻辑是纯函数，文件 IO 集中在 scanInstallers，便于单测；
 *   - 版本比较只信 versionCode（Android 自己的规则），versionName 仅作展示；
 *   - 绝不在这里发起安装 —— 安装仍走 installAndroidFile + 危险动作闸。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const apkMeta = require('./apk_meta');

const INSTALLER_EXTENSIONS = ['.apk', '.apks', '.apkm', '.xapk'];

/** 状态常量：一次性定义，界面和测试都引用它，避免字符串漂移。 */
const STATUS = Object.freeze({
  UPGRADABLE: 'upgradable',
  SAME: 'same',
  DOWNGRADE: 'downgrade',
  NOT_INSTALLED: 'not-installed',
  UNKNOWN: 'unknown'
});

const STATUS_LABELS = Object.freeze({
  [STATUS.UPGRADABLE]: '可升级',
  [STATUS.SAME]: '同版本',
  [STATUS.DOWNGRADE]: '会降级',
  [STATUS.NOT_INSTALLED]: '未安装',
  [STATUS.UNKNOWN]: '版本未知'
});

/** 从文件名判断是不是安装包。 */
function isInstaller(name) {
  return INSTALLER_EXTENSIONS.includes(path.extname(String(name || '')).toLowerCase());
}

/**
 * 解析 `dumpsys package <pkg>` 输出里的 versionCode / versionName。
 * 典型行：`versionCode=60575 minSdk=23 targetSdk=33`
 *         `versionName=5.05.75`
 * 也兼容 `dumpsys package` 里 `versionCode=12345` 出现在别处的写法。
 */
function parseDeviceVersion(text) {
  const out = { versionCode: null, versionName: '' };
  const src = String(text || '');
  const codeMatch = src.match(/\bversionCode\s*=\s*(\d+)/);
  if (codeMatch) out.versionCode = Number(codeMatch[1]);
  const nameMatch = src.match(/\bversionName\s*=\s*(\S+)/);
  if (nameMatch) out.versionName = nameMatch[1];
  return out;
}

/**
 * 解析 `pm list packages -3 --show-versioncode` 的输出。
 *
 * 典型行：`package:com.tencent.mm versionCode:2800`
 * 一次 ADB 往返就能拿到所有第三方包的 versionCode，避免为每个本地包
 * 单独跑一次 dumpsys（300 个包就是 300 次往返，慢且吵）。
 * 读不到 versionCode 的行记成 null，buildIndex 会把它判成「版本未知」，
 * 绝不猜、绝不联网。
 *
 * @returns {{[pkg:string]: {versionCode:number|null, versionName:string}}}
 */
function parseDevicePackages(text) {
  const out = {};
  for (const line of String(text || '').split(/\r?\n/)) {
    const match = line.match(/^\s*package:([^\s:]+)(?:\s+versionCode:(\d+))?/);
    if (!match) continue;
    out[match[1]] = {
      versionCode: match[2] ? Number(match[2]) : null,
      versionName: ''
    };
  }
  return out;
}

/**
 * 比较本地安装包与手机已装版本。
 *
 * @param {object} local  { versionCode:number|null }
 * @param {object|null} device  null 表示该包未安装；否则 { versionCode:number|null }
 * @returns {{status:string, label:string, reason:string, needsDowngradeFlag:boolean}}
 */
function compareVersion(local, device) {
  const localCode = Number(local && local.versionCode) || 0;
  if (!device) {
    return { status: STATUS.NOT_INSTALLED, label: STATUS_LABELS[STATUS.NOT_INSTALLED], reason: '手机上没有这个包，可直接安装', needsDowngradeFlag: false };
  }
  const deviceCode = Number(device.versionCode) || 0;
  if (!localCode || !deviceCode) {
    return { status: STATUS.UNKNOWN, label: STATUS_LABELS[STATUS.UNKNOWN], reason: '读不到 versionCode，无法判断升级/降级', needsDowngradeFlag: false };
  }
  if (localCode > deviceCode) {
    return { status: STATUS.UPGRADABLE, label: STATUS_LABELS[STATUS.UPGRADABLE], reason: `本地 ${localCode} > 手机 ${deviceCode}`, needsDowngradeFlag: false };
  }
  if (localCode === deviceCode) {
    return { status: STATUS.SAME, label: STATUS_LABELS[STATUS.SAME], reason: `本地与手机同为 ${localCode}，覆盖安装即可`, needsDowngradeFlag: false };
  }
  return {
    status: STATUS.DOWNGRADE,
    label: STATUS_LABELS[STATUS.DOWNGRADE],
    reason: `本地 ${localCode} < 手机 ${deviceCode}，降级安装需要 adb install -d 且签名一致`,
    needsDowngradeFlag: true
  };
}

/** 把一批本地条目与「手机上已装包 → 版本」映射做合并，产出带状态的索引。 */
function buildIndex(entries, deviceVersions = {}) {
  const map = deviceVersions && typeof deviceVersions === 'object' ? deviceVersions : {};
  return entries.map((entry) => {
    const pkg = String(entry.packageName || '');
    const device = Object.prototype.hasOwnProperty.call(map, pkg) ? map[pkg] : null;
    const comparison = compareVersion(entry, device);
    return { ...entry, ...comparison };
  });
}

/**
 * 设备没连上（或读取失败）时，把整份索引标成「版本未知」。
 *
 * 为什么不能直接交给 buildIndex(entries, {})：那样每个包都会拿到
 * 「手机上没有这个包 → 未安装」，等于在骗人。连设备都没连上，
 * 我们根本没有资格对手机上的状态做任何判断，只能如实说「未知」。
 */
function markOffline(index) {
  return index.map((entry) => ({
    ...entry,
    status: STATUS.UNKNOWN,
    label: STATUS_LABELS[STATUS.UNKNOWN],
    reason: '未连接设备，无法比对手机上的版本',
    needsDowngradeFlag: false
  }));
}

/** 生成一条索引记录（不含状态，状态由 buildIndex 补）。读文件失败也返回记录。 */
function inspectInstaller(file) {
  const stat = fs.statSync(file);
  const meta = apkMeta.apkMetaFromFile(file);
  let sha256 = '';
  try {
    // 大文件只取前 8MB 做快速指纹，够用于识别「同一份安装包」
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.allocUnsafe(Math.min(stat.size, 8 * 1024 * 1024));
    fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    sha256 = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
  } catch (error) { /* 指纹失败不影响索引 */ }
  return {
    file,
    name: path.basename(file),
    size: stat.size,
    mtime: stat.mtimeMs,
    ext: path.extname(file).toLowerCase(),
    packageName: meta.packageName,
    versionCode: meta.versionCode,
    versionName: meta.versionName,
    split: meta.split,
    sha16: sha256
  };
}

/**
 * 扫描若干目录（默认只扫顶层，不递归；避免把桌面整个盘翻一遍）。
 *
 * @param {string[]} dirs
 * @param {object} options  { maxFiles=300, recursive=false, onProgress=()=>{} }
 */
function scanInstallers(dirs, options = {}) {
  const maxFiles = Number(options.maxFiles) || 300;
  const recursive = options.recursive === true;
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : () => {};
  const seen = new Set();
  const entries = [];

  const walk = (dir, depth) => {
    let names = [];
    try { names = fs.readdirSync(dir); } catch (error) { return; }
    for (const name of names) {
      if (entries.length >= maxFiles) return;
      const full = path.join(dir, name);
      let st;
      try { st = fs.statSync(full); } catch (error) { continue; }
      if (st.isDirectory()) {
        if (recursive && depth < 3 && !name.startsWith('.') && name !== 'node_modules') walk(full, depth + 1);
        continue;
      }
      if (!st.isFile() || !isInstaller(name)) continue;
      const key = full.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      try {
        entries.push(inspectInstaller(full));
        onProgress(entries.length, maxFiles);
      } catch (error) { /* 单个文件坏了不影响整批 */ }
    }
  };

  for (const dir of dirs) {
    if (entries.length >= maxFiles) break;
    if (dir && fs.existsSync(dir)) walk(dir, 0);
  }
  return entries;
}

/** 索引汇总（界面顶部一行字）。 */
function summarizeIndex(index) {
  const counts = { total: index.length };
  for (const key of Object.values(STATUS)) counts[key] = 0;
  for (const item of index) counts[item.status] = (counts[item.status] || 0) + 1;
  return counts;
}

/** 人类可读的单行描述。 */
function describeEntry(entry) {
  const ver = entry.versionName || (entry.versionCode ? `code ${entry.versionCode}` : '版本未知');
  const size = `${(entry.size / 1024 / 1024).toFixed(1)} MB`;
  return `${entry.name} · ${entry.packageName || '包名未知'} · ${ver} · ${size} · ${entry.label || ''}`;
}

module.exports = {
  INSTALLER_EXTENSIONS,
  STATUS,
  STATUS_LABELS,
  isInstaller,
  parseDeviceVersion,
  parseDevicePackages,
  compareVersion,
  buildIndex,
  markOffline,
  inspectInstaller,
  scanInstallers,
  summarizeIndex,
  describeEntry
