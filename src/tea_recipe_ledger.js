};
/**
 * Tea 制作 · 成功 / 失败台账（纯数据模块，无任何副作用）。
 *
 * 来源（2026-11-13 全盘会话考古 + 归档逐字节重核）：
 *   · D:\Tea国网共存（刷机主线）\总归档\AI接手记录-国网不闪退完整版\01-文档\
 *       02-成功记录与成品哈希总表.md（2026-11-12 全表按镜像实际字节重核）
 *       manifest.json 的 _correction_20261112 / generation_table / hard_rules
 *       04-踩坑与教训.md
 *       13-分身穿身TEA注入失败根因（procfilter踩坑）.md
 *       14-TEA注入放权与分身全流程实战手册.md
 *   · 会话记忆库 dist\01-主题\01-Tea国网共存.md（Tea和国网共存主线 8 会话精编）
 *   · 本机会话考古实测：D:\Temp\tea_session_audit\hashes.tsv（32 行逐文件 SHA256）
 *
 * 为什么把它做成代码模块而不是一份只读文档：
 *   用户要的是「把这几天失败的点、成功的 boot、模板都增加上 Tea 制作」。
 *   只写一份 md 放在桌面，下次打开软件还是看不到。做成模块后 Tea 制作面板
 *   可以一键导出这份台账，模板库也能被测试断言锁住，不会再次把失败品
 *   当成「实机验证」推荐给用户刷。
 *
 * 硬口径（三条，违反就会重演历史事故）：
 *   1) 代际必须解 .xz 算「载荷」sha256 前 16 位，不能比压缩后尺寸、不能看文件名；
 *   2) ramdisk_off + ramdisk_size <= vbmeta_offset，越界就是 Preflash validation failed；
 *   3) 刷入成功只认 `Writing 'boot_a'` 那行，`Sending ... OKAY` 只是发送成功。
 */

'use strict';

/** 四代 Tea 核心指纹表。口径：.xz 解压后载荷的 sha256 取前 16 位。 */
const GENERATIONS = [
  {
    name: '第 1 代',
    verdict: '国网闪退（禁止用于国网共存）',
    init: '57ee78709b82d7e6', tea32: '818bbfbd23c31882',
    tea64: 'd07e80bedbeee637', teapolicy: '3adf8514f75e2b85'
  },
  {
    name: '第 2 代',
    verdict: '未单测（不要作为制作依据）',
    init: 'af764d42e3b61c84', tea32: '514246c04080cdca',
    tea64: 'cce8c7acaef162bb', teapolicy: '7c9e739baf5766f5'
  },
  {
    name: '第 3 代',
    verdict: '★ 实测国网不闪退（唯一可移植的通用供体）',
    init: '69132d54d7fc3232', tea32: '3557e013a43d11af',
    tea64: '4f4ed59cde1fccaa', teapolicy: '9c7b972e8e3eda60'
  },
  {
    name: '第 4 代',
    verdict: '国网场景未验证；原版第 4 代做底包 + 只补 post-fs-data.sh 才是 S30 安卓11 的解法',
    init: 'd6becdc2f1f56ce8', tea32: '68c0f6be6c2f94c6',
    tea64: '856e469cb53b706f', teapolicy: null
  }
];

/**
 * 已验证成功 boot 清单。
 * sha256 均为本机实测（D:\Temp\tea_session_audit\hashes.tsv）或归档 2026-11-12 重核值。
 * inSoftware：该镜像是否已进入软件内置模板库 resources\tea-templates\。
 */
