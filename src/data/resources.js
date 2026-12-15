// Resources data — Curator.
// Version matrix, grouped links, FAQ, credits and licenses.
// Everything was cross-checked on 2026-12-15 against the upstream repositories
// and release pages; see research/content-notes.md for the link-check log.
//
// Key versions at a glance:
//   - 1104 image now ships software 2026.12.9 (release page, checked 2026-12-15)
//   - latest formal software: 2026.12.9 (published 2026-12-11)
//   - 2026.12.3 is the early-December release (laser tracking)
//   - BOM: 2026-11-02 (synced 2026-12-07), total ¥2,969.23
//   - 3MF: 2026-12-15, 5 trays; installation guide: 2026-12-14, 24 pages

export const RESOURCE_META = {
  asOf: '2026-12-15',
  linkCheckedAt: '2026-12-15',
  softwareLatest: '2026.12.9',
  softwareLatestDate: '2026-12-11',
  softwarePrevious: '2026.12.3',
  imageTag: '20261104',
  imagePreinstalled: '2026.12.9',
  bomVersion: '2026-11-02',
  bomTotal: '¥2,969.23',
  print3mf: '2026-12-15',
  guidePdf: '2026-12-14',
  videos: '12 集 · 2026-12-13 更新',
}

/* ------------------------------------------------------------------ */
/*  Timeline strip: a quick “what changed when” snapshot               */
/* ------------------------------------------------------------------ */

export const versionSnapshot = [
  { date: '11-02', label: 'BOM 原表', note: '¥2,969.23 · 33 打印件 + 23 外购件' },
  { date: '11-04', label: '1104 整卡镜像', note: '发布页现标预装 2026.12.9' },
  { date: '12-11', label: '软件 2026.12.9', note: '逐键改键 + 13 个官方情绪' },
  { date: '12-13', label: '装配视频 12 集', note: 'B 站合集更新' },
  { date: '12-14', label: '安装指导书', note: '24 页 · 19 组图解' },
  { date: '12-15', label: '3MF 5 盘', note: '第 4 盘右壳预留 HUB 开关口' },
  { date: '12-15', label: '本手册资料版', note: '事实与链接全站核对' },
]

/* ------------------------------------------------------------------ */
/*  Version matrix                                                     */
/* ------------------------------------------------------------------ */

export const versionGroups = [
  { id: 'feitech-print', label: '飞特线 · 打印与装配', en: 'PRINT & BUILD' },
  { id: 'feitech-software', label: '飞特线 · 软件与镜像', en: 'SOFTWARE & IMAGE' },
  { id: 'other-routes', label: '其他路线与参考', en: 'OTHER ROUTES' },
  { id: 'upstream', label: '官方上游', en: 'UPSTREAM' },
  { id: 'handbook', label: '本手册', en: 'THIS HANDBOOK' },
]

