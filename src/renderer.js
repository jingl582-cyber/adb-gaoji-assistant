l>
const pages = {
  device: ['设备概览', '查看连接状态、设备信息和常用重启操作'],
  system: ['连接与投屏', '检测连接、修复 ADB 并启动有线或无线投屏'],
  root: ['Root 与面具', '检测 Root、Magisk 并安装 APK'],
  extract: ['分区提取', '备份 boot 与 init_boot 分区镜像'],
  firmware: ['固件刷机', '选择官方刷机包并执行整机 Fastboot 固件流程'],
  fastboot: ['引导刷入', '临时启动或谨慎刷入设备镜像'],
  tools: ['基础工具', '文件、显示、驱动与终端常用工具'],
  apps: ['应用管理', '安装、导出、卸载、清理和冻结应用'],
  gms: ['谷歌三件套', '检测、安装和修复 Google 服务框架、Play 服务与 Play 商店'],
  repair: ['修复与救砖', '无线、基带、救砖、分身和刷机后复测工具'],
  advanced: ['高级工具目录', '原版工作台的完整功能入口，按维护流程分组'],
  log: ['运行日志', '查看 ADB 与 Fastboot 的实时命令输出']
};

const FEATURE_GROUPS = {
  diagnose: [
    'adb-diagnose', 'ai-copilot-scan', 'ai-smart-troubleshoot', 'ai-full-diagnose', 'ai-super-plan',
    'ai-export-report', 'save-device-snapshot', 'compare-device-snapshot', 'device-report',
    'strategy-check', 'refresh-profile', 'task-queue-open', 'command-history', 'export-log',
    'export-architecture-plan', 'flash-compatibility-gate', 'resume-flash'
  ],
  rootflash: [
    'check-zygisk', 'configure-denylist-user-apps', 'list-magisk-modules', 'fastboot-continue', 'fastboot-getvar-all', 'fastboot-unlock-status',
    'fastboot-set-active', 'lenovo-unlock-go', 'moto-bl-unlock', 'reboot-fastbootd',
    'backup-key-partitions', 'extract-payload-bin', 'preview-flash', 'show-flash'
  ],
  repair: [
    'fix-adb-port', 'wireless-adb', 'fix-wifi-after-flash', 'fix-bluetooth-soft', 'fix-voice-call-audio',
    'diagnose-baseband', 'diagnose-wireless-stack', 'edl-9008-console', 'tea-clone-runtime-fix',
    'open-qpst-tools', 'install-lenovo-9008-driver', 'install-lenovo-deep-test', 'rescue-diagnose'
  ],
  apps: [
    'install-apk', 'install-apk-single', 'install-apk-batch', 'install-framework', 'install-clone-tools',
    'install-users-manager', 'install-aiwanji-toolbox', 'list-packages', 'export-apk', 'uninstall-package',
    'clear-app-data', 'freeze-app-user0', 'unfreeze-app-user0', 'gms-install-builtin', 'gms-fix-crash',
    'gms-persistent-fix', 'gms-deep-diagnose', 'gms-fix-app-license', 'gms-download-adapted',
    'gms-import-local', 'gms-open-downloads', 'gms-open-google-switch', 'gms-uninstall', 'fix-tiktok-network',
    'gms-forensic-diagnose', 'gms-restore-teu', 'gms-block-boot-disable'
  ],
  tools: [
    'adb-authorize', 'adb-reboot-system', 'reboot-system', 'reboot-recovery', 'reboot-fastboot',
    'fastboot-reboot', 'push-file', 'pull-path', 'screenshot', 'screenrecord', 'change-dpi',
    'change-size', 'reset-display', 'start-freecontrol', 'start-mirror', 'start-mirror-hq',
    'start-mirror-viewonly', 'mirror-console', 'wireless-mirror', 'install-driver',
    'install-bundled-adb-driver', 'open-terminal', 'open-tools-output', 'open-lan-share', 'clone-downloads', 'open-matched-firmware',
    'open-output', 'open-key-backup-dir', 'fastboot-driver-diagnose', 'fastboot-driver-fix'
  ],
  bootanim: [
    'bootanim-backup', 'bootanim-extract-portable', 'bootanim-check-latest-portable',
    'bootanim-install-latest-portable', 'bootanim-compat-check', 'bootanim-install-checked',
    'bootanim-install-zip', 'bootanim-image', 'bootanim-video', 'bootanim-restore', 'bootlogo-diagnose'
  ]
};

const FEATURE_LABELS = {
  'adb-diagnose': 'ADB 诊断', 'ai-copilot-scan': '智能连接扫描', 'ai-smart-troubleshoot': '规则化智能排障',
  'ai-full-diagnose': '全机智能诊断', 'ai-super-plan': '生成维修方案', 'ai-export-report': '导出诊断报告',
  'save-device-snapshot': '保存设备快照', 'compare-device-snapshot': '比较设备快照', 'device-report': '设备信息报告',
  'strategy-check': '维修策略检查', 'refresh-profile': '刷新设备档案', 'task-queue-open': '任务队列',
  'command-history': '命令历史', 'export-log': '导出日志', 'export-architecture-plan': '导出架构方案',
  'flash-compatibility-gate': '刷机兼容性门禁', 'resume-flash': '返回刷机工作台',
  'check-root': '检测 Root', 'check-magisk': '检测 Magisk', 'check-zygisk': '检测 Zygisk', 'configure-denylist-user-apps': '批量加入 DenyList',
  'list-magisk-modules': 'Magisk 模块', 'install-magisk': '安装 Alpha 面具', 'extract-all': '一键提取分区',
  'fastboot-continue': 'Fastboot 继续启动', 'fastboot-getvar-all': '读取 Fastboot 变量',
  'fastboot-unlock-status': '检测解锁状态', 'fastboot-set-active': '切换活动槽位', 'lenovo-unlock-go': '联想一键解锁',
  'moto-bl-unlock': '摩托解锁向导', 'reboot-fastbootd': '重启到 FastbootD', 'boot-image': '临时启动镜像',
  'flash-image': '刷入镜像', 'backup-key-partitions': '备份关键分区', 'extract-payload-bin': '提取 payload.bin',
  'preview-flash': '预览刷机流程', 'show-flash': '打开刷机工作台',
  'fix-adb-port': '修复 ADB 端口', 'wireless-adb': '无线 ADB', 'fix-wifi-after-flash': '刷机后修复 Wi-Fi',
  'fix-bluetooth-soft': '修复蓝牙', 'fix-voice-call-audio': '修复通话音频', 'diagnose-baseband': '基带诊断',
  'diagnose-wireless-stack': '无线栈诊断', 'edl-9008-console': '9008 救砖控制台', 'tea-clone-runtime-fix': 'Tea 分身运行修复',
  'tea-boot-builder': '用原厂 boot 自动制作', 'tea-recipe-ledger': '导出成功 boot 与失败点台账',
  'open-qpst-tools': '打开 QPST 工具', 'install-lenovo-9008-driver': '安装联想 9008 驱动',
  'install-lenovo-deep-test': '安装联想深度测试', 'rescue-diagnose': '救砖路径分析',
  'install-apk': '安装 APK', 'install-apk-single': '单个安装 APK', 'install-apk-batch': '批量安装 APK',
  'install-framework': '安装框架组件', 'install-clone-tools': '安装分身工具', 'install-users-manager': '安装用户管理器',
  'install-aiwanji-toolbox': '安装爱玩机工具箱', 'list-packages': '列出已安装应用', 'export-apk': '导出 APK',
  'uninstall-package': '卸载应用', 'clear-app-data': '清理应用数据', 'freeze-app-user0': '冻结主用户应用',
  'unfreeze-app-user0': '解冻主用户应用', 'storage-summary': '扫描存储空间', 'clear-storage-cache': '清理应用缓存',
  'export-apks-batch': '批量导出 APK', 'uninstall-packages-batch': '批量卸载应用',
  'freeze-apps-user0-batch': '批量冻结应用', 'unfreeze-apps-user0-batch': '批量解冻应用',
  'clear-storage-junk': '清理垃圾文件', 'clear-storage-photos': '清理照片', 'clear-storage-videos': '清理视频',
  'list-storage-files': '浏览手机文件',
  'export-storage-files': '导出手机文件',
  'gms-install-builtin': '安装谷歌三件套', 'gms-fix-crash': '修复 GMS 闪退',
  'gms-persistent-fix': '修复 GMS 重启失效', 'gms-deep-diagnose': 'GMS 深度诊断', 'gms-fix-app-license': '修复应用授权',
  'gms-download-adapted': '准备内置 GMS 包', 'gms-import-local': '导入本地 GMS', 'gms-open-downloads': '打开 GMS 下载目录',
  'gms-open-google-switch': '打开 Google 服务开关', 'gms-uninstall': '卸载谷歌三件套', 'fix-tiktok-network': '修复 TikTok 网络',
  'gms-forensic-diagnose': '取证诊断谁禁了三件套', 'gms-restore-teu': 'teu 提权恢复三件套',
  'gms-block-boot-disable': '禁止开机自动关 Google',
  'adb-authorize': '等待 ADB 授权', 'adb-reboot-system': 'ADB 重启系统', 'reboot-system': '重启系统',
  'reboot-recovery': '重启 Recovery', 'reboot-fastboot': '重启 Bootloader', 'fastboot-reboot': 'Fastboot 重启',
  'push-file': '推送文件', 'pull-path': '拉取文件', 'screenshot': '手机截图', 'screenrecord': '手机录屏',
  'change-dpi': '修改 DPI', 'change-size': '修改分辨率', 'reset-display': '恢复显示设置',
  'start-freecontrol': 'FreeControl 投屏', 'start-mirror': '开始有线投屏', 'start-mirror-hq': '高画质投屏',
  'start-mirror-viewonly': '仅显示不控制', 'mirror-console': '投屏控制台', 'mirror-session-status': '投屏状态', 'stop-mirror': '停止投屏', 'wireless-mirror': '无线投屏',
  'wireless-enable-port': '开启无线投屏（打开 5555 端口）', 'force-disconnect-wireless': '强制断开无线投屏',
  'install-driver': '安装安卓驱动', 'install-bundled-adb-driver': '安装内置 ADB 驱动', 'open-terminal': '打开命令行',
  'fastboot-driver-diagnose': '诊断 Fastboot 驱动', 'fastboot-driver-fix': '修复 Fastboot 驱动',
  'open-tools-output': '打开工具输出目录', 'open-lan-share': '打开局域网共享', 'clone-downloads': '打开分身下载', 'open-matched-firmware': '打开匹配固件',
  'open-output': '打开输出目录', 'open-key-backup-dir': '打开关键分区备份目录',
  'bootanim-backup': '备份开机动画', 'bootanim-extract-portable': '提取当前开机动画',
  'bootanim-check-latest-portable': '检查最新本地动画', 'bootanim-install-latest-portable': '安装最新本地动画',
  'bootanim-compat-check': '检查动画包兼容性', 'bootanim-install-checked': '安装已检查动画包',
  'bootanim-install-zip': '安装 bootanimation.zip', 'bootanim-image': '制作图片开机动画',
  'bootanim-video': '制作视频开机动画', 'bootanim-restore': '恢复开机动画', 'bootlogo-diagnose': '开机 Logo 诊断'
};

const FEATURE_DESCRIPTIONS = {
  diagnose: '读取设备状态、生成报告并管理可恢复的任务流程。',
  rootflash: '涉及镜像和引导分区的操作会先选择文件并二次确认。',
  repair: '根据设备模式执行诊断或打开对应的修复工具。',
  apps: '应用操作默认针对主用户 0，安装和卸载会明确提示目标。',
  tools: '连接、投屏、文件和显示工具。',
  bootanim: '开机动画和备份工具，操作结果会写入运行日志。'
};

// 动作元数据来自 src/actions.registry.js（由 renderer.html 先行引入），
// 与主进程共用同一份定义，避免两侧判定漂移。
const ACTIONS_REGISTRY = window.ACTIONS_REGISTRY || {};

const FEATURE_DANGER = new Set(ACTIONS_REGISTRY.DANGEROUS_ACTIONS || []);

const DANGEROUS_ACTIONS = new Set(ACTIONS_REGISTRY.DANGEROUS_ACTIONS || []);

const INSTALL_ACTIONS = new Set(ACTIONS_REGISTRY.INSTALL_ACTIONS || []);

const ACTION_CONFIRMS = ACTIONS_REGISTRY.ACTION_CONFIRMS || {};

const FASTBOOT_REQUIRED_ACTIONS = new Set(ACTIONS_REGISTRY.FASTBOOT_REQUIRED_ACTIONS || []);
const ADB_REQUIRED_ACTIONS = new Set(ACTIONS_REGISTRY.ADB_REQUIRED_ACTIONS || []);

const ACTION_FORMS = {
  'pull-path': { title: '拉取手机文件', description: '输入手机中的完整路径，文件会保存到桌面工具输出目录。', fields: [{ name: 'remotePath', label: '手机路径', value: '/sdcard/Download/', hint: '例如 /sdcard/Download/report.zip' }] },
  'change-dpi': { title: '修改显示 DPI', description: '数值过大或过小会影响显示，可使用“恢复显示”回滚。', fields: [{ name: 'dpi', label: 'DPI', value: '420', pattern: '[0-9]{2,4}', hint: '建议范围 240 - 640' }] },
  'change-size': { title: '修改屏幕分辨率', description: '使用 Android wm size 设置覆盖分辨率。', fields: [{ name: 'size', label: '分辨率', value: '1080x2400', pattern: '[0-9]{3,4}x[0-9]{3,4}', hint: '格式：宽x高，例如 1080x2400' }] },
  'screenrecord': { title: '手机录屏', description: '录屏完成后自动拉取到桌面工具输出目录。', fields: [{ name: 'duration', label: '录制秒数', value: '15', pattern: '[0-9]{1,3}', hint: '建议 5 - 180 秒' }] },
  'wireless-adb': { title: '无线 ADB', description: '手机和电脑需处于同一局域网，先保持 USB 连接完成切换。', fields: [{ name: 'host', label: '手机 IP', value: '', pattern: '[0-9.]+', hint: '例如 192.168.1.88' }, { name: 'port', label: '端口', value: '5555', pattern: '[0-9]{2,5}' }] },
  'wireless-mirror': { title: '无线投屏', description: '手机和电脑需处于同一局域网，先保持 USB 连接完成无线 ADB 切换。', fields: [{ name: 'host', label: '手机 IP', value: '', pattern: '[0-9.]+', hint: '例如 192.168.1.88' }, { name: 'port', label: '端口', value: '5555', pattern: '[0-9]{2,5}' }] },
  'wireless-pair': { title: '无线调试配对', description: '适用于 Android 11 及以上。请在开发者选项的无线调试页面读取配对端口和 6 位配对码。', fields: [{ name: 'host', label: '手机 IP', value: '', pattern: '[0-9.]+', hint: '例如 192.168.1.88' }, { name: 'pairPort', label: '配对端口', value: '', pattern: '[0-9]{1,5}', hint: '配对弹窗中显示的端口' }, { name: 'pairingCode', label: '6 位配对码', value: '', pattern: '[0-9]{6}' }, { name: 'connectPort', label: '连接端口', value: '5555', pattern: '[0-9]{1,5}', required: false, hint: '无线调试主页显示的端口，可留空仅配对' }] },
  'mirror-console': { title: '投屏控制台', description: '设置 scrcpy 码率、最长边、帧率和控制模式。', fields: [{ name: 'bitrate', label: '视频码率（Mbps）', value: '12', pattern: '[0-9]{1,3}', hint: '范围 1 - 100' }, { name: 'maxSize', label: '画面最长边', value: '1920', pattern: '[0-9]{3,4}', hint: '范围 480 - 4320' }, { name: 'fps', label: '最高帧率', value: '60', pattern: '[0-9]{2,3}', hint: '范围 15 - 120' }, { name: 'control', label: '控制模式', type: 'select', value: 'control', options: [['control', '显示并控制'], ['view', '仅显示']] }] },
  'fastboot-set-active': { title: '切换启动槽位', description: '仅适用于 A/B 分区设备，切换错误可能导致无法启动。', fields: [{ name: 'slot', label: '目标槽位', type: 'select', value: 'a', options: [['a', '槽位 A'], ['b', '槽位 B']] }] },
  // 刷入 IMG：分区用下拉而不是自由文本。
  //
  // 原来让用户手打 "boot_a" 这种带槽位后缀的名字，问题是：
  //   1) 多数人不知道 A/B 机型必须带后缀，直接打 boot 会写到不存在的分区；
  //   2) 打错一个字母要到刷写中途才报错，那时镜像已经传了一部分；
  //   3) 界面按钮写的是"选择 A/B 槽位对应的 boot 镜像"，但没有任何槽位选择。
  // 现在拆成"分区类型 + 槽位"两个下拉，由程序拼装最终分区名，
  // 同时保留"自定义"入口给非常规分区（如 vendor_boot、recovery）。
  // 刷入 IMG。
  //
  // 分区只给 boot / init_boot 两个按钮，并按手机 Android 版本自动选中：
  // Android 13 起 ramdisk 从 boot 移到了 init_boot，但用户不需要知道这件事，
  // 更不该面对 boot / init_boot / vendor_boot / vbmeta / dtbo / recovery
  // 这一串看不懂的名字。需要刷非常规分区的走「刷入其他分区」按钮
  // （见 ACTION_FORMS['flash-image-advanced']）。
  //
  // 槽位同理只给 A / B，默认落在设备当前活动槽上。
  'flash-image': {
    title: '刷入 Boot',
    description: '默认值已按你的手机选好，不确定就直接点确定。A/B 机型请选对槽位——写错槽不会生效。',
    fields: [
      {
        name: 'partition',
        label: '分区',
        type: 'segmented',
        // 实际默认值在渲染时按 Android 版本填入（见 collectActionPayload）
        value: '',
        options: [
          ['boot', 'boot'],
          ['init_boot', 'init_boot']
        ],
        dynamicDefault: 'partition'
      },
      {
        name: 'slot',
        label: '目标槽位',
        type: 'segmented',
        value: '',
        options: [['a', 'A 槽'], ['b', 'B 槽']],
        hideWhenNoSlot: true
      }
    ]
  },
  // 非常规分区：保留完整下拉与自定义输入，给确实需要的人用。
  'flash-image-advanced': {
    title: '刷入其他分区',
    description: '用于 vbmeta、dtbo、recovery 等非常规分区。请确保分区名与镜像完全匹配。',
    fields: [
      {
        name: 'partition',
        label: '分区',
        type: 'select',
        value: 'vbmeta',
        options: [
          ['vbmeta', 'vbmeta（校验 / AVB）'],
          ['dtbo', 'dtbo（设备树叠加）'],
          ['vendor_boot', 'vendor_boot（厂商内核模块）'],
          ['recovery', 'recovery（旧机型恢复分区）'],
          ['custom', '其他（手动输入分区名）']
        ]
      },
      {
        name: 'customPartition',
        label: '分区名',
        value: '',
        // pattern 会按 Chromium 的 v 模式编译，该模式下字符类里不能出现
        // 字面连字符，必须写 \x2d。写错的后果是整个 pattern 被静默忽略、
        // 校验失效（只有控制台留一行错误）。scripts/audit-form-patterns.js
        // 会在 CI 里挡住这类写法。
        pattern: '[A-Za-z0-9_\\x2d]+',
        required: false,
        showWhen: ['partition', 'custom']
      },
      {
        name: 'slot',
        label: '目标槽位',
        type: 'segmented',
        value: '',
        options: [['a', 'A 槽'], ['b', 'B 槽']],
        hideWhenNoSlot: true
      }
    ]
  },
  'gms-fix-app-license': { title: '修复依赖 Google 服务的应用', description: '放行 Google 服务后重新启动指定应用。', fields: [{ name: 'packageName', label: '目标应用包名', value: 'com.openai.chatgpt', pattern: '[A-Za-z0-9._]+' }] },
  // pattern 按 Chromium v 模式编译，连字符必须写 \x2d（详见 customPartition 处说明）
  'moto-bl-unlock': { title: 'Motorola Bootloader 解锁', description: '可先读取官网申请数据；拿到官方 Unlock Key 后再选择执行。解锁会清除数据。', fields: [{ name: 'mode', label: '操作', type: 'select', value: 'read', options: [['read', '读取解锁数据并打开官网'], ['unlock', '执行官方 Unlock Key']] }, { name: 'unlockKey', label: '官方 Unlock Key', value: '', required: false, pattern: '[A-Za-z0-9._\\x2d]*', hint: '读取数据时可留空；执行解锁码时必须填写' }] }
};