const SUCCESS_BOOTS = [
  {
    model: 'Moto G53 / XT2335-3', code: 'penang', android: '14',
    sha256: '637AA2585693C201CDE7BB8F29D112BAB0393D1F30331CDB1F0EDCA2E7B5DC7C',
    verdict: '国网冷启动 70 秒 0 崩溃、分身 900~909 全在位、Max users 10',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/G53成功boot备份/01_G53_penang_Tea与国网并存_10分身_国网不闪退_boot-U1TPC34.3-26-3.img',
    inSoftware: true, softwareTemplateId: 'android14-penang-g53-tea-guowang-verified',
    note: '归档 2026-11-12 更正：旧值 4F224EBB… 只是 _旧版\\ 里的中间件，不是成品。'
  },
  {
    model: 'Moto G71S / XT2225-2', code: 'rhodep', android: '12',
    sha256: '6BA6495313B698957964C85C3D4317DEC2C48213F46200661592EA1BE63D2348',
    verdict: '国网不闪退、Tea 七件套正常、10 开分身在位',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/G71S成功boot备份/01_G71S_rhodep_Tea刷机成功_boot_a.img',
    inSoftware: true, softwareTemplateId: 'android12-rhodep-g71s-tea-guowang-verified',
    note: '软件库与归档字节一致。成品未重建 AVB footer（尾部 64 字节为 0），刷前建议用本工具重做。'
  },
  {
    model: 'Moto Edge S30 / XT2175 安卓11', code: 'xpeng_retcn', android: '11',
    sha256: '441D467F7CD77EA013B269DC1D5EFC7614C96319AB11B1E7CA1350424175351F',
    verdict: '路线 B 成功：原版第 4 代核心完全不动，只在 tea 模块 post-fs-data.sh 追加清属性补丁；2 台实机验收',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/S30安卓11成功boot备份/S30安卓11_Tea与国网并存_成功版_boot-RRXC31.Q3-45-54-5.img',
    inSoftware: true, softwareTemplateId: 'android11-s30a11-tea-guowang',
    note: '归档 2026-11-12 更正：旧值 97B18E28… 与旧文件名 01_S30安卓11_Tea与国网并存_boot.img 均已作废。'
  },
  {
    model: 'Moto Edge S30 / XT2175-2 安卓12（第 3 代）', code: 'xpeng_retcn', android: '12',
    sha256: '7FB0D21CAF116719B34C250BB645A27A8D9D1EDB988D34DC1FCECDEE6DB20F61',
    verdict: '第 3 代核心、国网不闪退（boot 分区成品）',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/S30安卓12_第3代成功boot备份/S30安卓12_XT2175-2_Tea第3代_国网不闪退_boot_a.img',
    inSoftware: false, softwareTemplateId: 'android12-s30-boot-gen3-guowang-archive',
    note: '软件库里的 BF7A948A… 是 init_boot 分区供体（tea_core_donor），与本张 boot 分区成品不是同一文件。'
  },
  {
    model: 'Moto S Pro / XT2153-1', code: 'spro', android: '13',
    sha256: '640907425778CF752285188DE3AD643914B855BBEF00326D06F407E92E401D44',
    verdict: '本来就是第 3 代核心、核心四件与原版逐字节相同，未做改动',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/SPro成功boot备份/01_SPro_XT2153-1_Tea与国网并存_boot.img',
    inSoftware: true, softwareTemplateId: 'android13-spro-xt2153-tea-guowang',
    note: '软件库与归档字节一致。'
  },
  {
    model: 'Moto X30 Pro / XT2241-1 安卓12', code: 'eqs', android: '12',
    sha256: '1D6AC18B149DDCAC4048081AAFCF33BD00D20B7F217B666BE331943DD373C63E',
    verdict: '2026-11-12 晚实刷成功：TEA 起全 + 国网冷启动 0 崩溃 + 7 分身 900~906 全保留',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/X30Pro成功boot备份/05_X30Pro_XT2241-1_A12_TEA起全_国网不闪退_成功版_boot-a.img',
    inSoftware: false, softwareTemplateId: 'android12-eqs-x30pro-tea-full-archive',
    note: '归档 11-12 追加的最新实刷记录，软件模板库此前没有。'
  },
  {
    model: 'Moto X30 Pro / XT2241-1 安卓12（Gen3Tea 10 分身）', code: 'eqs', android: '12',
    sha256: '4E8BC1AE6CF78D2CE5C42D7A24EEE5C5A6FF18013D51C03B1FF0593DE2CA491A',
    verdict: '原厂 A12 + Gen3Tea，分身上限 10',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/X30Pro成功boot备份/04_X30Pro_XT2241-1_原厂A12_Gen3Tea_分身上限10_boot.img',
    inSoftware: false, softwareTemplateId: 'android12-eqs-x30pro-gen3-10clones-archive',
    note: '10 分身能力的实证件。'
  },
  {
    model: 'Moto X30 Pro / XT2241-1 安卓13', code: 'eqs', android: '13',
    sha256: '0BD819E93A09E72A9FDE86502CFD1E24AA3C22E17BAE6CADA5EC7657A40B8AD9',
    verdict: 'a/b 双槽刷入并重启生效，tea 419096（第 3 代）、Max users 10、国网可正常打开',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/X30Pro成功boot备份/01_X30Pro_eqs_Tea与国网并存_boot.img',
    inSoftware: true, softwareTemplateId: 'android13-eqs-x30pro-tea-guowang-verified',
    note: '软件库与归档字节一致。'
  },
  {
    model: 'Lenovo Y90', code: 'y90', android: '12',
    sha256: 'A29374C68DA6D72ECA3822365B6E80CC36C58A363949DC81775B4CF957E153D9',
    verdict: '本来就是第 3 代核心、未做改动；已知小缺口：产品包不含 black.apk 也无 .bak',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/Y90成功boot备份/01_Y90_Tea与国网并存_boot.img',
    inSoftware: true, softwareTemplateId: 'android12-y90-tea-guowang',
    note: '软件库与归档字节一致。'
  },
  {
    model: 'Lenovo Y70 / L71091', code: 'halo', android: '14',
    sha256: '3E78BDE5BA7C898EB04B2D85F0D1722E2A63533C0D326C489923C6E09DC253AB',
    verdict: '国网不闪退（MD5 46915FA675F5B4A94340E9FFA0F46E95）',
    archivePath: 'D:/Tea国网共存（刷机主线）/总归档/AI接手记录-国网不闪退完整版/04-成品镜像/Y70成功boot备份/01_Y70_L71091_halo_Tea与国网并存_国网不闪退_boot-ab14.0.772.img',
    inSoftware: false, softwareTemplateId: 'android14-halo-y70-tea-guowang-archive',
    note: '2026-10-18 曾误判「Y70 镜像丢失」，实为 3 份 MD5 相同的副本、真名 boot_b.img / boot.img；按内容找别按文件名找。'
  }
];