export const versionMatrix = [
  {
    id: '3mf',
    group: 'feitech-print',
    item: '飞特版 3MF 打印工程',
    version: '2026-12-15 版 · 5 盘',
    date: '2026-12-15',
    status: 'current',
    statusLabel: '最新',
    scope:
      '预设 Bambu Lab P2S / 0.4 mm 喷嘴 / 0.2 mm 层高；5 盘耗材为 PETG 灰、PLA 橙 / 黄 / 白、TPU 95A 黄脚底。第 4 盘右壳已预留 HUB 拨动开关口；铝件方案另有第 6 盘膝支撑。',
    link: {
      label: 'CAD 仓库 · 打印资料',
      url: 'https://github.com/fanhao375/microduck-replica-cad',
    },
  },
  {
    id: 'solidworks',
    group: 'feitech-print',
    item: '飞特版 SolidWorks / STEP',
    version: 'v2.2',
    date: '2026-10-20',
    status: 'reference',
    statusLabel: '源文件',
    scope:
      '77 个 SolidWorks + 13 个改动件 STEP；SolidWorks 仍是 10-20 版，3MF 已更新到 12-15，两者按件对照使用。',
    link: {
      label: 'CAD Releases · v2.2',
      url: 'https://github.com/fanhao375/microduck-replica-cad/releases/tag/v2.2',
    },
  },
  {
    id: 'guide',
    group: 'feitech-print',
    item: '装配安装指导书',
    version: '24 页 · 19 组图解',
    date: '2026-12-14',
    status: 'current',
    statusLabel: '最新',
    scope:
      'PDF 约 28 MB；另有 Excel 源表与离线三维装配网页（72 个零件，可切换原版 / 双纵筋上壳）。',
    link: {
      label: '下载指导书 PDF',
      url: 'https://github.com/fanhao375/microduck-replica/raw/refs/heads/master/docs/MicroDuck-Installation-Guide.pdf',
    },
  },
  {
    id: 'bom',
    group: 'feitech-print',
    item: '装配 BOM',
    version: '2026-11-02 版（2026-12-07 同步）',
    date: '2026-11-02',
    status: 'current',
    statusLabel: '价格底稿',
    scope:
      '33 项打印件 + 23 项外购件；原表合计 ¥2,969.23（含整套打印件 ¥139 与手柄 ¥72）。淘宝价格波动大，以原表为参照、下单前自行核对。',
    link: {
      label: '在线 BOM',
      url: 'https://github.com/fanhao375/microduck-replica/blob/master/BOM/README.md',
    },
  },
  {
    id: 'videos',
    group: 'feitech-print',
    item: '装配视频 · B 站合集',
    version: '12 集',
    date: '2026-12-13',
    status: 'current',
    statusLabel: '持续更新',
    scope:
      '《MicroDuck 从零安装教程》：零件清单 → 小腿 → 大腿 → 躯干 → 颈部 → 头部 → 组件 → 整机 → 头部接线 → 躯干接线 → 舵机 ID 与零点 → 镜像烧录。按组件装，与 CAD 编号顺序略有不同，对照着看。',
    link: {
      label: 'B 站合集',
      url: 'https://space.bilibili.com/312747174/lists/9279084?type=season',
    },
  },
  {
    id: 'image',
    group: 'feitech-software',
    item: '1104 整卡镜像',
    version: '20261104 · 预装软件 2026.12.9',
    date: '2026-11-04 发布 / 随软件更新',
    status: 'current',
    statusLabel: '最新镜像',
    scope:
      '仅适用于「飞特 HD-1910 + Radxa ZERO 3W」。发布页含整卡镜像、.sha256 校验与 SHA-256 值；只给新卡烧录，已有卡在 Studio 内更新。模型仅限个人非商业使用。',
    link: {
      label: '镜像发布页',
      url: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-replica-image-20261104',
    },
  },
  {
    id: 'software',
    group: 'feitech-software',
    item: '正式软件',
    version: '2026.12.9',
    date: '2026-12-11',
    status: 'current',
    statusLabel: '最新正式版',
    scope:
      '新增手柄「按键设置」（每个键都能改）与 13 个官方情绪，需配套驱动 control.69。12 月初版本 2026.12.3 新增追激光；2026.12.8 新增倒立 / 跳跃与自主、跟随、合唱。',
    link: {
      label: '2026.12.9 发布页',
      url: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-software-v2026.12.9',
    },
  },
  {
    id: 'firstuse',
    group: 'feitech-software',
    item: '烧录和第一次使用',
    version: '随 1104 镜像更新',
    date: '2026-12-15 核对',
    status: 'stable',
    statusLabel: '指南',
    scope:
      '热点配网、Studio 上手清单、手柄键位、急停与故障速查。IMU 必须在第一次开机前接好；G50 Pro 拨 X 档。',
    link: {
      label: '首次使用指南',
      url: 'https://github.com/fanhao375/microduck-replica/blob/master/software/image/%E7%83%A7%E5%BD%95%E5%92%8C%E7%AC%AC%E4%B8%80%E6%AC%A1%E4%BD%BF%E7%94%A8.md',
    },
  },
  {
    id: 'motions',
    group: 'feitech-software',
    item: '动作广场',
    version: '10 个动作',
    date: '2026-12-15 核对',
    status: 'stable',
    statusLabel: '持续更新',
    scope:
      '出厂的前滚翻、踢左脚、踢右脚、捡东西、坐下 / 站起，加上走路、深蹲、抖一抖、倒立、跳跃；每个动作有仿真预览、来源和许可，可下载动作包并在 Studio 动作页导入。',
    link: {
      label: '打开动作广场',
      url: 'https://fanhao375.github.io/microduck-replica/motion-plaza/',
    },
  },
  {
    id: 'xl330-cad',
    group: 'other-routes',
    item: 'XL330 CAD 与打印资料',
    version: 'v1.1',
    date: '2026-09-15',
    status: 'reference',
    statusLabel: '参考版本',
    scope:
      '57 个 SolidWorks；无整套 3MF，需要自行导出 STL 再切片；与飞特版配合件不能混用。',
    link: {
      label: 'CAD Releases · v1.1',
      url: 'https://github.com/fanhao375/microduck-replica-cad/releases/tag/v1.1',
    },
  },
  {
    id: 's288',
    group: 'other-routes',
    item: 'Microduck-S288',
    version: '持续更新',
    date: '2026-12-15 有提交',
    status: 'progress',
    statusLabel: '进行中',
    scope:
      '训练代码、六项任务配置、部署程序、预训练 ONNX 与五篇教程；BOM 多处 TODO，接线针脚与装配细节仍在补；不提供确定总价。',
    link: {
      label: 'S288 仓库',
      url: 'https://github.com/Qiaozhi012/microduck-s288',
    },
  },
  {
    id: 'fanduck',
    group: 'other-routes',
    item: 'Fanduck XL330 资料包',
    version: 'maker-20260916',
    date: '2026-09-16',
    status: 'reference',
    statusLabel: '参考',
    scope:
      '4 个 ZIP：物料与打印文件 / 板件制造资料 / 制作工具源码 / 3D 镜像工作台；另含 DCHUB v1.1 四口分线板（2026-10-30）。非官方复刻资料。',
    link: {
      label: 'Fanduck 仓库',
      url: 'https://github.com/7757/fanduck',
    },
  },
  {
    id: 'official',
    group: 'upstream',
    item: '官方成品 MicroDuck',
    version: '预购 $399',
    date: '2026-08-27 开启预购',
    status: 'upstream',
    statusLabel: '上游',
    scope:
      '首批预计 2026 圣诞前发货；税前运费另计；以官网 / 商店为准。官方没有发布整机 BOM、可编辑 CAD 与 imu_to_dxl 板工程。',
    link: {
      label: '官方产品页',
      url: 'https://pollen-robotics.com/microduck/',
    },
  },
  {
    id: 'official-repo',
    group: 'upstream',
    item: '官方软件 microduck',
    version: '持续更新',
    date: '2026-12-15 核对',
    status: 'upstream',
    statusLabel: '上游',
    scope:
      'Apache-2.0；官方运行时、50 Hz 控制环与 15 个舵机；配套训练仓库 microduck_rl 与 10 个官方 ONNX 策略。',
    link: {
      label: '官方软件仓库',
      url: 'https://github.com/pollen-robotics/microduck',
    },
  },
  {
    id: 'sim',
    group: 'upstream',
    item: '官方浏览器仿真',
    version: '免费',
    date: '2026-12-15 核对',
    status: 'upstream',
    statusLabel: '上游',
    scope: 'Hugging Face Space；无需安装，先看它怎么走、坐、翻、捡。',
    link: {
      label: '打开仿真',
      url: 'https://huggingface.co/spaces/pollen-robotics/microduck-simulator',
    },
  },
  {
    id: 'handbook',
    group: 'handbook',
    item: '本手册资料版',
    version: '2026-12-15',
    date: '2026-12-15',
    status: 'meta',
    statusLabel: '本页',
    scope:
      '事实、价格与链接于 2026-12-15 全站核对。本手册为独立整理，非官方文档；版本、价格与链接会变，动手前以原始资料为准。',
    link: null,
  },
]