const $ = (id) => document.getElementById(id);
let currentPage = 'device';
let unreadLogs = 0;
let refreshTimer = null;
let installProgressTimer = null;
// V2.0.5 安装进度：由主进程 install-progress 事件驱动的当前视图。
// finalized 用于防止 runAction 的常规收尾把已经写好的批量汇总覆盖掉。
let installProgressView = { total: 0, index: 0, title: '', finalized: false };
// V2.0.9 连续百分比：主进程只在真实节点上报阶段，这里在阶段区间内做平滑补间，
// 让百分比持续往上爬（10% → 20% → …），而不是一直转圈等一个不确定的结束。
let installPercentTicker = null;
let installPercentStage = 'prepare';
// V2.0.10：补间内部保留小数百分比。V2.0.9 只存整数，导致「1% / 3 秒」的慢速蠕升
// 每帧只加 0.04 被取整吃掉，数字仍然纹丝不动 —— 必须用小数承载真实值。
let installPercentValue = 0;
let taskTicker = null;
// V2.0 任务取消：仅在后端确认接受取消请求后置 true，避免竞态误标「已中止」。
let cancelRequestedByUser = false;
let firmwareXmlMode = 'auto';
let latestDeviceMode = '未连接';
let latestDeviceSerial = '';
/**
 * 设备当前活动槽位（'a' / 'b'，读不到时为空串）。
 *
 * 刷 boot 时"当前活动槽位"是最常用的选择，但它要在用户打开参数弹窗**之前**
 * 就已经拿到，所以在这里作为运行时状态缓存，由状态刷新写入。
 */
let latestDeviceSlot = '';

/**
 * 设备 Android 版本（如 '14'，读不到时为空串）。
 *
 * 仅用于展示。**不要用它来猜该刷哪个分区**——实测摩托罗拉 XT2241-1
 * 系统是 Android 14，却没有 init_boot 分区（ramdisk 在 boot 里）。
 * 分区选择必须依据 fastboot 实际探测到的分区列表，见 latestDevicePartitions。
 */
let latestDeviceAndroid = '';

/**
 * 设备上真实存在的分区名（来自 flash-slot-info 的 fastboot 探测）。
 *
 * 刷 boot 的默认分区由它决定，而不是按 Android 版本推断：
 *   有 init_boot -> 默认 init_boot（GKI 标准）
 *   没有 init_boot 但有 boot -> 默认 boot
 *   只有 vendor_boot -> 默认 vendor_boot
 * 未探测到（如不在 Fastboot）时为空数组，此时不猜。
 */
let latestDevicePartitions = [];
let latestStatusSnapshot = null;
let logBuffer = '';
let lastErrorMessage = '';
const taskState = { current: null, history: [] };
let riskConfirmResolver = null;
// V2.0 写操作作用范围：与 app_scope_policy.js 的 SCOPES 保持一致。
// renderer.js 是纯浏览器脚本，不能 require，因此这里内联一份标签表。
const APP_SCOPE_LABELS = {
  primary: '仅主空间',
  existing: '主空间 + 已有该应用的分身',
  all: '全部空间'
};
const currentAppScope = () => {
  const value = $('appManagerScope')?.value || 'primary';
  return Object.prototype.hasOwnProperty.call(APP_SCOPE_LABELS, value) ? value : 'primary';
};
const appManagerState = {
  apps: [],
  filter: 'user',
  sort: 'name-asc',
  query: '',
  selectedPackage: '',
  selectedPackages: new Set(),
  listScrollTop: 0,
  view: 'apps',
  intent: '',
  loading: false,
  error: '',
  storage: null,
  storageLoading: false,
  storageError: '',
  storageFiles: [],
  storageFileCategory: 'photos',
  storageFileSort: 'size-desc',
  selectedStorageFiles: new Set(),
  storageFileRecords: new Map(),
  storageFileLoading: false,
  storageFileError: '',
  storageFilePartial: false
};
const APP_MANAGER_ENTRIES = {
  'list-packages': { view: 'apps', intent: '' },
  'export-apk': { view: 'apps', intent: 'export' },
  'uninstall-package': { view: 'apps', intent: 'uninstall' },
  'clear-app-data': { view: 'storage', intent: 'clear' },
  'freeze-app-user0': { view: 'apps', intent: 'freeze' },
  'unfreeze-app-user0': { view: 'apps', intent: 'unfreeze' }
};
const APP_MANAGER_ACTIONS = {
  launch: 'launch-package',
  export: 'export-apk',
  clear: 'clear-app-data',
  freeze: 'freeze-app-user0',
  unfreeze: 'unfreeze-app-user0',
  uninstall: 'uninstall-package'
};
const APP_BATCH_ACTIONS = {
  export: { actionId: 'export-apks-batch', label: '批量导出 APK' },
  uninstall: { actionId: 'uninstall-packages-batch', label: '批量卸载应用', dangerous: true },
  freeze: { actionId: 'freeze-apps-user0-batch', label: '批量冻结应用', dangerous: true },
  unfreeze: { actionId: 'unfreeze-apps-user0-batch', label: '批量解冻应用' }
};
const APP_MANAGER_BUTTONS = {
  launch: '<button class="primary-button" data-app-action="launch" type="button"><i class="ph ph-play" aria-hidden="true"></i><span>启动应用</span></button>',
  export: '<button class="secondary-button" data-app-action="export" type="button"><i class="ph ph-export" aria-hidden="true"></i><span>导出 APK</span></button>',
  clear: '<button class="secondary-button" data-app-action="clear" type="button"><i class="ph ph-broom" aria-hidden="true"></i><span>清理数据</span></button>',
  freeze: '<button class="secondary-button" data-app-action="freeze" type="button"><i class="ph ph-snowflake" aria-hidden="true"></i><span>冻结应用</span></button>',
  unfreeze: '<button class="secondary-button" data-app-action="unfreeze" type="button"><i class="ph ph-sun" aria-hidden="true"></i><span>解冻应用</span></button>',
  uninstall: '<button class="primary-button danger-button" data-app-action="uninstall" type="button"><i class="ph ph-trash" aria-hidden="true"></i><span>卸载当前用户</span></button>'
};
const STORAGE_ACTIONS = {
  'clear-cache': {
    actionId: 'clear-storage-cache',
    label: '清理应用缓存',
    category: 'cache',
    message: '清理全部应用的可重建缓存，应用首次重新打开时可能加载较慢，确认继续？'
  },
  'clear-junk': {
    actionId: 'clear-storage-junk',
    label: '清理垃圾文件',
    category: 'junk',
    message: '将删除下载目录中的安装包、临时文件、日志、缩略图和回收站内容，确认继续？'
  },
  'clear-photos': {
    actionId: 'clear-storage-photos',
    label: '清理全部照片',
    category: 'photos',
    message: '将永久删除手机 DCIM 和 Pictures 目录中的全部照片，此操作不可恢复，确认继续？'
  },
  'clear-videos': {
    actionId: 'clear-storage-videos',
    label: '清理全部视频',
    category: 'videos',
    message: '将永久删除手机 DCIM、Movies 和 Pictures 目录中的全部视频，此操作不可恢复，确认继续？'
  }
};
const STORAGE_FILE_CATEGORIES = {
  photos: '照片',
  videos: '视频',
  downloads: '下载',
  documents: '文档'
};

function formatBytes(value) {
  const bytes = Number(value) || 0;
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let size = bytes / 1024;
  let unit = units[0];
  for (let index = 1; index < units.length && size >= 1024; index += 1) {
    size /= 1024;
    unit = units[index];
  }
  return `${size >= 100 ? size.toFixed(0) : size >= 10 ? size.toFixed(1) : size.toFixed(2)} ${unit}`;
}

function formatFileModifiedAt(seconds) {
  const timestamp = Number(seconds) * 1000;
  if (!Number.isFinite(timestamp) || timestamp <= 0) return '修改时间未知';
  return new Date(timestamp).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderLog() {
  const log = $('log');
  if (!log) return;
  const query = $('logSearch')?.value.trim() || '';
  log.replaceChildren();
  if (!query) {
    log.textContent = logBuffer;
    $('logMatchCount').textContent = logBuffer ? `${logBuffer.split(/\r?\n/).filter(Boolean).length} 条` : '0 条';
  } else {
    const fragment = document.createDocumentFragment();
    const matcher = new RegExp(escapeRegExp(query), 'gi');
    let cursor = 0;
    let matches = 0;
    let match;
    while ((match = matcher.exec(logBuffer))) {
      fragment.appendChild(document.createTextNode(logBuffer.slice(cursor, match.index)));
      const mark = document.createElement('mark');
      mark.textContent = match[0];
      fragment.appendChild(mark);
      cursor = match.index + match[0].length;
      matches += 1;
    }
    fragment.appendChild(document.createTextNode(logBuffer.slice(cursor)));
    log.appendChild(fragment);
    $('logMatchCount').textContent = `${matches} 条匹配`;
  }
  log.scrollTop = log.scrollHeight;
}

function appendLog(text) {
  logBuffer += text;
  const progress = String(text).match(/\[任务进度\]\s+(\d+)\/(\d+)\s+(.+)/);
  if (progress && taskState.current?.state === 'running') {
    updateTaskProgress(Number(progress[1]), Number(progress[2]), progress[3].trim());
  }
  renderLog();
  if (currentPage !== 'log') {
    unreadLogs += 1;
    $('logBadge').textContent = unreadLogs > 99 ? '99+' : String(unreadLogs);
    $('logBadge').hidden = false;
  }
}

window.gaoji.onLog(appendLog);

// V2.0.5 安装进度：应用管理页看不到底部日志，批量安装的「正在装哪个、
// 成了几个」只能靠这条通道喂给进度弹窗。
if (window.gaoji.onInstallProgress) window.gaoji.onInstallProgress(handleInstallProgress);

/**
 * 刷机进度显示。
 *
 * 刷机时用户的注意力在「固件刷机」页面上，而详细输出此前只进底部日志面板，
 * 要手动切过去并滚动才能看到，过程等于不可见。这里把主进程推来的
 * flash-progress 事件渲染成页面内的进度条 + 实时输出。
 */
const flashView = {
  active: false,
  total: 0,
  succeeded: 0,
  failed: 0,
  startedAt: 0,
  /**
   * 是否自动跟随最新输出。
   *
   * 默认跟随——刷机时用户要看的就是最新进度，不该还要手动往下拉。
   * 但用户主动往上滚去回看历史时要暂停跟随，否则每次新输出都把他
   * 拽回底部，历史根本看不了。滚回底部后自动恢复。
   */
  autoFollow: true
};

/** 输出区是否已经贴在底部。留余量，避免像素误差导致误判。 */
function isConsoleAtBottom(el, slack = 32) {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= slack;
}

/**
 * 绑定输出区的滚动行为。
 *
 * 只做一次：记录用户是否离开了底部，用来决定后续是否继续自动跟随。
 */
function bindFlashConsoleScroll() {
  const preview = $('firmwarePreview');
  if (!preview || preview.dataset.scrollBound === '1') return;
  preview.dataset.scrollBound = '1';
  preview.addEventListener('scroll', () => {
    flashView.autoFollow = isConsoleAtBottom(preview);
  });
}

function resetFlashView(total, serial) {
  flashView.active = true;
  flashView.total = total;
  flashView.succeeded = 0;
  flashView.failed = 0;
  flashView.startedAt = Date.now();
  // 新一轮刷机重新开始跟随
  flashView.autoFollow = true;

  const panel = $('flashProgress');
  if (panel) panel.hidden = false;
  // 刷机期间最要紧的提醒：这时候动数据线会直接导致刷写中断、
  // 分区写一半，是变砖的主要来源。文案要显眼且始终可见。
  setText('flashProgressLabel', `正在自动刷机，请不要插拔数据线（设备 ${serial || '-'}）`, '正在自动刷机，请不要插拔数据线');
  setText('flashProgressCount', `0/${total}`, `0/${total}`);
  setText('flashProgressStats', '');
  updateFlashBar(0, total);
  // 清掉上一次的预览内容，让用户看到的是本次刷机的实时输出
  const preview = $('firmwarePreview');
  if (preview) {
    preview.textContent = '';
    bindFlashConsoleScroll();
  }
}

function updateFlashBar(done, total) {
  const bar = $('flashProgressBar');
  const fill = $('flashProgressFill');
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  if (bar) bar.setAttribute('aria-valuenow', String(percent));
  if (fill) fill.style.width = `${percent}%`;
}

/**
 * 把刷机输出追加到页面里的输出区，并自动跟随到最新一行。
 *
 * 两点关键：
 *   1. 用 insertAdjacentText 而不是 `textContent +=`。后者每次都把已有
 *      内容整体重新解析一遍，刷机输出累积到几百行时会明显变卡。
 *   2. 追加后跟到底部。配合 CSS 里给 .flash-console 设的 max-height，
 *      内容是**在盒子内部滚动**的，所以设置 scrollTop 才有效——
 *      此前只有 min-height，内容一多盒子就被撑高、溢出的是整个页面，
 *      scrollTop 不起作用，用户只能自己往下拉页面。
 */
function appendFlashOutput(text) {
  const preview = $('firmwarePreview');
  if (!preview || !text) return;
  preview.insertAdjacentText('beforeend', text);
  if (flashView.autoFollow) preview.scrollTop = preview.scrollHeight;
}

function handleFlashProgress(event) {
  if (!event || typeof event !== 'object') return;
  const total = Number(event.total) || flashView.total || 0;

  switch (event.phase) {
    case 'start':
      resetFlashView(total, event.serial);
      break;

    case 'step': {
      if (!flashView.active) resetFlashView(total, '');
      const index = Number(event.index) || 0;
      setText('flashProgressLabel', `正在执行：${event.label || ''}`, '正在执行');
      setText('flashProgressCount', `${index + 1}/${total}`, `${index + 1}/${total}`);
      // 进度条与计数保持一致：计数显示"正在做第 N 个"，
      // 进度条也走 N/total，否则用户看到 1/4 却只有 0% 会以为卡住了。
      updateFlashBar(index + 1, total);
      break;
    }

    case 'waiting':
      setText('flashProgressLabel', '等待设备重新进入 Fastboot…（请不要插拔数据线）', '等待设备');
      break;

    case 'rebooting':
      setText('flashProgressLabel', '刷机完成，正在自动重启开机，请耐心等待…', '正在自动重启开机');
      break;

    case 'step-failed':
      flashView.failed += 1;
      setText('flashProgressLabel', `失败：${event.label || ''}（${event.reason || ''}）`, '执行失败');
      break;

    case 'output':
      appendFlashOutput(event.text || '');
      break;

    case 'done': {
      const summary = event.summary || {};
      flashView.active = false;
      const done = Number(summary.total) || total;
      setText('flashProgressCount', `${done}/${done}`, `${done}/${done}`);
      updateFlashBar(done, done);
      const seconds = summary.durationMs ? (summary.durationMs / 1000).toFixed(1) : '-';
      const parts = [
        `成功 ${summary.succeeded ?? 0}`,
        `失败 ${summary.failed ?? 0}`
      ];
      if (summary.skippedErase) parts.push(`跳过 erase ${summary.skippedErase}`);
      parts.push(`用时 ${seconds}s`);
      setText('flashProgressStats', parts.join(' · '), '');
      setText(
        'flashProgressLabel',
        event.ok
          ? (summary.autoRebooted ? '刷机完成，已自动重启开机' : '刷机完成，请手动开机')
          : (summary.stoppedAt ? `已在第 ${summary.stoppedAt} 步中止` : '刷机未完成'),
        '刷机结束'
      );
      // 结果行也写进输出区，便于复制留档
      appendFlashOutput(`\n===== ${event.ok ? '刷机完成' : '刷机未完成'}：${parts.join('，')} =====\n`);
      break;
    }

    default:
      break;
  }
}

if (window.gaoji.onFlashProgress) window.gaoji.onFlashProgress(handleFlashProgress);

function setText(id, value, fallback = '-') {
  $(id).textContent = value || fallback;
}

function firstDevice(status) {
  return status.adbDevices?.[0]?.serial || status.fastbootDevices?.[0]?.serial || '';
}

function connectionState(mode) {
  if (mode === '系统模式') return 'online';
  if (mode === 'Fastboot') return 'fastboot';
  // 手机已在 Fastboot 但驱动不对：状态点用告警色，绝不能显示成"离线"，
  // 否则用户以为没插好，而实际上问题出在电脑的驱动上。
  if (mode === 'Fastboot 驱动异常') return 'driver';
  if (mode === '未授权') return 'unauthorized';
  return 'offline';
}

function updateDeviceSelect(status) {
  const select = $('deviceSelect');
  const previousValue = select.value;
  const devices = [...(status.adbDevices || []), ...(status.fastbootDevices || [])];
  select.replaceChildren();
  if (!devices.length) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = '未连接';
    select.appendChild(option);
    return;
  }
  for (const device of devices) {
    const option = document.createElement('option');
    option.value = device.serial;
    option.dataset.transport = device.state === 'fastboot' ? 'fastboot' : 'adb';
    option.textContent = `${device.serial} (${device.state})`;
    select.appendChild(option);
  }
  // V2.0.7：优先保持用户当前选择；首次加载（无历史选择）时选中"采样目标设备"，
  // 让下拉框与下方电量/型号卡片显示的是同一台，不出现"看着 A 显示 B"。
  if (devices.some((device) => device.serial === previousValue)) {
    select.value = previousValue;
  } else if (status.targetSerial && devices.some((device) => device.serial === status.targetSerial)) {
    select.value = status.targetSerial;
  }
}