/** 这几天（及归档）确认的失败点。每条都必须带根因与可执行的修法。 */
const FAILURE_CASES = [
  {
    title: 'tea --denylist 探测会把 teed 打死',
    symptom: '探测后 ps 只剩 xt00lsd，teu -c id 报 write failed with 9: Bad file descriptor',
    rootCause: 'denylist 非空会让 teed 开机即死，这是 Tea 栈的设计边界',
    fix: '唯一恢复手段是 adb reboot（约 45 秒）；日常绝对不要执行 tea --denylist',
    source: '01-Tea国网共存.md'
  },
  {
    title: 'fastboot boot 在这批机型上起不来',
    symptom: "Booting FAILED (Status read failed (Too many links))",
    rootCause: '带标记镜像证明 /dev/rc_hook_* 不存在，临时启动路径不可用',
    fix: '只能 fastboot flash 直接刷入；刷前必须备份原厂 boot',
    source: '01-Tea国网共存.md'
  },
  {
    title: '路线 A：改 dalvik.vm.dex2oat-flags 是错的',
    symptom: '国网加固壳识别注入框架特征后自毁（墓碑寄存器 x6 / x7 / x13）',
    rootCause: 'teaX 的 system.prop 写 --inline-max-code-units=0 反而暴露了注入框架',
    fix: '改走路线 B：用设备原版第 4 代 Tea 做底包，只在 tea 模块 post-fs-data.sh 追加清属性补丁，完全不动内核',
    source: '会话 8e4bbed9 / e054f4c4；02-成功记录与成品哈希总表.md'
  },
  {
    title: 'su / tea su -c 都不给权',
    symptom: '/system/bin/sh: su: inaccessible or not found；普通 adb shell pm enable 报 SecurityException: Shell cannot change component state',
    rootCause: '这批国行 Moto 的 shell 无权改组件状态',
    fix: '提权一律走 /system/bin/teu -c（实测 uid=0(root) u:r:tea:s0）',
    source: '01-Tea国网共存.md + 2026-10-23 取证'
  },
  {
    title: 'Preflash validation failed 的真正原因不是签名',
    symptom: '镜像做出来了但刷不进去',
    rootCause: 'ramdisk 撑破 vbmeta，覆盖 AVB0，footer 的 original_image_size 与实际不符',
    fix: '硬约束 ramdisk_off + ramdisk_size <= vbmeta_offset；修法 new_vbmeta_off = align(ramdisk_end + 4096, 4096)，搬 vbmeta 并同步更新 AVB footer 偏移 12 与 20',
    source: '04-踩坑与教训.md §2.1'
  },
  {
    title: '把 Sending ... OKAY 当成刷入成功',
    symptom: '早期误判「刷成功」，实际设备没写进去',
    rootCause: 'OKAY 只表示数据发送完成',
    fix: '判断刷入成功只能匹配 Writing \'boot_a\' 那一行',
    source: '04-踩坑与教训.md §2.3'
  },
  {
    title: 'G53「7 月版」被当成成功品',
    symptom: 'SHA256 82F0F7C3… 其实是第 1 代、国网闪退',
    rootCause: '它等于归档里的 02_回退_设备原来的boot.img，且日志明写 no flashing was performed',
    fix: '以归档 2026-11-12 重核表为准，成功件是 637AA258…',
    source: '02-成功记录与成品哈希总表.md 失败/回退件表'
  },
  {
    title: 'X30 Pro 安卓14 Tea 版 5BEABD92… 国网闪退',
    symptom: '曾被软件标为 real_device_verified / 10 分身实机验证',
    rootCause: '归档 03_回退_安卓14Tea版_国网会闪退.img，是第 1 代核心、已回退',
    fix: '保留历史事实但明确标注「国网共存场景禁止使用」；不要再拿它当推荐成品',
    source: '02-成功记录与成品哈希总表.md 失败/回退件表'
  },
  {
    title: 'L70081 只有 4 个分身',
    symptom: 'E0D224889BAA296E… 刷后分身数量不对',
    rootCause: 'post-fs-data.sh 被截断，install_clone_unlock 从未调用',
    fix: '检查 post-fs-data.sh 完整性与 install_clone_unlock 调用；10 分身还需要 TeaCloneLimitOverlay.apk 这张 static RRO',
    source: '02-成功记录与成品哈希总表.md'
  },
  {
    title: 'boot_rescue_gen3 / boot_rescue_stock 刷后 bootloop 黑屏',
    symptom: '真我 RMX3687 上 4E90256E… / 660A27F7… 均失败',
    rootCause: '救砖件与本机分区/槽位不匹配；boot_a 本身也是第 1 代 Tea-patched 且 footer 损坏（original_image_size=34117632 / vbmeta_offset=34119680 / vbmeta_size=1600）',
    fix: '不要用这两张；核对设备 Android13/SDK33/mt6877/boot 40MB/slot _b/无 init_boot',
    source: '01-Tea国网共存.md'
  },
  {
    title: '一次「看起来成功」不等于验证充分',
    symptom: 'gw_natural.sh 180 秒结果有歧义',
    rootCause: '观测窗口太长、混杂了自然恢复',
    fix: '收敛到 60 秒精确观测，最终以 70 秒冷启动严格 0 崩溃为验收线',
    source: '04-踩坑与教训.md §1.3'
  },
  {
    title: '按文件名 / 压缩后尺寸判代际',
    symptom: '把第 1 代当第 3 代、把第 3 代当第 4 代',
    rootCause: '不同代际压缩后尺寸可能接近，文件名更是可以随便改',
    fix: '必须解 .xz 算载荷 sha256 前 16 位，对照 GENERATIONS 表',
    source: '04-踩坑与教训.md §1.2'
  },
  {
    title: '★ 2026-11-13 最新：分身 TEA 注入静默失效（procfilter 踩坑）',
    symptom: 'XT2241-1 / eqs / 安卓12 / S3SQ32.16-72-33，主微信 TEA 正常，分身 u900~u909 全失效',
    rootCause: '/data/adb/procfilter/pf_apply.sh 的「设备指纹加固」把 /data/misc/teaX 设成 700 root:root，微信 open() 拿到 EACCES，读不到 /data/misc/teaX/framework/packages.xml；zygisk 在 nativeForkAndSpecialize 阶段静默跳过注入，不报错也不崩溃',
    fix: '把权限从 700 改成 755，再用 kill -9 重启微信（禁止 am force-stop，它会把包置 stopped=true 拦掉外部 am start）；注入成功判据是返回值 18~20，0 表示没注入；看 /proc/<pid>/maps 里是否有 libgreen.so / libleaf.so',
    source: '13-分身穿身TEA注入失败根因（procfilter踩坑）.md + 14-TEA注入放权与分身全流程实战手册.md'
  }
];

