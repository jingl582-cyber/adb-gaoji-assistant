};
'use strict';

/**
 * Windows 版 adb 的「非 ASCII 绝对路径」缺陷修复（纯函数侧）。
 *
 * 根因（已由 Node spawn 真实模拟 Electron 实测锁定，不再重新怀疑）：
 *   adb.exe（1.0.41 / 35.0.2-12147458）通过窄字符 char** argv 接收本地路径，
 *   CreateProcessW → char** 的转换会破坏含中文的绝对路径，adb 内部 fopen 失败，
 *   报 `adb: error: cannot create file/directory '...': No such file or directory`。
 *   实测结论：
 *     · 纯英文绝对路径                         → code=0 成功
 *     · 含中文的绝对路径（哪怕文件名是英文）  → code=1 失败
 *     · cwd 指向中文目录 + local 只给 base.apk → code=0 成功
 *     · cwd 指向中文目录 + local 给 .          → code=0 成功
 *     · 相对文件名本身含中文 + 任意 cwd        → code=0 成功
 *   唯一失败条件 = 「本地参数是含非 ASCII 的绝对路径」。
 *   目标目录其实已由 fs.mkdirSync(dir, {recursive:true}) 建好，绝不是忘了建目录。
 *
 * 修复策略：把「含非 ASCII 的绝对本地路径」拆成
 *   cwd = 父目录（或该目录自身），local = 纯相对名（basename 或 '.'），
 *   让窄字符 argv 里不再出现中文绝对路径。
 *
 * 本模块「纯」的边界：不 require electron、不联网、不碰 DOM、不写文件、
 * 不改入参、不改全局状态。唯一的磁盘交互是只读的 existsSync / statSync，
 * 用来区分「pull 到一个已存在的目录」与「pull 成一个新文件」两种语义 ——
 * 这是改写结果正确性的必要输入，且对相同磁盘状态结果确定、可重入。
 */

const path = require('path');
const fs = require('fs');

// adb 全局参数：出现在子命令之前。带值的需要连带跳过它的下一个 token。
// 集合里一律用小写，判断时把 token 也转小写 —— 否则 adb 真实存在的 `-P PORT`
// 会被错误当成不带值的布尔开关，子命令定位偏移一位（回归测试已锁死此坑）。
// 仅列 adb 真实存在的带值全局参数：-s SERIAL / -t ID / -H HOST / -P PORT / -L SOCKET。
// -a / -d / -e 是不带值的布尔开关。
const GLOBAL_VALUE_FLAGS = new Set(['-s', '-h', '-p', '-l', '-t']);

function hasNonAscii(text) {
  return /[^\x00-\x7F]/.test(String(text));
}

/**
 * 跳过全局参数，返回子命令在 args 中的下标；找不到返回 -1。
 * 刻意不用 findIndex(x === 'pull')：例如 `adb shell echo pull ...` 里的 pull
 * 只是 shell 的参数而非子命令，误判会改坏命令（零回归红线）。
 */
function findSubcommandIndex(list) {
  let i = 0;
  while (i < list.length) {
    const token = String(list[i] == null ? '' : list[i]);
    if (!token.startsWith('-')) return i;
    i += GLOBAL_VALUE_FLAGS.has(token.toLowerCase()) ? 2 : 1;
  }
  return -1;
}

function isExistingDirectory(target) {
  try {
    return fs.existsSync(target) && fs.statSync(target).isDirectory();
  } catch (_) {
    // 权限 / 非法字符等异常：保守当作「不是目录」，走文件分支。
    return false;
  }
}

/**
 * 把 adb pull / push 的「含非 ASCII 的绝对本地参数」相对化。
 *
 * @param {string[]} args    adb 参数（可能带 -s SERIAL 等全局前缀）
 * @param {object}   options 传给 spawn 的选项（可能含 cwd / timeoutMs / log）
 * @returns {{ args: string[], options: object }} 新对象；无需改写时原样返回入参引用。
 */
function prepareLocalPathArgs(args, options) {
  const list = Array.isArray(args) ? args : [];
  const opts = options == null ? {} : options;

  const subIndex = findSubcommandIndex(list);
  if (subIndex < 0) return { args, options };

  const sub = String(list[subIndex] || '').toLowerCase();
  let localIndex = -1;
  if (sub === 'pull') {
    // pull REMOTE [LOCAL] —— 本地参数是子命令后第 2 个（若存在）
    const candidate = subIndex + 2;
    if (candidate < list.length) localIndex = candidate;
  } else if (sub === 'push') {
    // push LOCAL REMOTE —— 本地参数是子命令后第 1 个
    const candidate = subIndex + 1;
    if (candidate < list.length) localIndex = candidate;
  } else {
    return { args, options };
  }

  if (localIndex < 0) return { args, options }; // 没有本地参数，原样

  const local = list[localIndex];
  if (typeof local !== 'string' || !local) return { args, options };

  // 零回归红线：只有「绝对路径 + 含非 ASCII」才改写。
  // 纯 ASCII 绝对路径、相对路径（哪怕含中文）一律原样返回，args 与 options 都不动。
  if (!path.isAbsolute(local) || !hasNonAscii(local)) return { args, options };

  // 尾部带分隔符（如 'D:\中文目录\'）明确表达「目标是一个目录」，
  // 先去掉尾部分隔符再取 dirname/basename，避免把不存在的目录误当成文件名。
  const trimmed = local.replace(/[\\/]+$/, '');
  const parent = path.dirname(trimmed);
  const name = path.basename(trimmed);
  const trailingSep = trimmed !== local;
  let newLocal;
  let derivedCwd;

  if (trailingSep || isExistingDirectory(trimmed)) {
    // 目标是一个已存在的目录：`adb pull remote .` + cwd = 该目录。
    // 对应实测「cwd 指向中文目录 + local 给 . → 成功」。
    newLocal = '.';
    derivedCwd = trimmed;
  } else {
    // 目标是一个（尚不存在的）文件：`adb pull remote base.apk` + cwd = 父目录。
    // 对应实测「cwd 指向中文目录 + local 只给相对文件名 → 成功」。
    // 导出 APK 场景正是如此：目录已由 mkdirSync 建好，base.apk 还不存在。
    newLocal = name;
    derivedCwd = parent;
  }

  const nextArgs = list.slice();
  nextArgs[localIndex] = newLocal;

  // 复制一份 options，绝不污染调用方传进来的对象（测试会锁死这一点）。
  const nextOptions = Object.assign({}, opts);
  // 「若原 options 已有 cwd 则优先保留」：当原 cwd 与本次推导的 derivedCwd
  // 指向同一目录时，保留原值（字面优先保留，结果等价）。
  // 若两者冲突（或原本没有 cwd），则必须以本次推导为准：local 已被相对化，
  // 配一个不匹配的 cwd 会让文件落到错误目录，等于没修复甚至更糟。
  const sameCwd = opts.cwd != null &&
    path.resolve(String(opts.cwd)) === path.resolve(derivedCwd);
  nextOptions.cwd = sameCwd ? opts.cwd : derivedCwd;

  return { args: nextArgs, options: nextOptions };
}

module.exports = { prepareLocalPathArgs, hasNonAscii, findSubcommandIndex 