/* ------------------------------------------------------------------ */
/*  Grouped resources                                                  */
/* ------------------------------------------------------------------ */

export const resourceGroups = [
  {
    id: 'feitech-hardware',
    title: '飞特复刻 · 硬件与装配',
    en: 'FEETECH · HARDWARE & BUILD',
    accent: 'yellow',
    blurb: '从采购、打印到装配，先按这个顺序找原始资料。',
    links: [
      {
        label: '复刻主仓库',
        url: 'https://github.com/fanhao375/microduck-replica',
        note: '软件、镜像、硬件工程、训练平台与文档的总入口。',
        kind: '仓库',
      },
      {
        label: 'CAD 与 3D 打印资料',
        url: 'https://github.com/fanhao375/microduck-replica-cad',
        note: '3MF、SolidWorks、安装指导书、组件图、许可声明；飞特与 XL330 分版本维护。',
        kind: '仓库',
      },
      {
        label: '采购 BOM（在线）',
        url: 'https://github.com/fanhao375/microduck-replica/blob/master/BOM/README.md',
        note: '2026-11-02 原表；33 项打印件 + 23 项外购件；合计 ¥2,969.23。',
        kind: '文档',
      },
      {
        label: 'BOM 原表 Excel',
        url: 'https://github.com/fanhao375/microduck-replica/raw/refs/heads/master/BOM/%E8%A3%85%E9%85%8DBOM-%E6%9C%BA%E6%A2%B0%E8%A1%8C%E8%80%85Robo-2026-11-02-%E5%B8%A6%E9%87%87%E8%B4%AD%E9%93%BE%E6%8E%A5.xlsx',
        note: '带原始采购链接的 Excel；与在线页同步。',
        kind: '文件',
      },
      {
        label: '3D 接线图',
        url: 'https://fanhao375.github.io/microduck-replica/wiring3d/',
        note: '可旋转、逐步高亮；电池 → 香蕉板 → HUB → 腿 / 头 / IMU。',
        kind: '工具',
      },
      {
        label: '装配指导书 PDF',
        url: 'https://github.com/fanhao375/microduck-replica/raw/refs/heads/master/docs/MicroDuck-Installation-Guide.pdf',
        note: '24 页 · 2026-12-14；19 组装配图解。',
        kind: '文档',
      },
      {
        label: '装配视频合集',
        url: 'https://space.bilibili.com/312747174/lists/9279084?type=season',
        note: 'B 站 · 12 集 · 2026-12-13 更新；从零件清单到镜像烧录。',
        kind: '视频',
      },
    ],
  },
  {
    id: 'feitech-software',
    title: '飞特复刻 · 软件与训练',
    en: 'FEETECH · SOFTWARE & TRAINING',
    accent: 'teal',
    blurb: '镜像、软件、动作与训练：先跑通自带的，再考虑自己训。',
    links: [
      {
        label: '烧录和第一次使用',
        url: 'https://github.com/fanhao375/microduck-replica/blob/master/software/image/%E7%83%A7%E5%BD%95%E5%92%8C%E7%AC%AC%E4%B8%80%E6%AC%A1%E4%BD%BF%E7%94%A8.md',
        note: '热点配网、Studio 上手清单、手柄键位、急停与故障速查。',
        kind: '文档',
      },
      {
        label: '1104 镜像发布页',
        url: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-replica-image-20261104',
        note: '整卡镜像、SHA-256 与预装软件说明（现标预装 2026.12.9）。',
        kind: '发布',
      },
      {
        label: '正式软件 2026.12.9',
        url: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-software-v2026.12.9',
        note: '最新正式版；逐键改键 + 13 个官方情绪，需配套驱动 control.69。',
        kind: '发布',
      },
      {
        label: '全部发布记录',
        url: 'https://github.com/fanhao375/microduck-replica/releases',
        note: '镜像与软件版本历史；旧卡更新前先看对应说明。',
        kind: '发布',
      },
      {
        label: '动作广场',
        url: 'https://fanhao375.github.io/microduck-replica/motion-plaza/',
        note: '10 个动作，带仿真预览、来源与许可；下载后在 Studio 导入。',
        kind: '工具',
      },
      {
        label: '踩坑记录',
        url: 'https://github.com/fanhao375/microduck-replica/blob/master/%E8%B8%A9%E5%9D%91%E8%AE%B0%E5%BD%95.md',
        note: '上游逐条记录：现象 / 原因 / 怎么办；本手册翻车急救的主要来源之一。',
        kind: '文档',
      },
      {
        label: '训练工程',
        url: 'https://github.com/fanhao375/microduck-replica/tree/master/software/training',
        note: '飞特 HD-1910 训练接入基线；尚无本机实测通过的走路策略。',
        kind: '代码',
      },
      {
        label: 'Microduck Training Studio',
        url: 'https://github.com/fanhao375/microduck-replica/tree/master/software/training-studio',
        note: '网页训练工作台：创建实验、看曲线、导出 ONNX；长训练与自训真机验证待完成。',
        kind: '工具',
      },
      {
        label: '许可与署名 NOTICE',
        url: 'https://github.com/fanhao375/microduck-replica/blob/master/NOTICE.md',
        note: '代码 Apache-2.0、文档 CC BY-NC-SA 4.0、模型与第三方的许可拆分。',
        kind: '文档',
      },
    ],
  },
  {
    id: 'upstream',
    title: '官方上游',
    en: 'POLLEN ROBOTICS · UPSTREAM',
    accent: 'ink',
    blurb: '官方软件、训练、仿真与成品；原版事实以这里为准。',
    links: [
      {
        label: '官方软件仓库 microduck',
        url: 'https://github.com/pollen-robotics/microduck',
        note: '运行时、控制环、官方固件（Apache-2.0）。',
        kind: '官方',
      },
      {
        label: '官方训练 microduck_rl',
        url: 'https://github.com/pollen-robotics/microduck_rl',
        note: 'MuJoCo + PPO 训练与 ONNX 导出；训练需 CUDA GPU。',
        kind: '官方',
      },
      {
        label: '官方浏览器仿真',
        url: 'https://huggingface.co/spaces/pollen-robotics/microduck-simulator',
        note: '免费，打开网页就能玩；零成本先试。',
        kind: '官方',
      },
      {
        label: '官方产品页',
        url: 'https://pollen-robotics.com/microduck/',
        note: '功能、预购与发货信息；$399（税前运费另计）。',
        kind: '官方',
      },
      {
        label: '官方商店',
        url: 'https://store.pollen-robotics.com/products/microduck',
        note: '下单与库存以商店页面为准（部分网络环境可能限流）。',
        kind: '官方',
      },
      {
        label: 'RPI Robot HAT 工程',
        url: 'https://github.com/pollen-robotics/elec_RPI_Robot_HAT',
        note: '官方完整开源的 HAT：KiCad 工程与生产文件（Apache-2.0）。',
        kind: '硬件',
      },
    ],
  },
  {
    id: 'community',
    title: '其他路线与社区',
    en: 'OTHER ROUTES & COMMUNITY',
    accent: 'orange',
    blurb: 'XL330、S288 与社区扩展；先看别人的边界，再决定要不要跟。',
    links: [
      {
        label: 'Fanduck（超能花钱鸭）',
        url: 'https://github.com/7757/fanduck',
        note: 'XL330 复刻资料包 + 实机照片视频；maker-20260916 资料版本。',
        kind: '社区',
      },
      {
        label: 'Fanduck 官网',
        url: 'https://duck.fandcode.com/',
        note: '资料下载入口与项目更新。',
        kind: '社区',
      },
      {
        label: 'Microduck-S288',
        url: 'https://github.com/Qiaozhi012/microduck-s288',
        note: 'S288 免画板路线：训练、部署、预训练 ONNX 与五篇教程。',
        kind: '社区',
      },
      {
        label: 'S288 安装教程',
        url: 'https://github.com/Qiaozhi012/microduck-s288/blob/main/docs/BUILD_GUIDE.md',
        note: '电脑 USB 编号 → 接线测试 → 组装 → 整机通信复测 → Pi 与 IMU。',
        kind: '文档',
      },
      {
        label: 'Awesome Microduck',
        url: 'https://github.com/joeynyc/awesome-microduck',
        note: '社区项目索引；找工具、改装与训练参考。',
        kind: '索引',
      },
      {
        label: 'Microduck 配色工作室',
        url: 'https://lathamz.github.io/microduck-color-studio/',
        note: '打印前在网页里给 70 个零件上色，按库存推荐配色，导出 3MF（LathamZ）。',
        kind: '工具',
      },
      {
        label: 'Microduck-kissqy',
        url: 'https://github.com/kissqy/Microduck-kissqy',
        note: '飞特 HD1910 的训练流程与控制实现参考（kissqy）。',
        kind: '参考',
      },
    ],
  },
  {
    id: 'tools',
    title: '工具与环境',
    en: 'TOOLS & ENVIRONMENT',
    accent: 'blue',
    blurb: '烧卡、查资料、反馈问题；这些链接不解决装配，但能少卡半天。',
    links: [
      {
        label: 'balenaEtcher',
        url: 'https://etcher.balena.io/',
        note: '烧录 .img.xz（不用解压）；也可用 Rufus 或 Raspberry Pi Imager 自定义镜像。',
        kind: '工具',
      },
      {
        label: 'Radxa ZERO 3 官方文档',
        url: 'https://docs.radxa.com/en/zero/zero3',
        note: '主板硬件设计、系统与下载资料。',
        kind: '文档',
      },
      {
        label: '飞特官网资料站',
        url: 'http://doc.feetech.cn/',
        note: '飞特 FD 调试软件与产品资料（HTTP 站点）；HD-1910 波特率 1 Mbps。',
        kind: '工具',
      },
      {
        label: '复刻主仓 Issues',
        url: 'https://github.com/fanhao375/microduck-replica/issues',
        note: '遇到资料错误或链接失效，优先向原始仓库反馈。',
        kind: '社区',
      },
    ],
  },
]

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */

export const faqGroups = [
  { id: 'decide', label: '先做决定', en: 'DECIDE' },
  { id: 'hardware', label: '硬件与打印', en: 'HARDWARE & PRINT' },
  { id: 'software', label: '软件与首跑', en: 'SOFTWARE & FIRST RUN' },
  { id: 'license', label: '许可与边界', en: 'LICENSE & LIMITS' },
]

export const faqs = [
  {
    id: 'official-relation',
    group: 'decide',
    q: '这本手册是官方的吗？跟 Pollen Robotics 是什么关系？',
    a: [
      '不是官方文档。本手册由爱好者独立整理，与 Pollen Robotics、Hugging Face、fanhao375、机械行者Robo 及其他项目作者均无隶属关系，也未获其背书。',
      '官方开源了软件（Apache-2.0）与 RPI Robot HAT，但没有发布完整整机 BOM、可编辑机械 CAD 与 imu_to_dxl 板工程，也明确不希望媒体称其为 “open-source hardware”。因此市面上的“手搓”都是社区逆向 / 复刻，不是官方套件。',
      '本手册若有出入，请以原始仓库与官方页面为准。',
    ],
  },
  {
    id: 'beginner',
    group: 'decide',
    q: '我完全没经验，能装吗？要多久？',
    a: [
      '能，但有门槛：你需要会看说明书、拧螺丝，并做一点基础焊接（香蕉板 → HUB 电源线）。不需要自己画 PCB 或做 SMT，板卡可以买成品或拼团。',
      '建议按九个阶段（00–08）走：先看懂 → 选路线 → 采购 → 打印装配 → 接线 → 烧录标定首跑 → 遇到问题查翻车急救。第一次预留 3–5 个周末，实际往往更慢。',
      '如果你完全不想碰电烙铁，看“不想焊接 / 不想画板”那一条。',
    ],
  },
  {
    id: 'cost',
    group: 'decide',
    q: '手搓一套到底多少钱？',
    a: [
      '飞特线：BOM 原表合计 ¥2,969.23（2026-11-02 版，33 项打印件 + 23 项外购件），含 15 颗飞特 HD-1910M 共 ¥1,800、整套打印件 ¥139、盖世小鸡手柄 ¥72。',
      '这个数不含 NP-F550 充电器、螺纹胶、工具、运费与试错补件；建议预算再留 10–15% 余量。',
      'XL330 路线：舵机约 $359–629，加上打样、贴片、板件与工具，估算 $600–1,000+；S288 没有确定总价（BOM 多处 TODO），不要按确定数做预算。官方成品为 $399（税前运费另计）。价格都会变，下单前核对原始资料。',
    ],
  },
  {
    id: 'no-solder',
    group: 'decide',
    q: '不想焊接、不想画板，选哪条？',
    a: [
      '飞特线仍需焊香蕉板 → HUB J3 的电源线（红 +BATT、黑 GND），但板卡不用自己画、不用做 SMT，可以买成品或拼团。',
      'S288 路线不用画 PCB、不用焊电路，零件多为市售；代价是 BOM 与装配细节仍在补、真机验证范围有限，需要你跟着项目一起补细节。',
      '完全不想动手：直接看官方成品 $399，或先用官方浏览器仿真玩五分钟。',
    ],
  },
  {
    id: 'official-buy',
    group: 'decide',
    q: '官方成品现在能买吗？什么时候发货？',
    a: [
      '官方整机于 2026-08-27 开启预购，价格 $399（税前运费），首批预计 2026 年圣诞前发货；具体库存、税费与发货排期以官网和商店页面为准。',
      '它是成品，不是 DIY 套件：官方没有发布完整整机 BOM、可编辑 CAD 和 imu_to_dxl 板工程。想“手搓”的话，成品不提供图纸；想玩官方硬件与策略，也可以看 XL330 路线。',
    ],
    links: [
      { label: '官方产品页', url: 'https://pollen-robotics.com/microduck/' },
      { label: '官方商店', url: 'https://store.pollen-robotics.com/products/microduck' },
    ],
  },
  {
    id: 'mix-parts',
    group: 'hardware',
    q: '飞特版和 XL330 的打印件、舵机线、零件能混用吗？',
    a: [
      '不能。两款舵机外形接近，但 HD-1910 舵盘凸出、XL330 凹进去，8 个配合件都改了；两种线间距也不同（2.0 mm vs 2.5 mm），脚序相反。',
      'XL330 版目前没有整套 3MF，需要从 v1.1 SolidWorks（57 个文件）导出 STL 再切片；飞特版有 12-15 版 5 盘 3MF。先确定舵机版本，再打、再买。',
    ],
  },
  {
    id: 'no-printer',
    group: 'hardware',
    q: '没有 3D 打印机怎么办？',
    a: [
      '可以找代打、打印农场或群友；BOM 原表里整套打印件的记录价是 ¥139。',
      '材料不是全 PLA：PETG 灰、PLA 橙 / 黄 / 白、TPU 95A 黄脚底；软嘴顶部与软下巴 BOM 建议 TPU，合体轮胎（轮滑选装）也要 TPU。',
      '先核对版本（飞特 12-15 版 3MF），再逐盘核对耗材与打印机预设；打印件与 CAD 源文件都在 CAD 仓库。',
    ],
  },
  {
    id: 'missing-tools',
    group: 'hardware',
    q: '有哪些东西是 BOM 里没有、但最好提前准备的？',
    a: [
      'NP-F550 充电器、螺纹胶、十字 / 内六角螺丝刀、镊子、万用表、热缩管与足够粗的电源线；以及备用 TF 卡、运费和补件预算。',
      'BOM 原表还缺 HUB 分线板与结构金属件的类别与数量（价格已计入合计），采购前按原表逐项核对。',
    ],
  },
  {
    id: 'versions',
    group: 'software',
    q: '镜像和软件现在是什么版本？新卡、旧卡分别怎么更新？',
    a: [
      '截至 2026-12-15：最新正式软件是 2026.12.9（2026-12-11 发布，新增手柄逐键改键与 13 个官方情绪，需配套驱动 control.69）；2026.12.3 是 12 月初版本（新增追激光）。',
      '1104 整卡镜像发布页现标明预装软件 2026.12.9：新卡下载镜像、核对 SHA-256 后烧录即可。已有 1104 卡在 Studio → 设置 → 软件更新里检查并安装新版；仍在使用原版 1104 的卡，首次在线升级前先按“原卡准备说明”处理。',
    ],
    links: [
      { label: '2026.12.9 发布页', url: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-software-v2026.12.9' },
      { label: '1104 镜像发布页', url: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-replica-image-20261104' },
    ],
  },
  {
    id: 'wifi',
    group: 'software',
    q: '第一次配网 / Studio 打不开怎么办？',
    a: [
      '首次开机约 3 分钟，会开热点 Microduck-xxxx，密码 microduck；手机连上后打开 http://10.42.0.1:8000/ 。提示“无法上网”时选保持连接，安卓手机关掉移动数据再试。',
      '配网后热点消失是正常的：Windows 用 http://duck-xxxx:8000/，苹果手机 / Mac 用 http://duck-xxxx.local:8000/，安卓或都打不开就去路由器找 IP。开着 Clash 等代理时 .local 可能报 502，Windows 改用不带 .local 的地址或 IP；TUN 模式把局域网设直连。',
      '热点密码是公开的，Studio 默认没有登录密码；出门演示前记得在 Studio「更多」页设置登录密码。',
    ],
    links: [
      { label: '烧录和第一次使用', url: 'https://github.com/fanhao375/microduck-replica/blob/master/software/image/%E7%83%A7%E5%BD%95%E5%92%8C%E7%AC%AC%E4%B8%80%E6%AC%A1%E4%BD%BF%E7%94%A8.md' },
    ],
  },
  {
    id: 'can-it-walk',
    group: 'software',
    q: '它一定能走吗？能像官方一样翻、跳、捡东西吗？',
    a: [
      '飞特线已有实机验证：站立、行走、前滚翻后起身、倒立、跳跃；镜像自带走路、前滚翻、踢、捡、坐站等策略，动作广场另有 10 个可导入动作。',
      '但“有人跑通”不等于“每一只都一样”：装配精度、舵机零位、IMU 方向、供电与地面都会影响表现。自训走路策略目前尚无本机实测通过的记录；本手册不承诺你一定能复现某个动作。',
    ],
  },
  {
    id: 'training',
    group: 'software',
    q: '自己训练走路策略难吗？',
    a: [
      '官方 microduck_rl 需要 CUDA GPU；官方 README 称约 1–2 小时可训出可用步态（4096 envs）。',
      '飞特复刻的训练目录目前是接入基线，尚无本机实测通过的走路策略；Microduck Training Studio 已完成短试跑、评估回放与 ONNX 导出的链路验证，长训练与自训策略真机验证仍待完成。',
      '建议先跑通镜像自带策略，再考虑自训。S288 有训练教程、六项任务配置与预训练 ONNX，但真机范围有限，预训练对应的是原行走基线。',
    ],
  },
  {
    id: 'commercial',
    group: 'license',
    q: '镜像、模型、图纸能商用或转卖吗？',
    a: [
      '飞特复刻镜像与模型仅限个人学习 / 非商业复刻：不得随 HAT、整机、套件等产品预装或分发，不要卖烧好的卡，也不能用于收费服务。',
      '飞特 CAD、图纸与文档为 CC BY-NC-SA 4.0（机械行者Robo）；代码以 Apache-2.0 为主；官方 microduck 代码为 Apache-2.0；Fanduck 的模型与衍生件沿用 CC BY-NC-SA；S288 仓库包含多来源资源，需同时查看 NOTICE 与 THIRD_PARTY_NOTICES。',
      '想商用，请直接联系对应原作者取得授权；本手册不构成法律意见。',
    ],
  },
  {
    id: 'broken-links',
    group: 'license',
    q: '链接失效 / 内容有误怎么办？',
    a: [
      '本手册资料版为 2026-12-15，所有外链均在当天核对可访问；但 GitHub 仓库、淘宝链接、拼团与群二维码都会变，以原始仓库当前内容为准。',
      '发现资料错误或链接失效，优先到原始仓库的 Issues 反馈；本手册是独立整理，不提供官方支持，也不代表原作者。',
    ],
    links: [
      { label: '复刻主仓 Issues', url: 'https://github.com/fanhao375/microduck-replica/issues' },
      { label: 'CAD 仓库 Issues', url: 'https://github.com/fanhao375/microduck-replica-cad/issues' },
    ],
  },
]

/* ------------------------------------------------------------------ */
/*  Credits                                                            */
/* ------------------------------------------------------------------ */

export const credits = [
  {
    id: 'pollen',
    role: '原作与上游',
    name: 'Pollen Robotics · Hugging Face',
    en: 'ORIGINAL PROJECT',
    accent: 'ink',
    contribution:
      'MicroDuck 的设计、官方软件 microduck、训练框架 microduck_rl、浏览器仿真与官方成品。官方软件与训练代码以 Apache-2.0 开源，3D 模型沿用 CC BY-NC-SA。',
    links: [
      { label: '官方软件仓库', url: 'https://github.com/pollen-robotics/microduck' },
      { label: '官方训练', url: 'https://github.com/pollen-robotics/microduck_rl' },
    ],
  },
  {
    id: 'fanhao',
    role: '飞特复刻主仓',
    name: 'fanhao375 与鸭友贡献者',
    en: 'FEETECH REPLICA',
    accent: 'yellow',
    contribution:
      '整机复刻、镜像、Studio 网页中控、硬件工程、训练平台、文档与踩坑记录。代码以 Apache-2.0 为主，文档与原创素材 CC BY-NC-SA 4.0，镜像 / 模型个人非商业。',
    links: [
      { label: '复刻主仓库', url: 'https://github.com/fanhao375/microduck-replica' },
      { label: 'NOTICE', url: 'https://github.com/fanhao375/microduck-replica/blob/master/NOTICE.md' },
    ],
  },
  {
    id: 'robotics',
    role: 'CAD · 打印 · 装配书',
    name: '机械行者Robo',
    en: 'CAD & MANUAL',
    accent: 'orange',
    contribution:
      '飞特与 XL330 两版可编辑 SolidWorks、3MF 打印工程、24 页安装指导书、装配 BOM、组件图与 12 集 B 站装配视频。图纸与说明书著作权归机械行者Robo，按 CC BY-NC-SA 4.0 发布。',
    links: [
      { label: 'CAD 仓库', url: 'https://github.com/fanhao375/microduck-replica-cad' },
      { label: 'B 站 · 机械行者Robo', url: 'https://space.bilibili.com/312747174' },
    ],
  },
  {
    id: 'contributors',
    role: '鸭友贡献',
    name: '复刻主仓的社区贡献者',
    en: 'COMMUNITY CONTRIBUTORS',
    accent: 'teal',
    contribution:
      'Rust 版飞特舵机测试工具（@yoyojacky）、IMU 小板固件与姿态调试台（@Abo1ish）、手机中控与离线语音（@yansis2026）、Cubie A7Z / 香橙派主板适配（@Liangjin5437）、Studio 语音 / 标定 / 维护功能（@wwwgrass），以及 Radxa Zero 3W V1.12J 的启动方案（微信群鸭友）。',
    links: [
      { label: '复刻主仓 README · 鸭友贡献', url: 'https://github.com/fanhao375/microduck-replica' },
    ],
  },
  {
    id: 'fanduck',
    role: 'XL330 复刻参考',
    name: '7757 · Fanduck（超能花钱鸭）',
    en: 'FANDUCK',
    accent: 'teal',
    contribution:
      'XL330 复刻资料包（maker-20260916）：物料清单、打印文件、板件制造资料、制作工具源码与 3D 姿态工作台；另公开 DCHUB v1.1 分线板设计。机械模型与衍生件沿用 CC BY-NC-SA。',
    links: [
      { label: 'Fanduck 仓库', url: 'https://github.com/7757/fanduck' },
      { label: 'Fanduck 官网', url: 'https://duck.fandcode.com/' },
    ],
  },
  {
    id: 's288',
    role: 'S288 路线',
    name: 'Qiaozhi012 · Microduck-S288',
    en: 'S288',
    accent: 'orange',
    contribution:
      'S288 免画板路线的训练代码、六项任务配置、部署程序、预训练 ONNX、五篇教程与整机实物记录。',
    links: [{ label: 'S288 仓库', url: 'https://github.com/Qiaozhi012/microduck-s288' }],
  },
  {
    id: 'community',
    role: '社区索引与扩展',
    name: 'joeynyc 与各社区项目作者',
    en: 'COMMUNITY INDEX',
    accent: 'blue',
    contribution:
      'Awesome Microduck 社区索引（joeynyc）；Microduck 配色工作室（LathamZ）；Microduck-kissqy 训练流程与控制参考（kissqy）；以及复刻主仓 README 中列出的结构改进、工具与分析项目。',
    links: [
      { label: 'Awesome Microduck', url: 'https://github.com/joeynyc/awesome-microduck' },
      { label: '配色工作室', url: 'https://github.com/LathamZ/microduck-color-studio' },
      { label: 'Microduck-kissqy', url: 'https://github.com/kissqy/Microduck-kissqy' },
    ],
  },
  {
    id: 'handbook',
    role: '本手册',
    name: '微鸭手搓手册 · 独立整理',
    en: 'THIS HANDBOOK',
    accent: 'ink',
    contribution:
      '页面结构、中文整理、路线对比、翻车急救与资料核对由本手册独立完成；所有事实、图纸、代码与链接归原作者与项目所有。资料版 2026-12-15，非官方文档。',
    links: [],
  },
]

/* ------------------------------------------------------------------ */
/*  Licenses                                                           */
/* ------------------------------------------------------------------ */

export const licenses = [
  {
    id: 'official-software',
    subject: '官方 microduck 软件',
    license: 'Apache-2.0',
    tone: 'open',
    note: '官方运行时、固件与工具；复用 / 修改 / 分发需保留许可与声明。',
    link: {
      label: 'LICENSE',
      url: 'https://github.com/pollen-robotics/microduck/blob/main/LICENSE',
    },
  },
  {
    id: 'official-rl',
    subject: '官方 microduck_rl',
    license: '代码 Apache-2.0 · 3D 模型 CC BY-NC-SA',
    tone: 'mixed',
    note: '训练代码、工具与文档保留 Apache-2.0；训练目录内 3D 模型 / 网格沿用上游 CC BY-NC-SA。',
    link: {
      label: 'microduck_rl',
      url: 'https://github.com/pollen-robotics/microduck_rl',
    },
  },
  {
    id: 'hat',
    subject: 'RPI Robot HAT',
    license: 'Apache-2.0',
    tone: 'open',
    note: '官方完整开源：KiCad 工程与生产打样文件；是官方唯一完整开源的板卡。',
    link: {
      label: 'elec_RPI_Robot_HAT',
      url: 'https://github.com/pollen-robotics/elec_RPI_Robot_HAT',
    },
  },
  {
    id: 'cad-docs',
    subject: '飞特 / XL330 CAD、图纸与说明书',
    license: 'CC BY-NC-SA 4.0',
    tone: 'nc',
    note: '署名 · 非商业性使用 · 相同方式共享；著作权归机械行者Robo；转载与二次分发请保留署名。',
    link: {
      label: '许可说明',
      url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh',
    },
  },
  {
    id: 'replica-code',
    subject: '飞特复刻代码',
    license: 'Apache-2.0（为主）',
    tone: 'open',
    note: 'scripts、Studio 代码、镜像脚本、训练代码等；部分第三方工具按各自许可（如 Rufus GPL-3.0-or-later、飞特 FD MIT）。',
    link: {
      label: 'NOTICE',
      url: 'https://github.com/fanhao375/microduck-replica/blob/master/NOTICE.md',
    },
  },
  {
    id: 'replica-docs',
    subject: '飞特复刻文档与原创素材',
    license: 'CC BY-NC-SA 4.0',
    tone: 'nc',
    note: 'docs/*.md、构建照片、封面与预览图等；训练目录内的 Apache 文档不受此许可覆盖。',
    link: {
      label: 'NOTICE',
      url: 'https://github.com/fanhao375/microduck-replica/blob/master/NOTICE.md',
    },
  },
  {
    id: 'image-models',
    subject: '复刻镜像与内置模型',
    license: '个人非商业许可',
    tone: 'personal',
    note: '仅供个人学习与非商业复刻；不得随 HAT、整机、套件等产品预装或分发，不要卖烧好的卡，也不能用于收费服务。各组件许可见镜像内 /usr/share/doc/microduck/ 与发布页。',
    link: {
      label: '镜像发布页',
      url: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-replica-image-20261104',
    },
  },
  {
    id: 'fanduck-license',
    subject: 'Fanduck 资料包',
    license: 'CC BY-NC-SA（模型与衍生件）',
    tone: 'nc',
    note: '机械模型及衍生件沿用上游 CC BY-NC-SA；软件许可不能覆盖模型的商业使用；项目不代表完整开源硬件。',
    link: {
      label: 'LICENSES.md',
      url: 'https://github.com/7757/fanduck/blob/main/LICENSES.md',
    },
  },
  {
    id: 's288-license',
    subject: 'Microduck-S288',
    license: 'Apache-2.0 为主 · 含多来源资源',
    tone: 'mixed',
    note: '仓库包含不同来源的代码与资源；使用和再发布时请同时查看 NOTICE 与 THIRD_PARTY_NOTICES。',
    link: {
      label: 'S288 NOTICE',
      url: 'https://github.com/Qiaozhi012/microduck-s288/blob/main/NOTICE.md',
    },
  },
  {
    id: 'handbook-license',
    subject: '本手册的原创文字与页面',
    license: '独立整理 · 引用内容归原作者',
    tone: 'handbook',
    note: '本手册为独立整理，非官方文档。引用的事实、图纸、代码与链接归原作者与项目所有；转载请注明来源并保留原始项目署名，不得暗示官方背书；商业使用请联系相关原作者。',
    link: null,
  },
]

export const trademarkNote =
  'MicroDuck 是 Pollen Robotics 的商业产品；FEETECH（飞特）、Unitree（宇树）、Radxa、Raspberry Pi 等名称与商标归各自所有者。本手册与上述公司及项目均无隶属关系，未获其背书。'