/** 制作与刷入的硬约束（写进报告，防止重演事故）。 */
const HARD_RULES = [
  '代际核对：解 .xz 算载荷 sha256 前 16 位，对照四代指纹表；不比压缩尺寸、不看文件名。',
  '空间硬约束：ramdisk_off + ramdisk_size <= vbmeta_offset；越界会覆盖 AVB0 并触发 Preflash validation failed。',
  'vbmeta 让位：new_vbmeta_off = align(ramdisk_end + 4096, 4096)，搬完必须同步更新 AVB footer 偏移 12 与 20。',
  'AVB footer 最后 64 字节：0=AVBf、12=original_image_size(8 字节大端)、20=vbmeta_offset、28=vbmeta_size。',
  '刷入成功只认 Writing \'boot_a\' 那行；Sending ... OKAY 只是发送成功。',
  '刷 boot 前先备份原厂 boot；绝不碰 userdata，禁止 fastboot erase / -w / 格式化分区。',
  '提权一律 /system/bin/teu -c；绝不裸 pm enable / su -c / tea su -c。',
  'tea --denylist 绝对禁用（会打死 teed）；唯一恢复是 adb reboot。',
  '先判断「要不要改」再决定「怎么改」：S Pro / Y90 本来就是第 3 代、核心四件与原版逐字节相同，不该无故改动。',
  '分身注入失效先查 /data/misc/teaX 权限（应为 755），重启微信用 kill -9 而非 am force-stop。'
];