function updateRebootAvailability() {
  const connected = latestDeviceMode === '系统模式' || latestDeviceMode === 'Fastboot';
  document.querySelectorAll('[data-action="reboot-system"], [data-action="adb-reboot-system"], [data-action="reboot-recovery"], [data-action="reboot-fastboot"]').forEach((button) => {
    button.disabled = !connected;
    button.title = connected ? '' : '请先连接并授权 ADB，或进入 Fastboot。';
  });
  document.querySelectorAll('[data-action="fastboot-reboot"]').forEach((button) => {
    button.disabled = latestDeviceMode !== 'Fastboot';
    button.title = latestDeviceMode === 'Fastboot' ? '' : '仅在设备已进入 Fastboot 时可用。';
  });
}

function updateBattery(status) {
  const info = window.BATTERY_INFO.parseBatteryInfo(status.props?.battery || '');
  const widget = $('batteryWidget');
  const fill = $('batteryFill');
  widget.dataset.tone = info.tone;
  widget.dataset.charging = String(info.charging);
  fill.style.width = info.known ? `${Math.max(4, info.level)}%` : '0%';
  $('batteryText').textContent = info.known ? String(info.level) : '--';
  $('batteryState').textContent = info.statusLabel;
  $('batteryDetail').textContent = info.detail;
  widget.setAttribute('aria-valuenow', info.known ? String(info.level) : '0');
  widget.setAttribute('aria-valuetext', info.known
    ? `电量 ${info.level}%，${info.statusLabel}${info.detail ? '，' + info.detail : ''}`
    : '电量未知');
}

function updateStatusUI(status) {
  // V2.0.4：刷机等独占 USB 的操作期间，主进程不再探测状态，回的是上一次快照
  // 并带 probing: true。这里必须**整块跳过渲染**——否则会把刷机前那一瞬间的
  // 旧状态（甚至"未连接"）重新写回界面，用户看到的就是"一刷机就不显示了"。
  // 保留界面上的最后一次有效状态，刷完自动恢复刷新。
  if (status && status.probing) {
    return;
  }
  latestStatusSnapshot = status;
  const mode = status.mode || '未连接';
  latestDeviceMode = mode;
  const state = connectionState(mode);
  // V2.0.7：序列号显示"本次状态采集的目标设备"，与电量/型号来自同一台，
  // 避免多设备时"第二台电量 + 第一台序列号"错配。老快照无 targetSerial 时退回 firstDevice。
  const serial = status.targetSerial || firstDevice(status);
  latestDeviceSerial = serial;
  const model = status.props?.model || '';

  $('modePill').dataset.state = state;
  $('modePill').querySelector('span:last-child').textContent = mode;
  $('sidebarConnection').dataset.state = state;
  $('sidebarMode').textContent = mode;
  $('sidebarDevice').textContent = serial || '等待设备';
  $('deviceName').textContent = model || serial || '未检测到设备';
  $('heroStatus').textContent = status.deviceText || '请连接手机并开启 USB 调试';
  setText('connectionModeText', mode, '未连接');
  latestDeviceSlot = String(status.props?.slot || '').replace(/^_/, '').toLowerCase();
  if (!/^[ab]$/.test(latestDeviceSlot)) latestDeviceSlot = '';
  latestDeviceAndroid = String(status.props?.android || '').trim();
  setText('slotText', latestDeviceSlot ? latestDeviceSlot.toUpperCase() : '', '-');
  const recommendationTitle = mode === '未连接' ? '先连接手机并完成 USB 调试授权'
    : mode === '未授权' ? '请在手机上确认 USB 调试授权'
    : mode === 'Fastboot' ? '设备已进入 Fastboot，请先核对机型和操作目标'
    : mode === 'Fastboot 驱动异常' ? '手机在 Fastboot，需要修复电脑这边的驱动'
    : '设备已连接，可以选择需要执行的功能';
  $('recommendationTitle').textContent = recommendationTitle;
  const recommendationText = mode === 'Fastboot 驱动异常'
    ? '手机自己已经报告进入 Fastboot，但 Windows 把设备绑到了 ADB 驱动，fastboot 无法通信。点下面「一键修复 Fastboot 驱动」，不要反复拔插数据线。'
    : mode === '未连接' ? '连接向导会区分未连接、未授权、ADB 和 Fastboot 状态。' : status.deviceText || '设备状态已更新。';
  $('recommendationText').textContent = recommendationText;

  setText('manufacturer', status.props?.manufacturer);
  setText('deviceCode', status.props?.device);
  setText('androidVersion', status.props?.android);
  setText('model', model);
  setText('serial', serial);
  setText('cpu', status.props?.cpu);
  setText('rootStatus', status.root?.ok ? '已授权' : mode === '系统模式' ? '未授权' : '未知', '未知');
  setText('magiskStatus', status.magisk?.state, '未知');
  updateDriverHint(status);
  updateBattery(status);
  updateDeviceSelect(status);
  updateRebootAvailability();
  updateDeviceIdentity(status);
}

/**
 * 驱动异常提示条 —— V2.0.4。
 *
 * 只在主进程判定为「Fastboot 驱动异常」时显示。以前这种情况会被渲染成
 * 「未连接」，用户反复拔插数据线、换口、重启手机都修不好，因为问题在电脑侧。
 * 这里把原因和两个可点的修复按钮直接摆出来，不需要用户去猜。
 */
function updateDriverHint(status) {
  const hint = $('driverHint');
  if (!hint) return;
  const issue = status.driverIssue;
  const visible = status.mode === 'Fastboot 驱动异常' || Boolean(issue);
  hint.dataset.visible = visible ? 'true' : 'false';
  if (!visible) return;
  const text = $('driverHintText');
  if (text) {
    const detail = issue?.hint || status.deviceText || '';
    const count = issue?.brokenCount ? `（本次检测到 ${issue.brokenCount} 个无法通信的设备）` : '';
    text.textContent = `${detail}${count}`;
  }
}

// V2.0「以设备为中心」：常驻设备身份条。切到刷机/引导刷入页后仍能看到当前操作目标，
// 避免 100+ 动作里认错手机。文案由 device_identity.js（UMD 纯函数）统一计算，
// 这里只负责把结果写进 DOM（全程 textContent，不拼接 HTML）。
function updateDeviceIdentity(status) {
  const api = window.DEVICE_IDENTITY;
  const bar = $('deviceIdentity');
  if (!api || !bar) return;
  const selected = $('deviceSelect')?.value || '';
  const info = api.describeIdentity(status, selected);
  bar.dataset.state = info.state;
  $('deviceIdentityTitle').textContent = info.title;
  $('deviceIdentitySubtitle').textContent = info.subtitle;
  $('deviceIdentityMode').textContent = api.STATE_LABELS[info.state] || '未连接';
  bar.title = info.hasTarget
    ? `当前操作目标：${info.serial}${info.fromSelection ? '（手动选择）' : '（自动检测）'}`
    : '当前没有连接设备，写入类操作请先连接并核对';
}

function setTaskStatus(state, message) {
  const taskStatus = $('taskStatus');
  const icon = taskStatus.querySelector('i');
  taskStatus.dataset.state = state;
  taskStatus.querySelector('span').textContent = message;
  icon.className = `ph ${taskIcon(state)}`;
  const meta = $('taskStatusMeta');
  if (meta) meta.textContent = taskState.current?.state === 'running' ? formatDuration(Date.now() - taskState.current.startedAt) : '';
  $('copyTaskError').hidden = state !== 'error' || !lastErrorMessage;
}