/**
 * 软件内置模板库与归档结论的对照审计。
 * action 描述本次对模板库做了什么，供报告与测试核对。
 */
const TEMPLATE_AUDIT = [
  {
    softwareId: 'android14-xt2241-eqs-boot-tea-10clones-verified',
    softwareSha: '5BEABD92838C3D6F0288105F8D5DA2F4C10D5D909A358C2743471DDB430BF5E4',
    verdict: '归档判「第 1 代核心、国网闪退、已回退」；软件却标 real_device_verified + clone_users 10',
    action: '保留历史「实机开过 10 微信」的事实，新增 guowang_status=flash_crash 与 archive_verdict，明确禁止用于国网共存；不参与自动供体挑选。'
  },
  {
    softwareId: 'android14-penang-g53-tea-guowang-verified',
    softwareSha: '4F224EBB94F5BE27FABDA7D03E1062C9699653B78B7F20493B62B4AB4836945E',
    verdict: '归档 11-12 更正：这只是 _旧版\\ 中间件，不是成品',
    action: '用归档真成品 637AA258… 覆盖该 .img，更新 sha256 与 notes（体积不增加，替换而非新增）。'
  },
  {
    softwareId: 'android11-s30a11-tea-guowang',
    softwareSha: '97B18E28809C8D2AFBABEBEAC7417F54089E70FEB1BAC271D2530B7242F948D8',
    verdict: '归档 11-12 更正：旧值与旧文件名均已作废；真成品是路线 B 的 441D467F…',
    action: '用归档真成品 441D467F… 覆盖该 .img，更新 sha256、real_device_verified 与 notes。'
  },
  {
    softwareId: '（新增 4 张归档成功件）',
    softwareSha: '7FB0D21C / 1D6AC18B / 4E8BC1AE / 3E78BDE5',
    verdict: '归档已验证成功、软件模板库此前没有',
    action: '新增 4 个 reference_only 模板条目并复制实体镜像；仅作成果陈列与结构参考，不参与自动供体挑选。'
  }
];

/** 把全部台账渲染成一份可直接给用户看的 Markdown 报告。 */
function buildLedgerReport() {
  const lines = [
    '# Tea 制作 · 成功 / 失败台账',
    '',
    '> 来源：📌Tea和国网共存 主线会话考古 + 归档 2026-11-12 逐字节重核。',
    '> 生成方式：Tea 制作面板「导出成功 boot 与失败点台账」按钮。',
    '',
    '## 一、先看结论',
    '',
    '- **国网闪退的根因是 Tea 核心代际**：第 1 代闪退，第 3 代（S30 安卓12）实测不闪退。',
    '- 解法 = 拿目标机自己的 boot 当基底，把第 3 代核心搬进去，压回，并修正 vbmeta 位置。',
    '- 软件自动制作只会挑 `tea_core_donor` 那一份通用供体；其余模板是各机型的成果陈列，不参与自动挑选。',
    '',
    '## 二、四代核心指纹表',
    '',
    '口径：`.xz` 解压后**载荷**的 sha256 取前 16 位。不要比压缩后尺寸，不要看文件名。',
    '',
    '| 代际 | 结论 | init | tea32 | tea64 | teapolicy |',
    '| --- | --- | --- | --- | --- | --- |'
  ];
  for (const g of GENERATIONS) {
    lines.push(`| ${g.name} | ${g.verdict} | \`${g.init}\` | \`${g.tea32}\` | \`${g.tea64}\` | \`${g.teapolicy || '—'}\` |`);
  }

  lines.push('', '## 三、已验证成功 boot 清单', '');
  lines.push('| 机型 | Android | SHA256（前 8 位） | 结论 | 是否内置 |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const b of SUCCESS_BOOTS) {
    lines.push(`| ${b.model} | ${b.android} | \`${b.sha256.slice(0, 8)}\` | ${b.verdict} | ${b.inSoftware ? '✅ 已在模板库' : '📁 归档可取'} |`);
  }
  lines.push('', '完整 SHA256、归档路径与备注见软件内 `src/tea_recipe_ledger.js` 的 `SUCCESS_BOOTS`。', '');

  lines.push('## 四、失败点清单（按时间倒序，最新在最前）', '');
  FAILURE_CASES.slice().reverse().forEach((f, i) => {
    lines.push(`### ${i + 1}. ${f.title}`, '');
    lines.push(`- **现象**：${f.symptom}`);
    lines.push(`- **根因**：${f.rootCause}`);
    lines.push(`- **修法**：${f.fix}`);
    lines.push(`- **来源**：${f.source}`);
    lines.push('');
  });

  lines.push('## 五、硬约束（刷之前逐条核对）', '');
  HARD_RULES.forEach((r, i) => lines.push(`${i + 1}. ${r}`));

  lines.push('', '## 六、模板库与归档结论对照', '');
  lines.push('| 软件模板 | 归档判定 | 本次处理 |');
  lines.push('| --- | --- | --- |');
  for (const t of TEMPLATE_AUDIT) {
    lines.push(`| \`${t.softwareId}\`（${t.softwareSha.slice(0, 8)}…） | ${t.verdict} | ${t.action} |`);
  }

  lines.push('', '---', '', '本台账只陈述已取证的事实；未上真机验证的条目一律标注，不把「看起来成功」当结论。', '');
  return lines.join('\n');
}

module.exports = {
  GENERATIONS,
  SUCCESS_BOOTS,
  FAILURE_CASES,
  HARD_RULES,
  TEMPLATE_AUDIT,
  buildLedgerReport
};

if (typeof window !== 'undefined') window.TEA_RECIPE_LEDGER = module.export