function formatDuration(milliseconds) {
  const seconds = Math.max(0, Math.round(milliseconds / 1000));
  if (seconds < 60) return `${seconds} 秒`;
  return `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
}

function taskIcon(state) {
  if (state === 'running') return 'ph-spinner-gap';
  if (state === 'error') return 'ph-warning-circle';
  if (state === 'warning') return 'ph-warning';
  return 'ph-check-circle';
}

function renderTaskCenter() {
  const current = taskState.current;
  const summary = $('taskCenterSummary');
  const currentTitle = $('currentTaskTitle');
  const currentDetail = $('currentTaskDetail');
  const currentTime = $('currentTaskTime');
  const currentPanel = $('taskCenterCurrent');
  if (current) {
    currentPanel.dataset.state = current.state;
    currentPanel.querySelector('.task-center-state i').className = `ph ${taskIcon(current.state)}`;
    currentTitle.textContent = current.label;
    currentDetail.textContent = current.message;
    currentTime.textContent = current.state === 'running' ? `已运行 ${formatDuration(Date.now() - current.startedAt)}` : formatDuration(current.durationMs || 0);
    summary.textContent = current.state === 'running' ? '正在执行 1 个任务' : `最近完成：${current.label}`;
  } else {
    currentPanel.dataset.state = 'idle';
    currentPanel.querySelector('.task-center-state i').className = 'ph ph-check-circle';
    currentTitle.textContent = '准备就绪';
    currentDetail.textContent = '等待执行操作';
    currentTime.textContent = '--';
    summary.textContent = '当前没有正在执行的任务';
  }
  const history = $('taskHistory');
  history.replaceChildren();
  if (!taskState.history.length) {
    const empty = document.createElement('div');
    empty.className = 'task-history-empty';
    empty.textContent = '暂无任务记录';
    history.appendChild(empty);
    return;
  }
  for (const item of taskState.history) {
    const row = document.createElement('div');
    row.className = 'task-history-item';
    row.dataset.state = item.state;
    row.innerHTML = `<i class="ph ph-circle-fill" aria-hidden="true"></i><div><strong></strong><small></small></div><time></time>`;
    row.querySelector('strong').textContent = item.label;
    row.querySelector('small').textContent = `${item.message}${item.code === undefined ? '' : ` · 退出码 ${item.code}`} · ${formatDuration(item.durationMs)}`;
    row.querySelector('time').textContent = item.finishedAt;
    history.appendChild(row);
  }
}

function beginTask(label, action, total = 0) {
  if (taskState.current?.state === 'running') {
    setTaskStatus('warning', `已有任务正在执行：${taskState.current.label}`);
    return false;
  }
  taskState.current = { label, action, state: 'running', message: '正在准备，请稍候...', total, completed: 0, startedAt: Date.now() };
  lastErrorMessage = '';
  // V2.0 任务取消：每个新任务重置标志并显示「请求中止」按钮。
  cancelRequestedByUser = false;
  const cancelBtn = $('cancelCurrentTask');
  if (cancelBtn) {
    cancelBtn.hidden = false;
    cancelBtn.disabled = false;
    const cancelLabel = cancelBtn.querySelector('span');
    if (cancelLabel) cancelLabel.textContent = '请求中止';
  }
  window.clearInterval(taskTicker);
  taskTicker = window.setInterval(() => {
    if (taskState.current?.state === 'running') {
      setTaskStatus('running', `正在执行：${taskState.current.label} · ${taskState.current.message}`);
      renderTaskCenter();
    }
  }, 1000);
  setTaskStatus('running', `正在执行：${label}`);
  renderTaskCenter();
  return true;
}

function updateTaskProgress(completed, total, detail = '') {
  const current = taskState.current;
  if (!current || current.state !== 'running') return;
  current.completed = Math.max(0, Math.min(Number(completed) || 0, Number(total) || 0));
  current.total = Math.max(0, Number(total) || 0);
  current.message = current.total ? `已完成 ${current.completed} / ${current.total}${detail ? `：${detail}` : ''}` : (detail || '正在执行，请稍候...');
  setTaskStatus('running', `正在执行：${current.label} · ${current.message}`);
  renderTaskCenter();
}

function finishTask(state, message, code) {
  // V2.0 任务取消：无论走哪条分支，任务结束都必须收起「请求中止」按钮。
  const cancelBtn = $('cancelCurrentTask');
  if (cancelBtn) { cancelBtn.hidden = true; cancelBtn.disabled = false; }
  if (!taskState.current) {
    setTaskStatus(state, message);
    return;
  }
  const current = taskState.current;
  current.state = state;
  current.message = message;
  current.code = code;
  current.durationMs = Date.now() - current.startedAt;
  current.finishedAt = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  taskState.history.unshift({ ...current });
  taskState.history = taskState.history.slice(0, 20);
  window.clearInterval(taskTicker);
  taskTicker = null;
  setTaskStatus(state, message);
  renderTaskCenter();
}

/**
 * V2.0 任务取消：向主进程发「请求中止」信号。
 *
 * 措辞用「请求中止」而不是「取消」：单次 runProcess 能真 kill，但 dialog
 * 选择框 / shell.openPath / detached cmd / 刷机全流程有的只能等当前步骤结束；
 * 刷机中途 kill 还可能留半刷状态，所以界面明确提示「请勿断开 USB」。
 */
async function cancelTask() {
  if (taskState.current?.state !== 'running') return;
  const btn = $('cancelCurrentTask');
  if (btn) {
    btn.disabled = true;
    const label = btn.querySelector('span');
    if (label) label.textContent = '正在中止…';
  }
  appendLog('\n[请求] 用户请求中止当前任务…\n');
  try {
    const result = await window.gaoji.cancel();
    if (result?.code === 0) {
      cancelRequestedByUser = true;
      appendLog(`[请求] 已通知主进程${result.stdout ? `：${result.stdout}` : ''}\n`);
    } else {
      appendLog(`[提示] ${result?.stderr || '当前已无可中止的任务'}\n`);
    }
  } catch (error) {
    appendLog(`[提示] 中止请求发送失败：${error.message}\n`);
  }
}

function validateActionContext(action) {
  if (FASTBOOT_REQUIRED_ACTIONS.has(action) && latestDeviceMode !== 'Fastboot') return '当前设备未处于 Fastboot，已阻止危险操作。';
  if (ADB_REQUIRED_ACTIONS.has(action) && latestDeviceMode !== '系统模式') return '当前设备未处于已授权的系统模式，已阻止操作。';
  return '';
}

function askRiskConfirmation({ message, action, target }) {
  const dialog = $('riskConfirmDialog');
  $('riskConfirmMessage').textContent = message;
  $('riskConfirmDevice').textContent = latestDeviceSerial || '未连接';
  $('riskConfirmMode').textContent = latestDeviceMode;
  $('riskConfirmTarget').textContent = target || action || '-';
  return new Promise((resolve) => {
    riskConfirmResolver = resolve;
    dialog.showModal();
  });
}

function settleRiskConfirmation(value) {
  if (riskConfirmResolver) riskConfirmResolver(value);
  riskConfirmResolver = null;
  $('riskConfirmDialog').close();
}

function labelForFeature(action) {
  if (FEATURE_LABELS[action]) return FEATURE_LABELS[action];
  return action.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function renderFeatureGroup(group, target) {
  if (!target) return;
  target.replaceChildren();
  const actions = FEATURE_GROUPS[group] || [];
  for (const action of actions) {
    const button = document.createElement('button');
    button.className = `command-tile feature-tile${FEATURE_DANGER.has(action) ? ' danger-tile' : ''}`;
    button.dataset.action = action;
    if (FEATURE_DANGER.has(action)) button.dataset.confirm = `${labelForFeature(action)}可能修改设备或应用状态，确认继续？`;
    button.innerHTML = `<span class="command-icon"><i class="ph ${FEATURE_DANGER.has(action) ? 'ph-warning' : 'ph-wrench'}" aria-hidden="true"></i></span><span class="command-copy"><strong></strong><small></small></span><i class="ph ph-caret-right command-arrow" aria-hidden="true"></i>`;
    button.querySelector('strong').textContent = labelForFeature(action);
    button.querySelector('small').textContent = FEATURE_DESCRIPTIONS[group] || '原版工作台功能入口，执行结果会保留在运行日志。';
    target.appendChild(button);
  }
}

function renderFeatureDirectory(group = 'diagnose') {
  renderFeatureGroup(group, $('advancedFeatures'));
  const count = Object.values(FEATURE_GROUPS).flat().length;
  $('featureCount').textContent = `${count} 个功能入口`;
  document.querySelectorAll('[data-feature-tab]').forEach((tab) => tab.classList.toggle('active', tab.dataset.featureTab === group));
}

function initializeFeaturePages() {
  renderFeatureGroup('apps', document.querySelector('[data-feature-group="apps"]'));
  renderFeatureGroup('repair', document.querySelector('[data-feature-group="repair"]'));
  renderFeatureDirectory();
  document.querySelectorAll('[data-feature-tab]').forEach((tab) => {
    tab.addEventListener('click', () => renderFeatureDirectory(tab.dataset.featureTab));
  });
}

async function refreshStatus(options = {}) {
  const refreshButton = $('refresh');
  refreshButton.classList.add('is-loading');
  try {
    // V2.0.7：把下拉框选中的设备传给主进程，采对应设备的电量/型号/root。
    // 多设备时选中哪台就显示哪台，彻底解决"无法区分"；无选中时传空串走原逻辑。
    const selectedSerial = $('deviceSelect')?.value || '';
    const status = await window.gaoji.getStatus(selectedSerial);
    updateStatusUI(status);
    if (options.announce) setTaskStatus('success', '设备状态已刷新');
  } catch (error) {
    appendLog(`\n[状态刷新失败] ${error.message}\n`);
    setTaskStatus('error', '状态刷新失败，请查看日志');
  } finally {
    refreshButton.classList.remove('is-loading');
  }
}

function switchPage(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach((nav) => nav.classList.toggle('active', nav.dataset.page === page));
  document.querySelectorAll('.page').forEach((element) => element.classList.toggle('active', element.id === `page-${page}`));
  $('pageTitle').textContent = pages[page][0];
  $('pageSub').textContent = pages[page][1];
  document.querySelector(`.nav-item[data-page="${page}"]`)?.scrollIntoView({ block: 'nearest' });
  if (page === 'log') {
    unreadLogs = 0;
    $('logBadge').hidden = true;
  }
  // 进入「引导刷入」页时刷新一次设备分区探测。
  // 刷 boot 的默认分区依赖它——不探测就只能按版本猜，
  // 而版本猜不准（Android 14 的机型也可能没有 init_boot 分区）。
  if (page === 'fastboot') refreshDevicePartitions();
}

/** 分区探测是否正在进行，避免重复发起 */
let partitionProbeInFlight = null;

/**
 * 探测设备上真实存在的分区，结果写入 latestDevicePartitions。
 *
 * 静默失败：探测不到（不在 Fastboot、设备未连接）时保持空数组，
 * 由刷入弹窗提示用户先检测，而不是猜一个分区出来。
 */
function refreshDevicePartitions() {
  if (partitionProbeInFlight) return partitionProbeInFlight;
  if (latestDeviceMode !== 'Fastboot') {
    // 不在 Fastboot 时 fastboot getvar 拿不到分区表，清空避免用过期的结果
    latestDevicePartitions = [];
    partitionProbeInFlight = null;
    return Promise.resolve();
  }
  partitionProbeInFlight = window.gaoji
    .run('flash-slot-info', {})
    .then((result) => {
      const info = result && result.slotInfo;
      latestDevicePartitions = Array.isArray(info && info.available) ? info.available : [];
      if (info && info.ramdiskPartition) {
        appendLog(`[分区探测] 设备建议刷入分区：${info.ramdiskPartition}（${info.ramdiskSource}）\n`);
      }
      return latestDevicePartitions;
    })
    .catch(() => {
      latestDevicePartitions = [];
    })
    .then(() => {
      partitionProbeInFlight = null;
    });
  return partitionProbeInFlight;
}

function filteredApps() {
  const query = appManagerState.query.trim().toLocaleLowerCase('zh-CN');
  const compareName = (a, b) => a.label.localeCompare(b.label, 'zh-CN') || a.packageName.localeCompare(b.packageName);
  const compareApps = (a, b) => {
    switch (appManagerState.sort) {
      case 'name-desc': return -compareName(a, b);
      case 'size-desc': return (Number(b.sizeBytes) || 0) - (Number(a.sizeBytes) || 0) || compareName(a, b);
      case 'size-asc': return (Number(a.sizeBytes) || 0) - (Number(b.sizeBytes) || 0) || compareName(a, b);
      case 'type-user': return Number(a.system) - Number(b.system) || compareName(a, b);
      case 'type-system': return Number(b.system) - Number(a.system) || compareName(a, b);
      case 'state-frozen': return Number(b.frozen) - Number(a.frozen) || compareName(a, b);
      case 'state-enabled': return Number(a.frozen) - Number(b.frozen) || compareName(a, b);
      default: return compareName(a, b);
    }
  };
  return appManagerState.apps.filter((app) => {
    const category = appManagerState.filter === 'all'
      || (appManagerState.filter === 'user' && !app.system)
      || (appManagerState.filter === 'system' && app.system)
      || (appManagerState.filter === 'frozen' && app.frozen);
    const text = `${app.label} ${app.packageName}`.toLocaleLowerCase('zh-CN');
    return category && (!query || text.includes(query));
  }).sort(compareApps);
}

function renderAppDetail(app) {
  const detail = $('appManagerDetail');
  detail.replaceChildren();
  if (!app) {
    const empty = document.createElement('div');
    empty.className = 'app-detail-empty';
    empty.textContent = '选择一个应用查看详情';
    detail.appendChild(empty);
    return;
  }

  const heading = document.createElement('div');
  heading.className = 'app-detail-heading';
  const title = document.createElement('h3');
  title.textContent = app.label;
  const packageName = document.createElement('p');
  packageName.textContent = app.packageName;
  heading.append(title, packageName);

  const grid = document.createElement('div');
  grid.className = 'app-detail-grid';
  for (const [label, value] of [
    ['版本', app.versionName || '-'],
    ['类型', app.system ? '系统应用' : '用户应用'],
    ['占用空间', app.sizeBytes ? formatBytes(app.sizeBytes) : '系统未提供'],
    ['缓存', app.cacheBytes ? formatBytes(app.cacheBytes) : '0 B'],
    ['状态', app.frozen ? '已冻结' : '正常'],
    ['存储位置', app.storage === 'external' ? '外部存储' : '内部存储'],
    ['启动入口', app.launchable ? '可启动' : '无启动入口'],
    ['启用状态', app.enabled ? '已启用' : '已停用']
  ]) {
    const cell = document.createElement('div');
    const caption = document.createElement('span');
    const strong = document.createElement('strong');
    caption.textContent = label;
    strong.textContent = value;
    cell.append(caption, strong);
    grid.appendChild(cell);
  }

  const actions = document.createElement('div');
  actions.className = 'app-detail-actions';
  actions.innerHTML = [APP_MANAGER_BUTTONS.launch, APP_MANAGER_BUTTONS.export, APP_MANAGER_BUTTONS.clear,
    app.frozen ? APP_MANAGER_BUTTONS.unfreeze : APP_MANAGER_BUTTONS.freeze,
    app.system ? '' : APP_MANAGER_BUTTONS.uninstall].join('');
  actions.querySelector(`[data-app-action="${appManagerState.intent}"]`)?.classList.add('is-recommended');
  const launch = actions.querySelector('[data-app-action="launch"]');
  launch.disabled = !app.launchable;
  launch.title = app.launchable ? '在手机上启动应用' : '此应用没有可用的启动入口';
  detail.append(heading, grid, actions);
}

function selectedApps() {
  return appManagerState.apps.filter((app) => appManagerState.selectedPackages.has(app.packageName));
}

function eligibleBatchApps(action) {
  const apps = selectedApps();
  if (action === 'uninstall') return apps.filter((app) => !app.system);
  if (action === 'freeze') return apps.filter((app) => !app.frozen);
  if (action === 'unfreeze') return apps.filter((app) => app.frozen);
  return apps;
}

function renderAppBatchToolbar(visibleApps) {
  const selected = selectedApps();
  const selectedVisible = visibleApps.filter((app) => appManagerState.selectedPackages.has(app.packageName));
  const selectAll = $('selectAllVisibleApps');
  selectAll.disabled = appManagerState.loading || !visibleApps.length;
  selectAll.checked = Boolean(visibleApps.length) && selectedVisible.length === visibleApps.length;
  selectAll.indeterminate = selectedVisible.length > 0 && selectedVisible.length < visibleApps.length;
  $('selectedAppCount').textContent = `已选 ${selected.length} 项`;
  document.querySelectorAll('[data-app-batch-action]').forEach((button) => {
    const eligible = eligibleBatchApps(button.dataset.appBatchAction);
    button.disabled = appManagerState.loading || !eligible.length;
    button.title = eligible.length ? `将处理 ${eligible.length} 个应用` : '当前选择中没有可执行此操作的应用';
  });
}

function renderAppManager() {
  const previousScrollTop = Math.max(0, Number(appManagerState.listScrollTop) || 0);
  const apps = filteredApps();
  if (!apps.some((app) => app.packageName === appManagerState.selectedPackage)) {
    appManagerState.selectedPackage = apps[0]?.packageName || '';
  }
  const selected = apps.find((app) => app.packageName === appManagerState.selectedPackage);
  $('appManagerSummary').textContent = appManagerState.loading
    ? '正在读取手机应用'
    : `当前显示 ${apps.length} 个，共 ${appManagerState.apps.length} 个应用`;
  const message = $('appManagerMessage');
  message.textContent = appManagerState.loading ? '正在读取应用名称、包名和状态...' : appManagerState.error;
  message.dataset.state = appManagerState.error ? 'error' : appManagerState.loading ? 'loading' : '';

  const counts = {
    user: appManagerState.apps.filter((app) => !app.system).length,
    system: appManagerState.apps.filter((app) => app.system).length,
    frozen: appManagerState.apps.filter((app) => app.frozen).length,
    all: appManagerState.apps.length
  };
  document.querySelectorAll('[data-app-filter]').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.appFilter === appManagerState.filter);
    tab.querySelector('span').textContent = String(counts[tab.dataset.appFilter] || 0);
  });
  renderAppBatchToolbar(apps);

  const list = $('appManagerList');
  list.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const app of apps) {
    const row = document.createElement('div');
    row.className = 'app-list-item';
    row.dataset.packageName = app.packageName;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', String(app.packageName === appManagerState.selectedPackage));
    row.classList.toggle('is-batch-selected', appManagerState.selectedPackages.has(app.packageName));
    const checkbox = document.createElement('input');
    checkbox.className = 'app-select-checkbox';
    checkbox.type = 'checkbox';
    checkbox.checked = appManagerState.selectedPackages.has(app.packageName);
    checkbox.dataset.appSelect = app.packageName;
    checkbox.setAttribute('aria-label', `选择 ${app.label}`);
    const open = document.createElement('button');
    open.className = 'app-list-open';
    open.type = 'button';
    open.dataset.appOpen = app.packageName;
    const copy = document.createElement('span');
    const label = document.createElement('strong');
    const pkg = document.createElement('small');
    label.textContent = app.label;
    pkg.textContent = app.packageName;
    copy.append(label, pkg);
    open.appendChild(copy);
    const meta = document.createElement('span');
    meta.className = 'app-list-meta';
    const size = document.createElement('span');
    size.className = 'app-list-size';
    size.textContent = app.sizeBytes ? formatBytes(app.sizeBytes) : '--';
    meta.appendChild(size);
    if (app.frozen) {
      const badge = document.createElement('span');
      badge.className = 'app-state-badge';
      badge.textContent = '已冻结';
      meta.appendChild(badge);
    }
    row.append(checkbox, open, meta);
    fragment.appendChild(row);
  }
  if (!apps.length) {
    const empty = document.createElement('div');
    empty.className = 'app-list-empty';
    empty.textContent = appManagerState.loading ? '正在读取...' : '没有符合条件的应用';
    fragment.appendChild(empty);
  }
  list.appendChild(fragment);
  const maxScrollTop = Math.max(0, list.scrollHeight - list.clientHeight);
  list.scrollTop = Math.min(previousScrollTop, maxScrollTop);
  renderAppDetail(selected);
}

async function loadAppManager(preferredPackage = appManagerState.selectedPackage, { allowActiveTask = false } = {}) {
  const active = taskState.current?.state === 'running';
  if (active && !allowActiveTask) {
    setTaskStatus('warning', `已有任务正在执行：${taskState.current.label}`);
    return;
  }
  const ownsTask = !active;
  if (ownsTask && !beginTask('扫描应用列表', 'list-packages')) return;
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  const payload = { serial: selectedDevice?.value || '', transport: selectedDevice?.dataset.transport || '' };
  appManagerState.loading = true;
  appManagerState.error = '';
  renderAppManager();
  try {
    const result = await window.gaoji.run('list-packages', payload);
    if (result.code !== 0 || !Array.isArray(result.data?.apps)) {
      appManagerState.apps = [];
      appManagerState.selectedPackage = '';
      appManagerState.error = result.stderr || result.stdout || '应用列表读取失败。';
      appendLog(`\n[应用列表] ${appManagerState.error}\n`);
      setTaskStatus('error', '应用列表读取失败');
      if (ownsTask) finishTask('error', '应用列表读取失败', result.code);
      return;
    }
    appManagerState.apps = result.data.apps;
    const availablePackages = new Set(appManagerState.apps.map((app) => app.packageName));
    appManagerState.selectedPackages = new Set([...appManagerState.selectedPackages].filter((packageName) => availablePackages.has(packageName)));
    appManagerState.selectedPackage = appManagerState.apps.some((app) => app.packageName === preferredPackage) ? preferredPackage : '';
    setTaskStatus('success', `已读取 ${appManagerState.apps.length} 个应用`);
    if (ownsTask) finishTask('success', `应用列表扫描完成：${appManagerState.apps.length} 个`, result.code);
  } catch (error) {
    appManagerState.apps = [];
    appManagerState.selectedPackage = '';
    appManagerState.error = error.message;
    appendLog(`\n[应用列表失败] ${error.message}\n`);
    setTaskStatus('error', '应用列表读取失败');
    if (ownsTask) finishTask('error', '应用列表读取失败');
  } finally {
    appManagerState.loading = false;
    renderAppManager();
  }
}

function renderStorageManager() {
  const storage = appManagerState.storage;
  const message = $('storageManagerMessage');
  message.textContent = appManagerState.storageLoading
    ? '正在读取应用、媒体、缓存和下载目录的真实占用...'
    : appManagerState.storageError || appManagerState.storageResult || '';
  message.dataset.state = appManagerState.storageError ? 'error' : appManagerState.storageLoading ? 'loading' : appManagerState.storageResult ? 'success' : '';
  $('storageUsageText').textContent = storage ? `${formatBytes(storage.usedBytes)} / ${formatBytes(storage.totalBytes)}` : '等待扫描';
  $('storageFreeText').textContent = storage ? `可用空间 ${formatBytes(storage.freeBytes)}` : '连接设备后读取真实占用';
  const percent = storage?.totalBytes ? Math.min(100, Math.round((storage.usedBytes / storage.totalBytes) * 100)) : 0;
  $('storageUsageBar').style.width = `${percent}%`;
  document.querySelectorAll('[data-storage-category]').forEach((category) => {
    const details = storage?.categories?.[category.dataset.storageCategory];
    category.querySelector('[data-storage-value]').textContent = details ? formatBytes(details.bytes) : '--';
    const meta = details
      ? `${details.count === null ? '数量读取失败' : `${details.count} ${details.unit}`} · ${details.paths.join('、')}`
      : '等待扫描数量和占用空间';
    category.querySelector('[data-storage-meta]').textContent = meta;
    category.querySelector('[data-storage-meta]').title = meta;
  });
  renderStorageFiles();
}

function renderStorageFiles() {
  const category = STORAGE_FILE_CATEGORIES[appManagerState.storageFileCategory] || '文件';
  const files = sortedStorageFiles();
  const selectedVisible = files.filter((file) => appManagerState.selectedStorageFiles.has(file.path));
  document.querySelectorAll('[data-storage-file-category]').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.storageFileCategory === appManagerState.storageFileCategory);
    tab.disabled = appManagerState.storageFileLoading;
  });
  $('storageFileSort').disabled = appManagerState.storageFileLoading;
  const selectAll = $('selectAllStorageFiles');
  selectAll.disabled = appManagerState.storageFileLoading || !files.length;
  selectAll.checked = Boolean(files.length) && selectedVisible.length === files.length;
  selectAll.indeterminate = selectedVisible.length > 0 && selectedVisible.length < files.length;
  $('selectedStorageFileCount').textContent = `已选 ${appManagerState.selectedStorageFiles.size} 项`;
  document.querySelectorAll('[data-storage-file-action]').forEach((button) => {
    button.disabled = appManagerState.storageFileLoading || !appManagerState.selectedStorageFiles.size;
  });
  $('storageFileSummary').textContent = appManagerState.storageFileLoading
    ? `正在读取${category}...`
    : files.length ? `${category} ${files.length} 个文件` : `未读取${category}`;
  const message = $('storageFileMessage');
  message.textContent = appManagerState.storageFileLoading
    ? '正在读取名称、完整路径、大小和修改时间...'
    : appManagerState.storageFileError || (appManagerState.storageFilePartial ? '部分目录不可访问，已显示可读取文件。' : '');
  message.dataset.state = appManagerState.storageFileError ? 'error' : appManagerState.storageFileLoading ? 'loading' : appManagerState.storageFilePartial ? 'warning' : '';
  const list = $('storageFileList');
  list.replaceChildren();
  if (!files.length) {
    const empty = document.createElement('div');
    empty.className = 'storage-file-empty';
    empty.textContent = appManagerState.storageFileLoading ? '正在读取文件列表...' : `未找到${category}`;
    list.appendChild(empty);
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const file of files) {
    const row = document.createElement('div');
    row.className = 'storage-file-row';
    row.setAttribute('role', 'listitem');
    const checkbox = document.createElement('input');
    checkbox.className = 'storage-file-select';
    checkbox.type = 'checkbox';
    checkbox.checked = appManagerState.selectedStorageFiles.has(file.path);
    checkbox.dataset.storageFileSelect = file.path;
    checkbox.setAttribute('aria-label', `选择 ${file.path.split('/').pop() || file.path}`);
    const icon = document.createElement('i');
    icon.className = `ph ${appManagerState.storageFileCategory === 'videos' ? 'ph-video-camera' : appManagerState.storageFileCategory === 'photos' ? 'ph-image' : 'ph-file'}`;
    icon.setAttribute('aria-hidden', 'true');
    const copy = document.createElement('div');
    const name = document.createElement('strong');
    const location = document.createElement('small');
    name.textContent = file.path.split('/').pop() || file.path;
    location.textContent = file.path;
    copy.append(name, location);
    const meta = document.createElement('div');
    meta.innerHTML = '<strong></strong><small></small>';
    meta.querySelector('strong').textContent = formatBytes(file.bytes);
    meta.querySelector('small').textContent = formatFileModifiedAt(file.modifiedAt);
    row.append(checkbox, icon, copy, meta);
    fragment.appendChild(row);
  }
  list.appendChild(fragment);
}

function sortedStorageFiles() {
  const compareName = (a, b) => a.path.localeCompare(b.path, 'zh-CN');
  const compare = (a, b) => {
    switch (appManagerState.storageFileSort) {
      case 'size-asc': return Number(a.bytes) - Number(b.bytes) || compareName(a, b);
      case 'time-desc': return Number(b.modifiedAt) - Number(a.modifiedAt) || compareName(a, b);
      case 'time-asc': return Number(a.modifiedAt) - Number(b.modifiedAt) || compareName(a, b);
      case 'name-desc': return -compareName(a, b);
      case 'name-asc': return compareName(a, b);
      default: return Number(b.bytes) - Number(a.bytes) || compareName(a, b);
    }
  };
  return [...appManagerState.storageFiles].sort(compare);
}

function setAppManagerView(view) {
  appManagerState.view = view === 'storage' ? 'storage' : 'apps';
  $('appManagerAppView').hidden = appManagerState.view !== 'apps';
  $('storageManagerView').hidden = appManagerState.view !== 'storage';
  document.querySelectorAll('[data-app-manager-view]').forEach((tab) => tab.classList.toggle('active', tab.dataset.appManagerView === appManagerState.view));
  const intentTitles = { export: '导出 APK', uninstall: '卸载应用', clear: '清理数据', freeze: '冻结应用', unfreeze: '解冻应用' };
  $('appManagerTitle').textContent = appManagerState.view === 'storage' ? '存储清理' : (intentTitles[appManagerState.intent] || '应用管理');
  $('appManagerSummary').textContent = appManagerState.view === 'storage'
    ? '按应用、照片、视频、缓存和垃圾文件查看真实占用'
    : (appManagerState.loading ? '正在读取手机应用' : `当前显示 ${filteredApps().length} 个，共 ${appManagerState.apps.length} 个应用`);
  $('refreshAppManager').querySelector('span').textContent = appManagerState.view === 'storage' ? '重新扫描' : '刷新列表';
}

async function loadStorageSummary({ allowActiveTask = false } = {}) {
  const active = taskState.current?.state === 'running';
  if (active && !allowActiveTask) {
    setTaskStatus('warning', `已有任务正在执行：${taskState.current.label}`);
    return;
  }
  const ownsTask = !active;
  if (ownsTask && !beginTask('扫描存储空间', 'storage-summary')) return;
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  const payload = { serial: selectedDevice?.value || '', transport: selectedDevice?.dataset.transport || '' };
  appManagerState.storageLoading = true;
  appManagerState.storageError = '';
  appManagerState.storageResult = '';
  renderStorageManager();
  try {
    const result = await window.gaoji.run('storage-summary', payload);
    if (result.code !== 0 || !result.data?.storage) {
      appManagerState.storage = null;
      appManagerState.storageError = result.stderr || result.stdout || '存储空间读取失败。';
      appendLog(`\n[存储扫描] ${appManagerState.storageError}\n`);
      setTaskStatus('error', '存储空间读取失败');
      if (ownsTask) finishTask('error', '存储空间读取失败', result.code);
      return;
    }
    appManagerState.storage = result.data.storage;
    setTaskStatus('success', '存储空间扫描完成');
    if (ownsTask) finishTask('success', '存储空间扫描完成', result.code);
  } catch (error) {
    appManagerState.storage = null;
    appManagerState.storageError = error.message;
    appendLog(`\n[存储扫描失败] ${error.message}\n`);
    setTaskStatus('error', '存储空间读取失败');
    if (ownsTask) finishTask('error', '存储空间读取失败');
  } finally {
    appManagerState.storageLoading = false;
    renderStorageManager();
  }
}

async function loadStorageFiles(category) {
  const label = STORAGE_FILE_CATEGORIES[category];
  if (!label) return;
  if (!beginTask(`浏览${label}`, 'list-storage-files')) return;
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  appManagerState.storageFileCategory = category;
  appManagerState.storageFiles = [];
  appManagerState.storageFileLoading = true;
  appManagerState.storageFileError = '';
  appManagerState.storageFilePartial = false;
  renderStorageFiles();
  try {
    const result = await window.gaoji.run('list-storage-files', { category, serial: selectedDevice?.value || '', transport: selectedDevice?.dataset.transport || '' });
    if (result.code !== 0 || !Array.isArray(result.data?.files)) {
      appManagerState.storageFileError = result.stderr || result.stdout || `${label}读取失败。`;
      appendLog(`\n[文件浏览] ${appManagerState.storageFileError}\n`);
      finishTask('error', `${label}读取失败`, result.code);
      return;
    }
    appManagerState.storageFiles = result.data.files.sort((a, b) => Number(b.bytes) - Number(a.bytes) || Number(b.modifiedAt) - Number(a.modifiedAt));
    result.data.files.forEach((file) => appManagerState.storageFileRecords.set(file.path, file));
    appManagerState.storageFilePartial = Boolean(result.data.partial);
    finishTask(result.data.partial ? 'warning' : 'success', `${label}读取完成：${appManagerState.storageFiles.length} 个文件`, result.code);
  } catch (error) {
    appManagerState.storageFileError = error.message;
    appendLog(`\n[文件浏览失败] ${error.message}\n`);
    finishTask('error', `${label}读取失败`);
  } finally {
    appManagerState.storageFileLoading = false;
    renderStorageFiles();
  }
}

async function exportSelectedStorageFiles() {
  const files = [...appManagerState.selectedStorageFiles].map((filePath) => appManagerState.storageFileRecords.get(filePath)).filter(Boolean);
  if (!files.length || !beginTask('导出手机文件', 'export-storage-files', files.length)) return;
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  try {
    const result = await window.gaoji.run('export-storage-files', { serial: selectedDevice?.value || '', transport: selectedDevice?.dataset.transport || '', files });
    const succeeded = Array.isArray(result.data?.succeeded) ? result.data.succeeded : [];
    const failed = Array.isArray(result.data?.failed) ? result.data.failed : [];
    const invalid = Array.isArray(result.data?.invalid) ? result.data.invalid : [];
    succeeded.forEach((filePath) => appManagerState.selectedStorageFiles.delete(filePath));
    if (result.code === 0) finishTask('success', `文件导出完成：${succeeded.length} 个`, result.code);
    else finishTask('error', `文件导出完成，但有 ${failed.length} 个失败项${invalid.length ? `、${invalid.length} 个无效路径` : ''}`, result.code);
    appManagerState.storageFileError = result.code === 0 ? '' : (result.stderr || result.stdout || '文件导出存在失败项。');
  } catch (error) {
    appManagerState.storageFileError = error.message;
    finishTask('error', '文件导出失败');
  } finally {
    renderStorageFiles();
  }
}

function previewSelectedStorageFileDelete() {
  const files = [...appManagerState.selectedStorageFiles].map((filePath) => appManagerState.storageFileRecords.get(filePath)).filter(Boolean);
  if (!files.length || !beginTask('文件删除预演', 'storage-delete-preview', files.length)) return;
  const summary = files.slice(0, 4).map((file) => file.path).join('、');
  const suffix = files.length > 4 ? ` 等 ${files.length} 个文件` : '';
  appManagerState.storageFileError = `删除预演：${files.length} 个文件，共 ${formatBytes(files.reduce((sum, file) => sum + Number(file.bytes || 0), 0))}；${summary}${suffix}。未执行任何删除。`;
  finishTask('warning', '已生成文件删除预演，未修改手机文件');
  renderStorageFiles();
}

function openAppManager(view = 'apps', intent = '') {
  const dialog = $('appManagerDialog');
  appManagerState.intent = intent;
  appManagerState.query = '';
  $('appManagerSearch').value = '';
  setAppManagerView(view);
  if (!dialog.open) dialog.showModal();
  if (appManagerState.view === 'storage') loadStorageSummary();
  else {
    loadAppManager();
    $('appManagerSearch').focus();
  }
}

async function runStorageAction(button) {
  const action = button.dataset.storageAction;
  if (action === 'manage-apps') {
    appManagerState.intent = 'clear';
    setAppManagerView('apps');
    await loadAppManager();
    $('appManagerSearch').focus();
    return;
  }
  const config = STORAGE_ACTIONS[action];
  if (!config) return;
  const contextError = validateActionContext(config.actionId);
  if (contextError) {
    lastErrorMessage = contextError;
    setTaskStatus('warning', contextError);
    return;
  }
  if (!appManagerState.storage || appManagerState.storageLoading) await loadStorageSummary();
  const before = appManagerState.storage?.categories?.[config.category];
  if (!before) return;
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  const scannedTarget = `${before.count ?? '未统计'} ${before.unit} · ${formatBytes(before.bytes)} · ${before.paths.join('、')}`;
  const message = `${config.message}\n\n扫描结果：${scannedTarget}`;
  const compactTarget = `${before.count ?? '未统计'} ${before.unit} · ${formatBytes(before.bytes)}`;
  if (!(await askRiskConfirmation({ message, action: config.label, target: compactTarget }))) return;
  if (!beginTask(config.label, config.actionId)) return;
  button.disabled = true;
  $('storageManagerMessage').textContent = `正在执行：${config.label}`;
  const payload = { serial: selectedDevice?.value || '', transport: selectedDevice?.dataset.transport || '' };
  if (DANGEROUS_ACTIONS.has(config.actionId)) payload.riskConfirmed = true;
  appendLog(`\n[存储清理] ${config.label}\n`);
  try {
    const result = await window.gaoji.run(config.actionId, payload);
    if (result.stdout) appendLog(result.stdout.endsWith('\n') ? result.stdout : `${result.stdout}\n`);
    if (result.stderr) appendLog(result.stderr.endsWith('\n') ? result.stderr : `${result.stderr}\n`);
    const failed = Array.isArray(result.data?.failed) ? result.data.failed : [];
    await loadStorageSummary({ allowActiveTask: true });
    const after = appManagerState.storage?.categories?.[config.category];
    const released = Math.max(0, Number(before.bytes) - Number(after?.bytes || 0));
    const processed = Math.max(0, Number(before.count) - Number(after?.count || 0));
    const outcome = `${config.label}完成：已处理 ${processed} ${before.unit}，释放 ${formatBytes(released)}${failed.length ? `；失败 ${failed.length} 项：${failed.slice(0, 2).join('、')}` : '；无失败项'}`;
    appManagerState.storageResult = outcome;
    if (result.code !== 0) {
      appManagerState.storageError = outcome;
      lastErrorMessage = result.stderr || result.stdout || `${config.label}失败。`;
      finishTask('error', outcome, result.code);
    } else {
      finishTask('success', outcome, result.code);
    }
    renderStorageManager();
  } catch (error) {
    appManagerState.storageError = error.message;
    lastErrorMessage = error.message;
    appendLog(`[失败] ${error.message}\n`);
    finishTask('error', `${config.label}执行失败`);
    renderStorageManager();
  } finally {
    button.disabled = false;
  }
}

async function runAppManagerAction(button) {
  const app = appManagerState.apps.find((item) => item.packageName === appManagerState.selectedPackage);
  const action = button.dataset.appAction;
  const actionId = APP_MANAGER_ACTIONS[action];
  if (!app || !actionId) return;
  const contextError = validateActionContext(actionId);
  if (contextError) {
    lastErrorMessage = contextError;
    setTaskStatus('warning', contextError);
    return;
  }
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  const scope = currentAppScope();
  const scopeLabel = APP_SCOPE_LABELS[scope];
  const payload = { packageName: app.packageName, appLabel: app.label || '', scope, serial: selectedDevice?.value || '', transport: selectedDevice?.dataset.transport || '' };
  const label = button.textContent.trim();
  const confirmText = action === 'clear'
    ? `按【${scopeLabel}】清理“${app.label}”的全部数据后不可恢复，确认继续？`
    : action === 'uninstall'
      ? `按【${scopeLabel}】卸载“${app.label}”，确认继续？`
      : '';
  if (confirmText && !(await askRiskConfirmation({ message: confirmText, action: label, target: app.packageName }))) return;
  if (DANGEROUS_ACTIONS.has(actionId)) payload.riskConfirmed = true;
  if (!beginTask(label, actionId)) return;
  button.disabled = true;
  appManagerState.error = '';
  $('appManagerMessage').textContent = `正在执行：${label}`;
  appendLog(`\n[应用管理] ${label} ${app.packageName}\n`);
  try {
    const before = filteredApps();
    const index = before.findIndex((item) => item.packageName === app.packageName);
    const nextPackage = before[index + 1]?.packageName || before[index - 1]?.packageName || '';
    const result = await window.gaoji.run(actionId, payload);
    if (result.stdout) appendLog(result.stdout.endsWith('\n') ? result.stdout : `${result.stdout}\n`);
    if (result.stderr) appendLog(result.stderr.endsWith('\n') ? result.stderr : `${result.stderr}\n`);
    if (result.code !== 0) {
      appManagerState.error = result.stderr || result.stdout || `${label}失败。`;
      lastErrorMessage = appManagerState.error;
      finishTask('error', `${label}未完成`, result.code);
      renderAppManager();
      return;
    }
    finishTask('success', `${label}已完成`, result.code);
    if (['freeze', 'unfreeze', 'uninstall'].includes(action)) {
      await loadAppManager(action === 'uninstall' ? nextPackage : app.packageName, { allowActiveTask: true });
    } else {
      renderAppManager();
      $('appManagerMessage').textContent = result.stdout || `${label}已完成。`;
    }
  } catch (error) {
    appManagerState.error = error.message;
    lastErrorMessage = error.message;
    appendLog(`[失败] ${error.message}\n`);
    finishTask('error', `${label}执行失败`);
    renderAppManager();
  } finally {
    button.disabled = false;
  }
}

async function runAppBatchAction(button) {
  const action = button.dataset.appBatchAction;
  const config = APP_BATCH_ACTIONS[action];
  const apps = eligibleBatchApps(action);
  if (!config || !apps.length) {
    setTaskStatus('warning', '当前选择中没有可执行此操作的应用');
    return;
  }
  const contextError = validateActionContext(config.actionId);
  if (contextError) {
    lastErrorMessage = contextError;
    setTaskStatus('warning', contextError);
    return;
  }
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  const packageNames = apps.map((app) => app.packageName);
  const appLabels = Object.fromEntries(apps.map((item) => [item.packageName, item.label || '']));
  const scope = currentAppScope();
  const scopeLabel = APP_SCOPE_LABELS[scope];
  const payload = { packageNames, appLabels, scope, serial: selectedDevice?.value || '', transport: selectedDevice?.dataset.transport || '' };
  const names = apps.slice(0, 5).map((app) => app.label).join('、');
  const target = `${apps.length} 个应用：${names}${apps.length > 5 ? ` 等 ${apps.length} 个` : ''}`;
  if (config.dangerous) {
    const verb = action === 'uninstall' ? '卸载' : '冻结';
    const message = `按【${scopeLabel}】${verb}选中的 ${apps.length} 个应用，操作设备为 ${selectedDevice?.value || '当前设备'}，确认继续？`;
    if (!(await askRiskConfirmation({ message, action: config.label, target }))) return;
  }
  if (DANGEROUS_ACTIONS.has(config.actionId)) payload.riskConfirmed = true;
  if (!beginTask(config.label, config.actionId, apps.length)) return;
  button.disabled = true;
  appManagerState.error = '';
  $('appManagerMessage').textContent = `正在执行：${config.label}（${apps.length} 个应用）`;
  appendLog(`\n[应用批量管理] ${config.label} ${packageNames.join(', ')}\n`);
  try {
    const result = await window.gaoji.run(config.actionId, payload);
    if (result.stdout) appendLog(result.stdout.endsWith('\n') ? result.stdout : `${result.stdout}\n`);
    if (result.stderr) appendLog(result.stderr.endsWith('\n') ? result.stderr : `${result.stderr}\n`);
    const succeeded = Array.isArray(result.data?.succeeded) ? result.data.succeeded : [];
    succeeded.forEach((packageName) => appManagerState.selectedPackages.delete(packageName));
    if (action !== 'export') await loadAppManager(appManagerState.selectedPackage, { allowActiveTask: true });
    if (result.code !== 0) {
      appManagerState.error = result.stderr || result.stdout || `${config.label}存在失败项。`;
      lastErrorMessage = appManagerState.error;
      finishTask('error', `${config.label}完成，但有失败项`, result.code);
    } else {
      finishTask('success', `${config.label}完成：${succeeded.length} 个`, result.code);
    }
    renderAppManager();
    $('appManagerMessage').textContent = result.code === 0 ? (result.stdout || `${config.label}已完成。`) : appManagerState.error;
  } catch (error) {
    appManagerState.error = error.message;
    lastErrorMessage = error.message;
    appendLog(`[失败] ${error.message}\n`);
    finishTask('error', `${config.label}执行失败`);
    renderAppManager();
  } finally {
    button.disabled = false;
  }
}

// V2.0 W5：画质档由无线工作台面板统一下发，一键/重连不弹表单也能生效。
// 默认 '5g' 会让后端保持旧版字面量参数（8M/1280/30），零回归。
const WIRELESS_QUALITY_ACTIONS = new Set(['wireless-onekey', 'wireless-mirror', 'wireless-adb', 'wireless-reconnect']);

async function runAction(button) {
  const action = button.dataset.action;
  if (taskState.current?.state === 'running') {
    setTaskStatus('warning', `已有任务正在执行：${taskState.current.label}`);
    return;
  }

  const formPayload = await collectActionPayload(action);
  if (formPayload === null) return;
  // resolveActionPayload 返回 false 表示参数不可用（例如槽位解析被拦下），
  // 此时已完成日志提示，直接中止本次执行而不是带着旧值往下走。
  if (formPayload === false) return;
  const payload = { ...formPayload };
  // V2.0 W5：画质档来自面板下拉，不塞进 ACTION_FORMS，避免改动 wireless-mirror 表单锚点。
  if (WIRELESS_QUALITY_ACTIONS.has(action)) {
    const qualitySelect = $('wirelessQuality');
    if (qualitySelect) payload.quality = qualitySelect.value;
  }
  if (button.dataset.part) payload.part = button.dataset.part;
  // 按钮上的 data-partition 只是给参数弹窗一个默认值（见 ACTION_FORMS 的字段初值）。
  // 弹窗关闭后用户可能改过分区与槽位，因此这里只在弹窗没产出 partition 时才回填，
  // 否则会把已经拼好槽位后缀的 boot_a 覆盖回 boot。
  if (button.dataset.partition && !payload.partition) payload.partition = button.dataset.partition;
  if (button.dataset.dir) payload.dir = button.dataset.dir;
  if (button.dataset.allowErase) payload.allowErase = button.dataset.allowErase === 'true';
  if (button.dataset.url) payload.url = button.dataset.url;
  if (button.dataset.name) payload.name = button.dataset.name;
  if (action.startsWith('firmware-')) payload.xmlMode = firmwareXmlMode;
  const selectedDevice = $('deviceSelect').selectedOptions[0];
  if (selectedDevice?.value) {
    payload.serial = selectedDevice.value;
    payload.transport = selectedDevice.dataset.transport || '';
  }

  const label = button.textContent.trim().replace(/\s+/g, ' ');
  const contextError = validateActionContext(action);
  if (contextError) {
    lastErrorMessage = contextError;
    appendLog(`[阻止] ${label}：${contextError}\n`);
    setTaskStatus('warning', contextError);
    return;
  }
  // 确认弹窗必须显示**最终**写入目标，而不是用户选的类型。
  // 对 A/B 机型来说 payload.partition 已经是 boot_a / boot_b，
  // 用户在这一步能看出槽位是否选对——这是刷机前最后一道防线。
  const confirmText = button.dataset.confirm || ACTION_CONFIRMS[action] || (DANGEROUS_ACTIONS.has(action) ? `${label}可能修改设备或应用状态，确认继续？` : '');
  const confirmTarget = payload.partition || payload.packageName || payload.dir || label;
  if (confirmText && !(await askRiskConfirmation({ message: confirmText, action: label, target: confirmTarget }))) return;
  if (DANGEROUS_ACTIONS.has(action)) payload.riskConfirmed = true;
  if (!beginTask(label, action)) return;
  const showsInstallProgress = INSTALL_ACTIONS.has(action);
  appendLog(`\n[执行] ${label}\n`);
  button.disabled = true;
  if (showsInstallProgress) showInstallProgress(label);

  try {
    const result = await window.gaoji.run(action, payload);
    // V2.0 任务取消：后端确认「已中止」后，不能被下面的成功/失败分支
    // 覆盖成普通完成。统一给「已中止」状态，并明确提示可能只做了一半。
    if (cancelRequestedByUser || result.cancelled) {
      lastErrorMessage = result.stderr || `${label}已被用户中止`;
      appendLog(`[已中止] ${label}：可能只完成了一部分。\n`);
      if (result.stderr) appendLog(result.stderr.endsWith('\n') ? result.stderr : `${result.stderr}\n`);
      finishTask('warning', `${label}已中止（可能未完成全部步骤）`, 9009);
      if (showsInstallProgress && !installProgressView.finalized) finishInstallProgress(false, '任务已由用户中止');
      cancelRequestedByUser = false;
      await refreshStatus();
      return;
    }
    if (result.navigate) switchPage(result.navigate);
    if (result.firmwarePath && $('firmwareSelection')) {
      const selection = $('firmwareSelection');
      if ('value' in selection) selection.value = result.firmwarePath;
      else selection.textContent = result.firmwarePath;
    }
    if (result.preview && $('firmwarePreview')) $('firmwarePreview').textContent = result.preview;
    if (result.stdout) appendLog(result.stdout.endsWith('\n') ? result.stdout : `${result.stdout}\n`);
    if (result.stderr) appendLog(result.stderr.endsWith('\n') ? result.stderr : `${result.stderr}\n`);
    appendLog(`[完成] 退出码：${result.code}\n`);
    if (result.code === 0) {
      finishTask('success', `${label}已完成`, result.code);
      if (showsInstallProgress && !installProgressView.finalized) finishInstallProgress(true);
      // V2.0 W1：任何返回档案列表的无线动作都顺手刷新档案卡片。
      if (Array.isArray(result.data?.profiles)) renderWirelessProfiles(result.data.profiles);
    } else {
      lastErrorMessage = result.stderr || result.stdout || `${label}未完成`;
      finishTask(result.code === 409 ? 'warning' : 'error', `${label}未完成，请查看日志`, result.code);
      if (showsInstallProgress && !installProgressView.finalized) finishInstallProgress(false, result.stderr || result.stdout);
    }
    await refreshStatus();
  } catch (error) {
    lastErrorMessage = error.message;
    appendLog(`[失败] ${error.message}\n`);
    finishTask('error', `${label}执行失败`);
    if (showsInstallProgress && !installProgressView.finalized) finishInstallProgress(false, error.message);
  } finally {
    button.disabled = false;
    updateRebootAvailability();
  }
}

/**
 * V2.0 W1：把本地无线档案渲染成卡片。
 * ★ 全部用 DOM API + textContent，绝不拼 innerHTML —— 设备序列号可能带特殊字符，
 *   拼接 HTML 会变成 XSS 入口。删除按钮只把序列号放进 dataset，不进 HTML 文本。
 */
function renderWirelessProfiles(profiles) {
  const box = $('wirelessProfileList');
  if (!box) return;
  box.replaceChildren();
  const items = Array.isArray(profiles) ? profiles : [];
  if (!items.length) {
    const empty = document.createElement('span');
    empty.className = 'wireless-profile-empty';
    empty.textContent = '本机还没有无线连接档案，成功连一次后会自动记住。';
    box.appendChild(empty);
    return;
  }
  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'wireless-profile-row';
    const text = document.createElement('span');
    text.textContent = `${item.serial} · ${item.summary || `${item.host}:${item.port}`}`;
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'wireless-profile-forget';
    del.dataset.wirelessForget = item.serial;
    del.textContent = '删除';
    row.append(text, del);
    box.appendChild(row);
  }
}

/** 启动时静默拉一次档案；窗口未就绪或 IPC 未通时静默失败，不打扰用户。 */
async function loadWirelessProfiles() {
  try {
    const result = await window.gaoji.run('wireless-profiles', {});
    renderWirelessProfiles(result?.data?.profiles);
  } catch (_) { /* 启动早期 IPC 未就绪，忽略 */ }
}

/** W1：删除一条档案后立刻重列。 */
async function forgetWirelessProfile(serial) {
  if (!serial) return;
  try {
    const result = await window.gaoji.run('wireless-profile-forget', { profileSerial: serial });
    appendLog(`${result.stdout || result.stderr || ''}\n`);
    await loadWirelessProfiles();
  } catch (error) {
    appendLog(`[失败] 删除无线档案：${error.message}\n`);
  }
}

/* V2.0 beta 安装包库 —— renderer.js 插入片段。
 * 全部用 DOM API + textContent，绝不拼 innerHTML（XSS 红线，与无线档案一致）。
 * 按钮用纯 id 绑定，不使用 data-action，避免被 audit-actions.js 判未登记。
 */
const apkLibraryState = { entries: [], dirs: [], selected: new Set() };

function selectedApkLibraryFiles() {
  return [...apkLibraryState.selected];
}

function renderApkLibrary() {
  const list = $('apkLibraryList');
  const msg = $('apkLibraryMessage');
  const installBtn = $('installApkLibrary');
  if (!list) return;
  list.replaceChildren();

  const entries = apkLibraryState.entries;
  if (!entries.length) {
    const empty = document.createElement('div');
    empty.className = 'apk-library-empty';
    empty.textContent = '没有找到安装包，或尚未扫描。';
    list.appendChild(empty);
    installBtn.disabled = true;
    return;
  }

  let upgradable = 0;
  let same = 0;
  let downgrade = 0;
  let notInstalled = 0;
  let unknown = 0;
  for (const entry of entries) {
    if (entry.status === 'upgradable') upgradable += 1;
    else if (entry.status === 'same') same += 1;
    else if (entry.status === 'downgrade') downgrade += 1;
    else if (entry.status === 'not-installed') notInstalled += 1;
    else unknown += 1;
  }
  msg.textContent = `共 ${entries.length} 个 · 可升级 ${upgradable} / 同版本 ${same} / 会降级 ${downgrade} / 未安装 ${notInstalled} / 版本未知 ${unknown}`;

  for (const entry of entries) {
    const row = document.createElement('div');
    row.className = 'apk-library-row';
    row.dataset.apkStatus = entry.status || 'unknown';

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.dataset.apkSelect = entry.file;
    check.checked = apkLibraryState.selected.has(entry.file);

    const body = document.createElement('div');
    body.className = 'apk-library-row-body';
    const name = document.createElement('strong');
    name.textContent = entry.name;
    const detail = document.createElement('small');
    const ver = entry.versionName || (entry.versionCode ? `code ${entry.versionCode}` : '版本未知');
    const size = `${(entry.size / 1024 / 1024).toFixed(1)} MB`;
    detail.textContent = `${entry.packageName || '包名未知'} · ${ver} · ${size}`;
    body.append(name, detail);

    const badge = document.createElement('span');
    badge.className = 'apk-library-badge';
    badge.textContent = entry.label || '版本未知';

    row.append(check, body, badge);
    list.appendChild(row);
  }
  installBtn.disabled = apkLibraryState.selected.size === 0;
}

async function scanApkLibrary() {
  const btn = $('scanApkLibrary');
  if (!btn) return;
  btn.disabled = true;
  $('apkLibraryMessage').textContent = '正在扫描本地安装包...';
  try {
    const payload = { recursive: $('apkLibraryRecursive')?.checked === true };
    if (apkLibraryState.dirs.length) payload.dirs = apkLibraryState.dirs;
    const result = await window.gaoji.run('apk-library-scan', payload);
    apkLibraryState.entries = Array.isArray(result?.data?.entries) ? result.data.entries : [];
    apkLibraryState.selected.clear();
    if (result?.data?.dirs?.length) {
      apkLibraryState.dirs = result.data.dirs;
      $('apkLibraryDirs').textContent = `扫描目录：${result.data.dirs.join('、')}`;
    }
    if (result?.stdout) appendLog(`${result.stdout}\n`);
    if (result?.stderr) appendLog(`${result.stderr}\n`);
    renderApkLibrary();
  } catch (error) {
    appendLog(`[失败] 扫描安装包库：${error.message}\n`);
    $('apkLibraryMessage').textContent = '扫描失败，请查看运行日志。';
  } finally {
    btn.disabled = false;
  }
}

async function addApkLibraryDir() {
  try {
    const result = await window.gaoji.run('apk-library-add-dir', {});
    const dir = result?.data?.dir || '';
    if (!dir) return;
    if (!apkLibraryState.dirs.includes(dir)) apkLibraryState.dirs.push(dir);
    $('apkLibraryDirs').textContent = `扫描目录：${apkLibraryState.dirs.join('、')}`;
    appendLog(`${result.stdout || ''}\n`);
  } catch (error) {
    appendLog(`[失败] 添加目录：${error.message}\n`);
  }
}

async function installSelectedApkLibrary() {
  const files = selectedApkLibraryFiles();
  if (!files.length) return;
  const downgrades = apkLibraryState.entries.filter(
    (entry) => files.includes(entry.file) && entry.status === 'downgrade'
  );
  if (downgrades.length && !await askRiskConfirmation({
    message: `其中 ${downgrades.length} 个安装包比手机上的版本更旧，降级安装需要 adb install -d 且签名一致，可能失败或造成数据不兼容。确认继续？`,
    action: '安装包库安装',
    target: `${files.length} 个安装包`
  })) return;
  const btn = $('installApkLibrary');
  btn.disabled = true;
  // V2.0.5：安装包库此前完全绕过 runAction，全程没有任何进度提示，
  // 用户点完「安装选中」只能干等。现在和批量安装共用同一个进度弹窗。
  showInstallProgress('安装包库安装');
  try {
    // V2.0.8 多设备修复：安装包库绕过 runAction，需手动补上选中设备 serial，
    // 否则主进程 adbFor(payload,...) 拿不到目标设备，两台时仍报 more than one。
    const selectedDevice = $('deviceSelect')?.selectedOptions?.[0];
    const result = await window.gaoji.run('apk-library-install', {
      files, riskConfirmed: true,
      serial: selectedDevice?.value || '',
      transport: selectedDevice?.dataset?.transport || ''
    });
    if (result?.stdout) appendLog(`${result.stdout}\n`);
    if (result?.stderr) appendLog(`${result.stderr}\n`);
    appendLog(`[完成] 安装包库安装，退出码：${result?.code}\n`);
    if (!installProgressView.finalized) {
      if (result?.code === 0) finishInstallProgress(true);
      else finishInstallProgress(false, result?.stderr || result?.stdout || '安装未完成，请查看运行日志。');
    }
    await scanApkLibrary();
  } catch (error) {
    appendLog(`[失败] 安装包库安装：${error.message}\n`);
    if (!installProgressView.finalized) finishInstallProgress(false, error.message);
  } finally {
    btn.disabled = false;
  }
}

function openApkLibrary() {
  const dialog = $('apkLibraryDialog');
  if (!dialog.open) dialog.showModal();
  if (!apkLibraryState.entries.length) scanApkLibrary();
}

/** 进度条：不确定态（来回滑动）与确定态（按 已装/总数 走）的切换。 */
function setInstallProgressRatio(ratio, forceReset) {
  const track = $('installProgressTrack');
  const bar = track ? track.querySelector('span') : null;
  if (!track || !bar) return;
  const wanted = Math.max(0, Math.min(100, (Number(ratio) || 0) * 100));
  // V2.0.11 只增不减闸门：主进程的 start/item 事件在数据准备好之前会迟到好几秒
  // （读包名 + 拍 11 个分身快照），它们里面写的 0% 不能把已经爬到二十几%的进度弹回去。
  // 只有 showInstallProgress()（新任务真正开始）传 forceReset=true 才允许重置到 0。
  const api = window.INSTALL_PROGRESS;
  const exact = api && typeof api.applyProgressGate === 'function'
    ? api.applyProgressGate(installPercentValue, wanted, forceReset === true)
    : (forceReset === true ? wanted : Math.max(installPercentValue, wanted));
  // V2.0.10：内部值保留两位小数，显示取整 —— 慢速蠕升不会被取整吃掉。
  installPercentValue = exact;
  const percent = Math.round(exact);
  track.dataset.mode = 'determinate';
  // 宽度用小数，视觉上更平滑；数字用整数，避免用户看到 72.04% 这种奇怪读数。
  bar.style.width = `${exact.toFixed(2)}%`;
  // V2.0.9：数字百分比同步显示，用户一眼看到装到几成。
  const label = $('installProgressPercent');
  if (label) label.textContent = `${percent}%`;
  // 无障碍：确定态进度条要给出 0~100 的值，读屏才知道装到哪了。
  track.setAttribute('aria-valuemin', '0');
  track.setAttribute('aria-valuemax', '100');
  track.setAttribute('aria-valuenow', String(percent));
  // 进度条本身也播报百分比，读屏用户不用去看旁边的数字。
  track.setAttribute('aria-valuetext', `${percent}%`);
}

/** 当前进度值（含小数，补间以它为起点；不用 aria-valuenow，那是取整后的）。 */
function currentInstallPercent() {
  if (Number.isFinite(installPercentValue)) return installPercentValue;
  const track = $('installProgressTrack');
  const value = Number(track && track.getAttribute('aria-valuenow'));
  return Number.isFinite(value) ? value : 0;
}

/**
 * V2.0.9 停止百分比补间。
 * 阶段事件之间的空档由补间撑着，结束时必须停掉，否则定时器会一直跑。
 */
function stopInstallPercentTicker() {
  if (installPercentTicker) {
    window.clearInterval(installPercentTicker);
    installPercentTicker = null;
  }
}

/**
 * V2.0.10 启动百分比补间：一路向上爬，**任何时刻都不静止**。
 *
 * 为什么需要：adb install 不输出进度，主进程只能在「准备 / 传输 / 安装 / 分身同步」
 * 这几个真实节点打锚点。两个锚点之间可能长达十几秒（甚至一分钟以上），
 * 如果数字不动，用户会以为卡死。
 *
 * V2.0.9 的教训（用户实测反馈「卡在 72% 不动」）：补间爬到阶段上限就 hard stop。
 * transfer 上限 72%，于是大包传输期间数字冻结在 72%。V2.0.10 改为：
 *   - 到阶段上限后继续以约 1% / 4 秒蠕升（纯函数负责）；
 *   - transfer 阶段蠕升天花板直接给 99，最长的一段永远不会先停；
 *   - 界面侧保留小数（installPercentValue），慢速蠕升不会被整数取整吃掉。
 */
function startInstallPercentTicker(stage) {
  stopInstallPercentTicker();
  installPercentStage = stage;
  const api = window.INSTALL_PROGRESS;
  if (!api || typeof api.stepTowardStageCap !== 'function') return;
  installPercentTicker = window.setInterval(() => {
    const dialog = $('installProgressDialog');
    if (!dialog || !dialog.open || dialog.dataset.state !== 'installing') {
      stopInstallPercentTicker();
      return;
    }
    const next = api.stepTowardStageCap(currentInstallPercent(), installPercentStage, 120);
    setInstallProgressRatio(next / 100);
  }, 120);
}

/**
 * V2.0.5 安装进度事件。
 *
 * 此前批量安装只往底部日志写「第几个/共几个」，而应用管理页看不到日志面板，
 * 用户点完「批量安装」后弹窗一直停在按钮文案上，既不知道正在装哪个包，
 * 也不知道最后成了几个。这里把主进程的结构化事件渲染成：
 *   标题「正在安装 3/12」+ 正文当前文件名 + 进度条 + 结束时成败汇总。
 */
function handleInstallProgress(event) {
  const dialog = $('installProgressDialog');
  if (!dialog || !event) return;
  const total = Number(event.total) || 0;
  const index = Number(event.index) || 0;
  if (event.phase === 'start') {
    installProgressView = { total, index: 0, title: event.title || '安装', finalized: false };
    dialog.dataset.state = 'installing';
    $('installProgressTitle').textContent = total > 1 ? `正在安装 0/${total}` : '正在安装';
    $('installProgressMessage').textContent = `${event.title || '安装'}：正在准备...`;
    $('installProgressIcon').innerHTML = '<i class="ph ph-download-simple" aria-hidden="true"></i>';
    $('closeInstallProgress').hidden = true;
    $('installProgressTrack').hidden = false;
    // V2.0.11：迟到的 start 事件不再重置进度 —— showInstallProgress 已经从 0 起爬了，
    // 这里再写 0 会把已经爬起来的进度弹回去（用户看到「到二十几% 又归零」）。
    // 闸门默认只增不减，目标 0 会被自动挡住，所以这里连 set 都不需要调用。
    if (!dialog.open) dialog.showModal();
    return;
  }
  if (total) installProgressView.total = total;
  if (index) installProgressView.index = index;
  if (event.phase === 'item') {
    $('installProgressTitle').textContent = total > 1 ? `正在安装 ${index}/${total}` : '正在安装';
    $('installProgressMessage').textContent = event.name || '正在校验安装包...';
    // 新一个包开始：进度归零重新爬（多包时每个包都要能看到自己的进度）。
    setInstallProgressRatio(total ? (index - 1) / total : 0);
    startInstallPercentTicker('prepare');
    return;
  }
  // V2.0.9：主进程上报的真实安装阶段，切换补间区间并把百分比推到该阶段起点。
  if (event.phase === 'stage') {
    const api = window.INSTALL_PROGRESS;
    if (!api) return;
    const stage = event.stage || 'prepare';
    const label = api.stageLabel(stage);
    if (label) $('installProgressMessage').textContent = event.name ? `${event.name}　${label}` : label;
    if (stage === 'clone') {
      // 分身同步只发生在"主空间已装好"之后，进度语义是确定的百分比区间。
      setInstallProgressRatio(api.stagePercent(stage, 0) / 100);
    }
    startInstallPercentTicker(stage);
    return;
  }
  if (event.phase === 'item-done') {
    stopInstallPercentTicker();
    setInstallProgressRatio(total ? index / total : 1);
    return;
  }
  if (event.phase === 'done') {
    installProgressView.finalized = true;
    stopInstallPercentTicker();
    setInstallProgressRatio(1);
    const label = event.title || installProgressView.title || '安装';
    const failures = Array.isArray(event.failures) ? event.failures.filter(Boolean) : [];
    const failed = Number(event.failed) || failures.length;
    const success = Number(event.success) || 0;
    if (failed === 0) {
      finishInstallProgress(
        true,
        total > 1 ? `${label}完成：共 ${total} 个，全部安装成功。` : '',
        total > 1 ? `${label}完成` : ''
      );
    } else {
      const list = failures.length ? `：${failures.join('、')}` : '';
      finishInstallProgress(
        false,
        `成功 ${success} 个，失败 ${failed} 个${list}。详情见运行日志。`,
        total > 1 ? '安装完成（有失败）' : ''
      );
    }
  }
}

function showInstallProgress(label) {
  window.clearTimeout(installProgressTimer);
  installProgressTimer = null;
  installProgressView = { total: 0, index: 0, title: label, finalized: false };
  const dialog = $('installProgressDialog');
  dialog.dataset.state = 'installing';
  $('installProgressTitle').textContent = '正在安装';
  $('installProgressMessage').textContent = `${label}，请保持设备连接...`;
  $('installProgressIcon').innerHTML = '<i class="ph ph-download-simple" aria-hidden="true"></i>';
  $('installProgressTrack').hidden = false;
  // V2.0.9：不再用不确定态的来回滑动条 —— 直接把确定态进度条摆出来从 0% 开始爬，
  // 用户一打开弹窗就知道「在按百分比推进」，而不是一个永远在转的假动画。
  // V2.0.11：这是唯一允许把进度强制归零的地方（新任务真正开始）。
  // 迟到的 start/item 事件走 setInstallProgressRatio(...) 不带 forceReset，会被闸门挡住，
  // 不会再把已经爬起来的进度弹回 0。
  installPercentValue = 0;
  setInstallProgressRatio(0, true);
  startInstallPercentTicker('prepare');
  $('closeInstallProgress').hidden = true;
  if (!dialog.open) dialog.showModal();
}

function finishInstallProgress(success, detail = '', title = '') {
  stopInstallPercentTicker();
  const dialog = $('installProgressDialog');
  dialog.dataset.state = success ? 'success' : 'error';
  $('installProgressIcon').innerHTML = `<i class="ph ${success ? 'ph-check' : 'ph-warning'}" aria-hidden="true"></i>`;
  $('installProgressTitle').textContent = title || (success ? '成功安装' : '安装失败');
  $('installProgressMessage').textContent = success
    ? (detail || '应用已成功安装，3 秒后自动关闭。')
    : (detail || '安装未完成，请查看运行日志。');
  // 失败时保留进度条与百分比，用户能看到「停在几成失败的」，比直接隐藏更有信息量。
  $('installProgressTrack').hidden = success;
  $('closeInstallProgress').hidden = success;
  if (success) {
    installProgressTimer = window.setTimeout(() => {
      if (dialog.open) dialog.close();
      installProgressTimer = null;
    }, 3000);
  }
}

function collectActionPayload(action) {
  const config = ACTION_FORMS[action];
  if (!config) return Promise.resolve({});
  const dialog = $('actionDialog');
  const form = $('actionDialogForm');
  const fields = $('actionDialogFields');
  $('actionDialogTitle').textContent = config.title;
  $('actionDialogDescription').textContent = config.description;
  fields.replaceChildren();

  for (const field of config.fields) {
    let resolved = field;

    // 槽位：按设备实际状态决定默认值与是否显示
    //   - 能读到 current-slot -> A/B 机型，默认选中当前槽，并标出是哪个
    //   - 读不到 -> 单槽机型（或不在 Fastboot），整个字段不显示，
    //     由程序用不带后缀的分区名，用户不必自己判断机型
    if (field.name === 'slot') {
      if (field.hideWhenNoSlot && !latestDeviceSlot) continue;
      resolved = {
        ...field,
        value: latestDeviceSlot || field.value,
        hint: latestDeviceSlot
          ? `当前活动槽位是 ${latestDeviceSlot.toUpperCase()}（已默认选中）`
          : field.hint
      };
    }

    // 分区（常用路径）：按**设备实际存在的分区**决定默认值与可选项。
    //
    // 不能按 Android 版本推断：实测摩托罗拉 XT2241-1 是 Android 14，
    // 却没有 init_boot 分区（fastboot 查 partition-size:init_boot_a 返回空），
    // ramdisk 在 boot 里。若按版本默认选 init_boot，会去写一个不存在的分区，
    // 结果是 `Invalid partition name` 刷写失败。
    if (field.dynamicDefault === 'partition') {
      const resolver = window.SLOT_RESOLVER;
      const known = Array.isArray(latestDevicePartitions) ? latestDevicePartitions : [];

      if (known.length && resolver) {
        // 只列出设备上确实存在的候选分区，不存在的不给用户选
        const candidates = resolver.RAMDISK_PARTITION_CANDIDATES.filter(
          (name) => resolver.deviceHasPartition(known, name)
        );
        const picked = resolver.pickRamdiskPartition(known);
        if (candidates.length) {
          resolved = {
            ...field,
            options: candidates.map((name) => [name, name]),
            value: picked.partition || candidates[0],
            hint: `已检测设备分区，默认选 ${picked.partition || candidates[0]}（这些是设备上确实存在的分区）`
          };
        } else {
          // 探测到了分区列表，但三者都没有：设备布局特殊，交给用户自选
          resolved = {
            ...field,
            value: field.value || 'boot',
            hint: '设备上未找到 init_boot / boot / vendor_boot，请用「刷入其他分区」手动指定'
          };
        }
      } else {
        // 没有探测结果（多半是没进 Fastboot）：不猜，提示用户先探测
        resolved = {
          ...field,
          value: field.value || 'boot',
          hint: '尚未检测设备分区。建议先在「引导刷入」页点“检测分区与槽位”，或直接进 Fastboot',
          warn: true
        };
      }
    }

    // 条件显示：某些字段只在另一个字段取特定值时才出现
    if (Array.isArray(field.showWhen)) {
      const [otherName, ...allowed] = field.showWhen;
      resolved = { ...resolved, _showWhen: { otherName, allowed } };
    }

    const label = document.createElement('label');
    label.className = 'action-field';
    const caption = document.createElement('span');
    caption.textContent = resolved.label;
    let control;

    if (resolved.type === 'segmented') {
      // 按钮组：选项少时比下拉直观（点一下即可，不用展开列表）
      control = document.createElement('div');
      control.className = 'segmented-control action-segmented';
      const radios = [];
      for (const [value, text] of resolved.options) {
        const option = document.createElement('label');
        option.className = 'segment';
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = resolved.name;
        radio.value = value;
        radio.checked = value === resolved.value;
        const caption2 = document.createElement('span');
        caption2.textContent = text;
        option.append(radio, caption2);
        radios.push({ option, radio });
        control.appendChild(option);
      }
      // 选中态必须按整组同步，而不是各自在 change 里更新自己：
      // 浏览器只在**被点中的那个** radio 上触发 change，
      // 旧写法导致取消选中的那个不会移除 active，两个按钮同时高亮。
      const sync = () => {
        for (const { option, radio } of radios) option.classList.toggle('active', radio.checked);
      };
      for (const { radio } of radios) radio.addEventListener('change', sync);
      sync();
    } else if (resolved.type === 'select') {
      control = document.createElement('select');
      for (const [value, text] of resolved.options) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        option.selected = value === resolved.value;
        control.appendChild(option);
      }
      control.name = resolved.name;
    } else {
      control = document.createElement('input');
      control.type = 'text';
      control.value = resolved.value || '';
      if (resolved.pattern) control.pattern = resolved.pattern;
      control.required = resolved.required !== false;
      control.name = resolved.name;
    }

    label.append(caption, control);
    if (resolved.hint) {
      const hint = document.createElement('small');
      hint.textContent = resolved.hint;
      label.appendChild(hint);
    }
    label.dataset.field = resolved.name;
    if (resolved._showWhen) {
      label.dataset.showWhenField = resolved._showWhen.otherName;
      label.dataset.showWhenValues = resolved._showWhen.allowed.join(',');
    }
    fields.appendChild(label);
  }

  // 条件显示联动：例如"其他（手动输入分区名）"才显示分区名输入框。
  // 放在字段都渲染完之后统一绑定，避免依赖字段顺序。
  const syncConditionalFields = () => {
    for (const label of fields.querySelectorAll('label[data-show-when-field]')) {
      const other = fields.querySelector(`[name="${label.dataset.showWhenField}"]`);
      const allowed = String(label.dataset.showWhenValues || '').split(',');
      const visible = other ? allowed.includes(other.value) : false;
      label.hidden = !visible;
      const input = label.querySelector('input');
      if (input) input.required = visible;
    }
  };
  for (const label of fields.querySelectorAll('label[data-show-when-field]')) {
    const other = fields.querySelector(`[name="${label.dataset.showWhenField}"]`);
    if (other) other.addEventListener('change', syncConditionalFields);
  }
  syncConditionalFields();

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form).entries());
      dialog.close();
      finish(resolveActionPayload(action, values));
    };
    dialog.onclose = () => finish(null);
    dialog.showModal();
    fields.querySelector('input, select')?.focus();
  });
}

/**
 * 表单值 → 后端 payload 的收尾处理。
 *
 * flash-image / flash-image-advanced 需要把「分区 + 槽位」拼成设备上的
 * 真实分区名。拼装规则复用 slot_resolver.js——与主进程同一份实现，
 * 避免出现"界面显示 boot_a、实际写入 boot_b"这类两侧不一致。
 */
function resolveActionPayload(action, values) {
  const payload = { ...values };
  if (action !== 'flash-image' && action !== 'flash-image-advanced') return payload;

  const resolver = window.SLOT_RESOLVER;
  // advanced 模式下分区可能是"其他（手动输入）"，取输入框的值
  const base = payload.partition === 'custom'
    ? String(payload.customPartition || '').trim()
    : String(payload.partition || 'boot');
  delete payload.customPartition;

  // resolver 缺失属于加载顺序错误，宁可让它显式失败也不静默拼错分区
  if (!resolver) {
    payload.partition = base;
    appendLog('[槽位] 分区解析模块未加载，已按原始分区名提交，请人工核对。\n');
    return payload;
  }

  const device = {
    isAbDevice: Boolean(latestDeviceSlot),
    currentSlot: latestDeviceSlot
  };
  const target = resolver.resolveFlashTarget({ partition: base, slot: payload.slot, device });
  if (target.blocked) {
    // 用 false 表示"取消本次提交"，由调用方按取消处理
    appendLog(`[槽位] ${target.blocked}\n`);
    return false;
  }
  if (target.notes.length) appendLog(`[槽位] ${target.notes.join(' ')}\n`);
  payload.partition = target.partition;
  payload.slot = '';
  return payload;
}

function renderFirmwareLibrary() {
  const query = $('firmwareSearch').value.trim().toLowerCase();
  const brand = $('firmwareBrand').value;
  const items = (window.FIRMWARE_CATALOG || []).filter((item) => {
    const matchesBrand = brand === 'all' || item.brand === brand;
    const haystack = `${item.brand} ${item.name} ${item.model} ${item.code} ${item.region}`.toLowerCase();
    return matchesBrand && (!query || haystack.includes(query));
  });
  $('firmwareResultCount').textContent = `${items.length} 个型号`;
  const list = $('firmwareList');
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement('article');
    row.className = 'firmware-item';
    row.innerHTML = '<span class="firmware-brand"></span><div><strong></strong><small></small></div><button class="secondary-button" data-action="firmware-open-url"><i class="ph ph-arrow-square-out" aria-hidden="true"></i><span>打开下载页</span></button>';
    row.querySelector('.firmware-brand').textContent = item.brand;
    row.querySelector('strong').textContent = item.name;
    row.querySelector('small').textContent = `${item.model} · ${item.code} · ${item.region}`;
    const button = row.querySelector('button');
    button.dataset.url = item.url;
    button.dataset.name = item.name;
    list.appendChild(row);
  }
  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'firmware-empty';
    empty.textContent = '没有匹配的机型，请尝试型号或设备代号。';
    list.appendChild(empty);
  }
}

function openFirmwareLibrary() {
  renderFirmwareLibrary();
  $('firmwareLibrary').showModal();
  $('firmwareSearch').focus();
}

// 可选的界面风格。每套只是同一组 CSS 变量的不同取值，功能与布局完全一致。
const THEMES = [
  { id: 'graphite', label: '深空石墨', icon: 'ph-moon', legacy: 'dark' },
  { id: 'indigo', label: '午夜靛蓝', icon: 'ph-moon-stars', legacy: 'dark' },
  { id: 'obsidian', label: '曜石霓虹', icon: 'ph-lightning', legacy: 'dark' },
  { id: 'light', label: '清亮浅色', icon: 'ph-sun', legacy: 'light' },
  { id: 'sand', label: '暖云米白', icon: 'ph-coffee', legacy: 'light' },
  { id: 'jade', label: '墨玉青瓷', icon: 'ph-leaf', legacy: 'light' }
];

let currentThemeIndex = 0;

function themeById(id) {
  return THEMES.find((theme) => theme.id === id) || THEMES[0];
}

function applyTheme(themeId) {
  const theme = themeById(themeId);
  currentThemeIndex = THEMES.indexOf(theme);
  // 深空石墨沿用原有的 dark 变量块，其余使用各自的主题名。
  document.documentElement.dataset.theme = theme.id === 'graphite' ? 'dark' : theme.id;

  const button = $('themeToggle');
  if (!button) return;
  button.querySelector('i').className = `ph ${theme.icon}`;
  button.title = `界面风格：${theme.label}（点击切换）`;
  button.setAttribute('aria-label', button.title);
  // 供样式表按明暗调整滚动条等原生控件
  document.documentElement.dataset.themeTone = theme.legacy;
}

function cycleTheme() {
  const next = THEMES[(currentThemeIndex + 1) % THEMES.length];
  localStorage.setItem('theme', next.id);
  applyTheme(next.id);
  setTaskStatus('success', `界面风格已切换为「${next.label}」`);
}

async function copyLogToClipboard() {
  await window.gaoji.copyLog(logBuffer);
  setTaskStatus('success', '日志已复制到剪贴板');
}

async function exportCurrentLog() {
  const result = await window.gaoji.exportLog(logBuffer);
  if (result.code === 0) {
    appendLog(`\n[日志] 已导出：${result.filePath}\n`);
    setTaskStatus('success', '日志导出成功');
  } else if (!result.canceled) {
    lastErrorMessage = result.stderr || '日志导出失败';
    setTaskStatus('error', lastErrorMessage);
  }
}

function initializeTheme() {
  const saved = localStorage.getItem('theme');
  // 兼容旧版本保存的 light / dark，映射到新的主题 id。
  const migrated = saved === 'dark' ? 'graphite' : saved === 'light' ? 'light' : saved;
  if (migrated && THEMES.some((theme) => theme.id === migrated)) {
    applyTheme(migrated);
    return;
  }
  applyTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'graphite' : 'light');
}

document.addEventListener('click', (event) => {
  const nav = event.target.closest('.nav-item');
  if (nav) {
    switchPage(nav.dataset.page);
    return;
  }
  const navigate = event.target.closest('[data-navigate]');
  if (navigate) {
    switchPage(navigate.dataset.navigate);
    return;
  }
  const firmwareMode = event.target.closest('[data-firmware-xml-mode]');
  if (firmwareMode) {
    firmwareXmlMode = firmwareMode.dataset.firmwareXmlMode;
    document.querySelectorAll('[data-firmware-xml-mode]').forEach((tab) => tab.classList.toggle('active', tab === firmwareMode));
    return;
  }
  const libraryButton = event.target.closest('[data-action="firmware-downloads"]');
  if (libraryButton) {
    openFirmwareLibrary();
    return;
  }
  const appManagerButton = event.target.closest('[data-action]');
  const appManagerEntry = appManagerButton ? APP_MANAGER_ENTRIES[appManagerButton.dataset.action] : null;
  if (appManagerEntry) {
    openAppManager(appManagerEntry.view, appManagerEntry.intent);
    return;
  }
  const appManagerView = event.target.closest('[data-app-manager-view]');
  if (appManagerView) {
    setAppManagerView(appManagerView.dataset.appManagerView);
    if (appManagerState.view === 'storage') loadStorageSummary();
    else if (!appManagerState.apps.length) loadAppManager();
    return;
  }
  const storageAction = event.target.closest('[data-storage-action]');
  if (storageAction) {
    runStorageAction(storageAction);
    return;
  }
  const storageFileCategory = event.target.closest('[data-storage-file-category]');
  if (storageFileCategory) {
    loadStorageFiles(storageFileCategory.dataset.storageFileCategory);
    return;
  }
  const storageFileSelect = event.target.closest('[data-storage-file-select]');
  if (storageFileSelect) {
    if (storageFileSelect.checked) appManagerState.selectedStorageFiles.add(storageFileSelect.dataset.storageFileSelect);
    else appManagerState.selectedStorageFiles.delete(storageFileSelect.dataset.storageFileSelect);
    renderStorageFiles();
    return;
  }
  const storageFileAction = event.target.closest('[data-storage-file-action]');
  if (storageFileAction) {
    if (storageFileAction.dataset.storageFileAction === 'export') exportSelectedStorageFiles();
    else if (storageFileAction.dataset.storageFileAction === 'preview-delete') previewSelectedStorageFileDelete();
    return;
  }
  const appAction = event.target.closest('[data-app-action]');
  if (appAction) {
    runAppManagerAction(appAction);
    return;
  }
  const appBatchAction = event.target.closest('[data-app-batch-action]');
  if (appBatchAction) {
    runAppBatchAction(appBatchAction);
    return;
  }
  const appSelect = event.target.closest('[data-app-select]');
  if (appSelect) {
    if (appSelect.checked) appManagerState.selectedPackages.add(appSelect.dataset.appSelect);
    else appManagerState.selectedPackages.delete(appSelect.dataset.appSelect);
    renderAppManager();
    return;
  }
  const appOpen = event.target.closest('[data-app-open]');
  if (appOpen) {
    appManagerState.selectedPackage = appOpen.dataset.appOpen;
    renderAppManager();
    return;
  }
  const appFilter = event.target.closest('[data-app-filter]');
  if (appFilter) {
    appManagerState.filter = appFilter.dataset.appFilter;
    renderAppManager();
    return;
  }
  // V2.0 W1：档案删除按钮不带 data-action，避免被上面的应用管理分支吞掉。
  const forgetButton = event.target.closest('[data-wireless-forget]');
  if (forgetButton) {
    forgetWirelessProfile(forgetButton.dataset.wirelessForget);
    return;
  }
  const button = event.target.closest('[data-action]');
  if (button) runAction(button);
});

$('clearLog').addEventListener('click', () => {
  logBuffer = '';
  renderLog();
  setTaskStatus('success', '日志已清空');
});

$('logSearch').addEventListener('input', renderLog);
$('copyLog').addEventListener('click', copyLogToClipboard);
$('exportLog').addEventListener('click', exportCurrentLog);
$('cancelCurrentTask').addEventListener('click', cancelTask);
$('copyTaskError').addEventListener('click', async () => {
  await window.gaoji.copyLog(lastErrorMessage);
  setTaskStatus('success', '错误信息已复制');
});
$('openTaskCenter').addEventListener('click', () => {
  renderTaskCenter();
  $('taskCenterDialog').showModal();
});
$('closeTaskCenter').addEventListener('click', () => $('taskCenterDialog').close());
$('clearTaskHistory').addEventListener('click', () => {
  taskState.history = [];
  renderTaskCenter();
});
$('closeRiskConfirm').addEventListener('click', () => settleRiskConfirmation(false));
$('cancelRiskConfirm').addEventListener('click', () => settleRiskConfirmation(false));
$('acceptRiskConfirm').addEventListener('click', () => settleRiskConfirmation(true));
$('riskConfirmDialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  settleRiskConfirmation(false);
});

$('refresh').addEventListener('click', () => refreshStatus({ announce: true }));
$('deviceSelect').addEventListener('change', () => {
  // V2.0.7：切换设备后立即重采状态，让电量/型号/root 切到新选中的设备。
  // 不再先用旧快照更新身份条——那会在重采前短暂显示"A 的型号 + B 的序列号"错配；
  // refreshStatus() 完成后 updateStatusUI 会一次性把整块状态刷成新设备的数据。
  refreshStatus();
});
$('connectionRefresh').addEventListener('click', () => refreshStatus({ announce: true }));
$('fastbootRefresh').addEventListener('click', () => refreshStatus({ announce: true }));
$('themeToggle').addEventListener('click', () => {
  cycleTheme();
});
$('closeFirmwareLibrary').addEventListener('click', () => $('firmwareLibrary').close());
$('closeAppManager').addEventListener('click', () => $('appManagerDialog').close());
// V2.0 beta 安装包库：全部用 id 绑定，不带 data-action，避免被动作登记审计误判。
$('openApkLibrary')?.addEventListener('click', openApkLibrary);
$('closeApkLibrary')?.addEventListener('click', () => $('apkLibraryDialog').close());
$('scanApkLibrary')?.addEventListener('click', scanApkLibrary);
$('addApkLibraryDir')?.addEventListener('click', addApkLibraryDir);
$('installApkLibrary')?.addEventListener('click', installSelectedApkLibrary);
$('apkLibraryList')?.addEventListener('change', (event) => {
  const box = event.target.closest('[data-apk-select]');
  if (!box) return;
  if (box.checked) apkLibraryState.selected.add(box.dataset.apkSelect);
  else apkLibraryState.selected.delete(box.dataset.apkSelect);
  renderApkLibrary();
});
$('refreshAppManager').addEventListener('click', () => appManagerState.view === 'storage' ? loadStorageSummary() : loadAppManager());
$('appManagerList').addEventListener('scroll', (event) => {
  appManagerState.listScrollTop = event.currentTarget.scrollTop;
}, { passive: true });
$('appManagerSearch').addEventListener('input', (event) => {
  appManagerState.query = event.target.value;
  renderAppManager();
});
$('appManagerSort').addEventListener('change', (event) => {
  appManagerState.sort = event.target.value;
  renderAppManager();
});
$('appManagerScope').addEventListener('change', () => {
  $('appManagerMessage').textContent = `写操作作用范围已切换为：${APP_SCOPE_LABELS[currentAppScope()]}。`;
});
$('storageFileSort').addEventListener('change', (event) => {
  appManagerState.storageFileSort = event.target.value;
  renderStorageFiles();
});
$('selectAllStorageFiles').addEventListener('change', (event) => {
  for (const file of sortedStorageFiles()) {
    if (event.target.checked) appManagerState.selectedStorageFiles.add(file.path);
    else appManagerState.selectedStorageFiles.delete(file.path);
  }
  renderStorageFiles();
});
$('selectAllVisibleApps').addEventListener('change', (event) => {
  for (const app of filteredApps()) {
    if (event.target.checked) appManagerState.selectedPackages.add(app.packageName);
    else appManagerState.selectedPackages.delete(app.packageName);
  }
  renderAppManager();
});
$('closeActionDialog').addEventListener('click', () => $('actionDialog').close());
$('cancelActionDialog').addEventListener('click', () => $('actionDialog').close());
$('closeInstallProgress').addEventListener('click', () => $('installProgressDialog').close());
$('installProgressDialog').addEventListener('cancel', (event) => {
  if ($('installProgressDialog').dataset.state === 'installing') event.preventDefault();
});
$('firmwareSearch').addEventListener('input', renderFirmwareLibrary);
$('firmwareBrand').addEventListener('change', renderFirmwareLibrary);

initializeTheme();
initializeFeaturePages();
appendLog('ADB搞机助手已启动。所有操作都会调用内置 adb/fastboot，并保留真实日志。\n');
refreshStatus();
loadWirelessProfiles();
refreshTimer = window.setInterval(refreshStatus, 7000);
window.addEventListener('beforeunload', () => window.clearInterval(refreshTimer)