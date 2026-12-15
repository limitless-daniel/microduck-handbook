// Route comparison data — Curator.
// Facts are cross-checked on 2026-12-15 against research/brief.md and the upstream
// repositories (fanhao375/microduck-replica, fanhao375/microduck-replica-cad,
// pollen-robotics/microduck, 7757/fanduck, Qiaozhi012/microduck-s288).
// See research/content-notes.md for the verification log.
//
// Kept compatible with the homepage: `routes` and `budgetBreakdown` keep their
// original export names and field names. Extra fields are additive.

export const BUDGET_TOTAL = 2969.23
export const PRICES_AS_OF = '2026-11-02'
export const CONTENT_AS_OF = '2026-12-15'

export const routes = [
  {
    id: 'feitech',
    name: '飞特 HD-1910 复刻',
    en: 'FEETECH REPLICA',
    badge: '推荐 · 中文资料最全',
    recommended: true,
    cost: '¥2,969',
    costNote: 'BOM 原表合计 · 2026-11-02；不含工具、充电器与运费',
    time: '3–5 个周末',
    timeNote: '估算 · 首次建议按更慢准备',
    difficulty: 3,
    difficultyLabel: '中等',
    hardware: '飞特 HD-1910M ×15 + Radxa ZERO 3W + HAT',
    summary:
      '中文社区最完整的复刻线：33 项打印件 + 23 项外购件的 BOM、12 月 15 日版 3MF、24 页装配指导书、12 集视频、专供镜像与 Studio 网页中控。已有实机验证站立、行走、前滚翻后起身、倒立和跳跃。',
    pros: [
      '中文资料成套：主仓 + CAD + BOM + 视频 + 3D 接线 + 首次使用指南',
      '12-15 版 3MF 已排好 5 盘，BOM 精确到 33 项打印件 + 23 项外购件',
      '专供镜像 20261104（预装 2026.12.9）+ Studio 中控，浏览器里完成标定与首跑',
      '已有实机验证：站立、行走、前滚翻后起身、倒立、跳跃（2026-12-07 展示）',
    ],
    cons: [
      '第三方复刻，不是官方设计；与 Pollen Robotics 无隶属关系',
      '需要基础焊接（香蕉板 → HUB 电源线），零件多、装配要耐心',
      '版本更新快（3MF / 软件 / 镜像 / BOM），要成套核对日期',
      '自训策略尚无本机实测通过的走路策略；请先跑通镜像自带策略',
    ],
    bestFor: '第一次手搓、预算约 ¥3k、希望有人把坑踩过一遍，且不排斥基础焊接',
    notFor: '只想要官方原版硬件、拒绝焊接，或不想花时间拧螺丝的人',
    links: [
      { label: '复刻主仓库', url: 'https://github.com/fanhao375/microduck-replica' },
      { label: 'CAD 与 3D 打印资料', url: 'https://github.com/fanhao375/microduck-replica-cad' },
      { label: '在线 BOM', url: 'https://github.com/fanhao375/microduck-replica/blob/master/BOM/README.md' },
      { label: '3D 接线图', url: 'https://fanhao375.github.io/microduck-replica/wiring3d/' },
      { label: '烧录和第一次使用', url: 'https://github.com/fanhao375/microduck-replica/blob/master/software/image/%E7%83%A7%E5%BD%95%E5%92%8C%E7%AC%AC%E4%B8%80%E6%AC%A1%E4%BD%BF%E7%94%A8.md' },
      { label: '24 页装配指导书 PDF', url: 'https://github.com/fanhao375/microduck-replica/raw/refs/heads/master/docs/MicroDuck-Installation-Guide.pdf' },
    ],
    accent: 'yellow',
    keyFacts: [
      { label: '舵机', value: '飞特 HD-1910M ×15' },
      { label: '主控', value: 'Radxa ZERO 3W' },
      { label: '打印件', value: '33 项 · 12-15 版 3MF（5 盘）' },
      { label: '外购件', value: '23 项 · BOM 合计 ¥2,969.23' },
      { label: '镜像', value: '20261104 · 预装软件 2026.12.9' },
      { label: '总线', value: '1 Mbps TTL · 半双工' },
    ],
    verified:
      '实机已验证：站立、行走、前滚翻后起身、倒立、跳跃（2026-12-07 展示）；第三只鸭子完整跑通烧卡 → 配网 → 标定 → 手柄 → 急停 → 行走。',
    watch:
      '需要基础焊接；BOM 不含 NP-F550 充电器、螺纹胶与工具；淘宝价格波动大，下单前核对原表。',
    nextHref: '#/guide',
    nextLabel: '从第 0 阶段开始',
  },
  {
    id: 'xl330',
    name: '官方 XL330 路线',
    en: 'OFFICIAL XL330',
    badge: '硬核原版',
    recommended: false,
    cost: '$600–1,000+',
    costNote: '估算区间 · 15 颗 XL330 约 $359–629，不含工具与打板',
    time: '变量很大',
    timeNote: '估算 · 打板、SMT、选型都是变量',
    difficulty: 5,
    difficultyLabel: '硬核',
    hardware: 'Dynamixel XL330-M288-T ×15 + Radxa Zero 3W + 官方 RPI Robot HAT（自打样）',
    summary:
      '按官方公开软件与逆向资料复刻原版硬件：XL330 舵机、官方 RPI Robot HAT、自绘或替代 imu_to_dxl 板，目标是运行上游运行时与官方 10 个 ONNX 策略。',
    pros: [
      '最接近官方设计与软件栈，可玩官方运行时与官方 ONNX 策略',
      '官方 RPI Robot HAT 已完整开源（含 KiCad 工程与生产文件），可自行打样',
      '有 Fanduck 等复刻资料包与社区经验可参考',
    ],
    cons: [
      '15 颗 XL330 的舵机钱就接近甚至超过官方整机 $399',
      'HAT 需 4 层板打样 + SMT；imu_to_dxl 板官方未公开，需自绘或找替代',
      '官方未发布整机 BOM、可编辑机械 CAD 与装配文档；XL330 无整套 3MF',
      '上游给 XL330 的供电是 6.6–8.2 V，高于额定 3.7–6.0 V，复刻需知晓超压风险',
    ],
    bestFor: '已有舵机 / 电子经验，明确想玩官方固件与策略，且接受打样、贴片和较长调试周期',
    notFor: '第一次手搓、预算敏感、想快点做出一只，或不想碰 PCB 的人',
    links: [
      { label: '官方软件仓库', url: 'https://github.com/pollen-robotics/microduck' },
      { label: '官方训练 microduck_rl', url: 'https://github.com/pollen-robotics/microduck_rl' },
      { label: '官方 RPI Robot HAT 工程', url: 'https://github.com/pollen-robotics/elec_RPI_Robot_HAT' },
      { label: 'Fanduck XL330 资料包', url: 'https://github.com/7757/fanduck' },
      { label: 'XL330 CAD v1.1 源文件', url: 'https://github.com/fanhao375/microduck-replica-cad/releases/tag/v1.1' },
    ],
    accent: 'teal',
    keyFacts: [
      { label: '舵机', value: 'Dynamixel XL330-M288-T ×15' },
      { label: '主控', value: 'Radxa Zero 3W' },
      { label: '板卡', value: '官方 RPI Robot HAT（打样）+ 自制 / 替代 IMU 板' },
      { label: '打印', value: 'XL330 v1.1 · 57 个 SolidWorks（无整套 3MF）' },
      { label: '软件', value: '官方运行时 + 官方 10 个 ONNX 策略' },
      { label: '紧固件', value: '约 325 颗 · 14 个轴承' },
    ],
    verified:
      '官方成品与官方软件栈已验证；本手册没有 XL330 复刻的实机数据。社区项目 Fanduck 公开了实拍与制作资料，具体验证范围以其仓库为准。',
    watch:
      '官方未公开整机 BOM / CAD / imu_to_dxl；打板 + SMT + 选型是主要风险；超压供电需自行评估。',
    nextHref: 'https://github.com/7757/fanduck',
    nextLabel: '先读 Fanduck 资料包',
    nextExternal: true,
  },
  {
    id: 's288',
    name: 'S288 免画板路线',
    en: 'S288 ALTERNATIVE',
    badge: '新路线 · 资料完善中',
    recommended: false,
    cost: '待作者补全',
    costNote: 'BOM 多处仍是 TODO · 不要按确定总价做预算',
    time: '观望 / 有经验再上',
    timeNote: '资料持续更新 · 先读安装篇再决定',
    difficulty: 4,
    difficultyLabel: '偏高',
    hardware: '宇树 S288 ×15 + Raspberry Pi Zero 2 W + 宇树 USB 电机通信板',
    summary:
      '用市售 S288 舵机、宇树 USB 电机通信板与 Pi Zero 2 W 替代自制板卡，不用画 PCB、不用焊电路；训练代码、部署程序与预训练 ONNX 已开放，但采购清单和装配细节仍在补齐。',
    pros: [
      '不用画 PCB、不用焊电路，零件多为市售产品',
      '训练代码、六项任务配置、部署程序与预训练 ONNX 已公开',
      '没有 HAT 与总线 IMU 小板，电控链路更“插线即用”',
    ],
    cons: [
      'BOM 多处 TODO，接线针脚、板卡型号与装配细节仍在补',
      '默认 6 Mbps 与官方建议的 4 Mbps 不同，需要改配置或分支',
      '资料较新、真机验证范围有限，踩坑参考少',
      '预训练 ONNX 对应原行走基线，与当前六项训练不是同一套',
      '没有确定总价，不能按一份“买齐清单”做预算',
    ],
    bestFor: '有电子 / 机器人经验，接受“跟着进行中的项目一起折腾”，愿意自己补细节的人',
    notFor: '希望照着一份成熟清单一次买齐、第一次手搓，或需要确定预算与工期的人',
    links: [
      { label: 'Microduck-S288 仓库', url: 'https://github.com/Qiaozhi012/microduck-s288' },
      { label: '安装教程 BUILD_GUIDE', url: 'https://github.com/Qiaozhi012/microduck-s288/blob/main/docs/BUILD_GUIDE.md' },
      { label: '训练教程 TRAIN_GUIDE', url: 'https://github.com/Qiaozhi012/microduck-s288/blob/main/docs/TRAIN_GUIDE.md' },
      { label: '部署教程 07-deployment', url: 'https://github.com/Qiaozhi012/microduck-s288/blob/main/docs/07-deployment.md' },
      { label: '选型思路 DESIGN_GUIDE', url: 'https://github.com/Qiaozhi012/microduck-s288/blob/main/docs/DESIGN_GUIDE.md' },
    ],
    accent: 'orange',
    keyFacts: [
      { label: '舵机', value: '宇树 S288 ×15（14 个参与 RL + 1 个附加）' },
      { label: '主控', value: 'Raspberry Pi Zero 2 W' },
      { label: '通信', value: '宇树 USB 电机通信板（UniArm L1 同款）' },
      { label: 'IMU', value: 'LSM6DSV16X（I²C）' },
      { label: '供电', value: '3S 航模锂电 + 12V→5V 降压' },
      { label: '总线', value: '默认 6 Mbps · ID 0–14' },
    ],
    verified:
      '仓库已有整机实物、训练 / 部署主线与预训练 ONNX；README 明确装配细节、零位参考与完整复现记录仍在更新，真机范围有限。',
    watch:
      '仓库持续更新（2026-12-15 仍有提交）；BOM 与装配细节以仓库当前版本为准；本手册不给出 S288 的确定总价。',
    nextHref: '#/resources',
    nextLabel: '去资料库看 S288 入口',
  },
]

// Budget breakdown, reconciled to the original BOM total of ¥2,969.23.
// 1800 + 369 + 505.65 + 294.58 = 2969.23. The last two buckets are itemised in
// `budgetBreakdownNotes` so the homepage can show the exact composition.
export const budgetBreakdown = [
  { label: '15 颗舵机', value: 1800, color: 'var(--yellow)' },
  { label: '主控与存储', value: 369, color: 'var(--teal)' },
  { label: '电控 / 传感 / 电源', value: 505.65, color: 'var(--orange)' },
  { label: '机械 / 打印 / 手柄', value: 294.58, color: 'var(--blue)' },
]

export const budgetBreakdownNotes = {
  '15 颗舵机': '飞特 HD-1910M ×15，单价 120',
  '主控与存储': 'Radxa ZERO 3W 309 + 64GB TF 卡 60',
  '电控 / 传感 / 电源':
    'HAT 140、IMU 板 80、HUB 48、结构金属件 45、URT2 45、NP-F550 47、调试线 2、摄像头 46.8、ToF 49.5、扬声器 2.35',
  '机械 / 打印 / 手柄': '轴承 50.42、螺丝 17.16、防滑垫 16、整套打印件 139、手柄 72',
}

/* ------------------------------------------------------------------ */
/*  “30 秒选路线” quiz                                                  */
/*  Five possible outcomes: 3 DIY routes + official product + browser   */
/*  simulator. Each option adds scores to outcomes; the highest score   */
/*  wins, ties are broken by `tieBreak` order.                          */
/* ------------------------------------------------------------------ */

export const quiz = {
  kicker: '30-SECOND ROUTE PICKER',
  title: '30 秒选路线',
  intro:
    '三个问题，不注册、不保存、不推销。选完立刻给你一条推荐路线、理由，以及下一步该点哪里。',
  tieBreak: ['feitech', 's288', 'xl330', 'sim', 'official'],
  questions: [
    {
      id: 'goal',
      short: '目标',
      eyebrow: 'Q1 / GOAL',
      question: '你现在最想要的是什么？',
      helper: '先说想要的结果，后面的问题才有意义。',
      options: [
        {
          id: 'goal-try',
          label: '先免费看看它到底怎么动',
          hint: '零成本、零风险，玩五分钟再说',
          scores: { sim: 3, official: 1 },
        },
        {
          id: 'goal-own',
          label: '直接拥有一只，不想动手',
          hint: '把时间留给“玩”，而不是“装”',
          scores: { official: 3, sim: 1 },
        },
        {
          id: 'goal-build',
          label: '亲手装一只，最好有中文教程带着',
          hint: '愿意拧螺丝，也想少走弯路',
          scores: { feitech: 3, s288: 1 },
        },
        {
          id: 'goal-hardcore',
          label: '复刻官方原版硬件，玩上游固件和策略',
          hint: '要的是原汁原味，不是便宜',
          scores: { xl330: 3, s288: 1 },
        },
      ],
    },
    {
      id: 'budget',
      short: '预算',
      eyebrow: 'Q2 / BUDGET',
      question: '你愿意为这只鸭子花多少钱？',
      helper: '按“全部花出去”的口径估，包括工具和试错。',
      options: [
        {
          id: 'budget-zero',
          label: '0 元，先云养',
          hint: '还没决定要不要入坑',
          scores: { sim: 3 },
        },
        {
          id: 'budget-3k',
          label: '¥3,000 左右，能省则省',
          hint: '飞特版 BOM 原表是 ¥2,969.23',
          scores: { feitech: 3, official: 1 },
        },
        {
          id: 'budget-5k',
          label: '¥5,000 以上，只要东西对',
          hint: '愿意为原版硬件、打样和试错付费',
          scores: { xl330: 3, official: 1, feitech: 1 },
        },
        {
          id: 'budget-unknown',
          label: '还没算过，想先看真实花费',
          hint: '先看账，再决定走哪条路',
          scores: { feitech: 2, s288: 1, official: 1 },
        },
      ],
    },
    {
      id: 'hands',
      short: '动手意愿',
      eyebrow: 'Q3 / HANDS-ON',
      question: '你愿意动手到什么程度？',
      helper: '诚实一点：装到一半才发现不想焊，最亏。',
      options: [
        {
          id: 'hands-hardcore',
          label: '电路和代码都想碰，愿意打样、调试',
          hint: '会焊接、敢改板、能啃源码',
          scores: { xl330: 3, s288: 2 },
        },
        {
          id: 'hands-standard',
          label: '能拧螺丝、会基础焊接，想按成熟教程走',
          hint: '愿意学，但不想从零踩雷',
          scores: { feitech: 3 },
        },
        {
          id: 'hands-nopcb',
          label: '不想画 PCB，但愿意跟着进行中的项目折腾',
          hint: '接受资料还在补、细节自己核',
          scores: { s288: 4, xl330: 1 },
        },
        {
          id: 'hands-none',
          label: '最好别让我碰电烙铁',
          hint: '能买成品就买成品，能点网页就点网页',
          scores: { official: 3, sim: 2 },
        },
      ],
    },
  ],
  results: {
    feitech: {
      id: 'feitech',
      routeId: 'feitech',
      kind: 'route',
      kicker: '首推 · 中文资料最全',
      name: '飞特 HD-1910 复刻',
      en: 'FEETECH REPLICA',
      accent: 'yellow',
      verdict:
        '用 ¥2,969 的 BOM 和目前最完整的中文资料，把一只真能走的鸭子装出来。',
      reasons: [
        '你愿意动手，预算落在 ¥3k 左右——这条线的 BOM、3MF、镜像与教程刚好对齐。',
        '它有实机验证：站立、行走、前滚翻后起身、倒立、跳跃都有人跑通过，不必当第一批小白鼠。',
        '需要基础焊接（香蕉板 → HUB 电源线）和耐心；零件多、版本更新快，记得成套核对日期。',
      ],
      caveat:
        'BOM 是 2026-11-02 的采购记录，不含 NP-F550 充电器、螺纹胶、工具和运费；预算建议留 10–15% 余量。',
      next: [
        { label: '从第 0 阶段开始', href: '#/guide', primary: true },
        { label: '先看采购清单', href: '#/bom' },
        { label: '看三条路线对比', href: '#/routes?focus=compare' },
      ],
    },
    xl330: {
      id: 'xl330',
      routeId: 'xl330',
      kind: 'route',
      kicker: '硬核原版 · 给有经验的人',
      name: '官方 XL330 路线',
      en: 'OFFICIAL XL330',
      accent: 'teal',
      verdict:
        '给想把官方硬件和策略栈也一起复刻的人；这不是一条省钱路线。',
      reasons: [
        '你有电子 / 舵机经验，愿意打样、贴片、调总线，甚至自己画或改板。',
        '你想跑官方运行时与官方 10 个 ONNX 策略，而不只是“能走”。',
        '代价要说清楚：15 颗 XL330 约 $359–629，HAT 要打样贴片，imu_to_dxl 板官方没公开；总花费与调试时间都会明显高于买成品 $399。',
      ],
      caveat:
        '上游给 XL330 的供电是 6.6–8.2 V，高于额定 3.7–6.0 V；复刻需自行评估超压风险。',
      next: [
        { label: '看官方软件仓库', href: 'https://github.com/pollen-robotics/microduck', external: true, primary: true },
        { label: '看 Fanduck 资料包', href: 'https://github.com/7757/fanduck', external: true },
        { label: '对比三条路线', href: '#/routes?focus=compare' },
      ],
    },
    s288: {
      id: 's288',
      routeId: 's288',
      kind: 'route',
      kicker: '免画板 · 但要做好一起补作业的准备',
      name: 'S288 免画板路线',
      en: 'S288 ALTERNATIVE',
      accent: 'orange',
      verdict:
        '不用画 PCB、不用焊电路；代价是采购清单和装配细节还在补。',
      reasons: [
        '你不想碰 PCB，但愿意动手接线、改配置、跟进行中的项目。',
        '它的好处是零件多为市售，训练代码、部署程序与预训练 ONNX 都已公开。',
        '现在还不是“买齐照做”的阶段：BOM 多处 TODO，装配细节仍在补，默认 6 Mbps 要按 4 Mbps 的建议改配置。',
      ],
      caveat:
        '不要按确定总价做预算；先读仓库当前状态与安装篇（BUILD_GUIDE），再决定是否下单。',
      next: [
        { label: '读 S288 仓库与安装篇', href: 'https://github.com/Qiaozhi012/microduck-s288', external: true, primary: true },
        { label: '看安装教程', href: 'https://github.com/Qiaozhi012/microduck-s288/blob/main/docs/BUILD_GUIDE.md', external: true },
        { label: '对比三条路线', href: '#/routes?focus=compare' },
      ],
    },
    official: {
      id: 'official',
      routeId: 'official',
      kind: 'other',
      kicker: '零动手 · 直接拥有一只',
      name: '官方成品 MicroDuck',
      en: 'BUY THE REAL DUCK',
      accent: 'ink',
      verdict:
        '花 $399 直接拥有一只，把时间留给“玩”而不是“装”。',
      reasons: [
        '你更想要结果而不是过程，也不想折腾打印、焊接、标定。',
        '官方成品能直接玩到官方软件与策略；预购 $399（税前运费另计），首批预计 2026 圣诞前发货，以官网为准。',
        '它不是 DIY 套件：官方没有公开完整整机 BOM、可编辑 CAD 和 imu_to_dxl 板工程——想“手搓”的话，成品不提供图纸。',
      ],
      caveat: '发货排期、税费与运费以官方商店为准；如果之后又想手搓，欢迎回来看飞特线。',
      next: [
        { label: '去官方产品页', href: 'https://pollen-robotics.com/microduck/', external: true, primary: true },
        { label: '打开官方浏览器仿真', href: 'https://huggingface.co/spaces/pollen-robotics/microduck-simulator', external: true },
        { label: '看三条手搓路线', href: '#/routes?focus=routes' },
      ],
    },
    sim: {
      id: 'sim',
      routeId: 'sim',
      kind: 'other',
      kicker: '零成本 · 先玩五分钟',
      name: '官方浏览器仿真',
      en: 'PLAY IN THE BROWSER',
      accent: 'blue',
      verdict:
        '先零成本玩一玩，看它到底怎么动，再决定要不要入坑。',
      reasons: [
        '你现在只想先看看，不想马上花钱或占地方——这是最理性的第一步。',
        '官方 Hugging Face Space 打开网页就能玩，不用买舵机、不用打印。',
        '仿真不等于实机：手感、重心、供电、地面摩擦和装配误差，只有上真机才知道。',
      ],
      caveat: '玩完如果决定手搓，推荐从飞特线开始；想直接拥有就去看官方成品。',
      next: [
        { label: '打开官方浏览器仿真', href: 'https://huggingface.co/spaces/pollen-robotics/microduck-simulator', external: true, primary: true },
        { label: '看飞特路线详情', href: '#/routes?focus=route-feitech' },
        { label: '三条路线对比', href: '#/routes?focus=compare' },
      ],
    },
  },
}

/* ------------------------------------------------------------------ */
/*  Full comparison table                                              */
/* ------------------------------------------------------------------ */

export const comparison = {
  columns: [
    { id: 'feitech', label: '飞特 HD-1910 复刻', en: 'RECOMMENDED', accent: 'yellow', recommended: true },
    { id: 'xl330', label: '官方 XL330 路线', en: 'HARDCORE', accent: 'teal', recommended: false },
    { id: 's288', label: 'S288 免画板路线', en: 'IN PROGRESS', accent: 'orange', recommended: false },
  ],
  rows: [
    {
      id: 'cost',
      label: '价格口径',
      values: {
        feitech: '¥2,969.23 · BOM 原表合计（2026-11-02）',
        xl330: '$600–1,000+ · 估算，不含工具与打板',
        s288: '暂无确定总价 · BOM 多处 TODO',
      },
    },
    {
      id: 'servos',
      label: '15 颗舵机',
      values: {
        feitech: '飞特 HD-1910M',
        xl330: 'Dynamixel XL330-M288-T',
        s288: '宇树 S288',
      },
    },
    {
      id: 'brain',
      label: '主控',
      values: {
        feitech: 'Radxa ZERO 3W（1G / 2G 无 eMMC 均可）',
        xl330: 'Radxa Zero 3W',
        s288: 'Raspberry Pi Zero 2 W',
      },
    },
    {
      id: 'boards',
      label: '板卡与供电',
      values: {
        feitech: 'HAT（成品 / 拼团）+ 总线 IMU 小板 + HUB / 香蕉板',
        xl330: '官方 RPI Robot HAT（4 层板打样 + SMT）+ 自绘 / 替代 imu_to_dxl',
        s288: '宇树 USB 电机通信板 + LSM6DSV16X（I²C）+ 12V→5V 降压',
      },
    },
    {
      id: 'bus',
      label: '舵机总线',
      values: {
        feitech: '1 Mbps TTL 半双工；右腿 10–14 / 左腿 20–24 / 头颈 30–34 / IMU 200',
        xl330: '同官方 ID 分配；接口与寄存器以官方源码为准',
        s288: '默认 6 Mbps、ID 0–14；官方建议 15 电机 4 Mbps（3 并 5 串），需改配置',
      },
    },
    {
      id: 'print',
      label: '打印与 CAD',
      values: {
        feitech: '12-15 版 3MF（5 盘）+ SolidWorks v2.2（77 件 + 13 STEP）',
        xl330: 'XL330 v1.1 SolidWorks（57 件）；无整套 3MF，需导出 STL',
        s288: 'CAD / 打印资源经 Release 提供；仍在更新',
      },
    },
    {
      id: 'software',
      label: '软件与策略',
      values: {
        feitech: '专供镜像 20261104（预装 2026.12.9）+ Studio 中控；自训接入中',
        xl330: '官方运行时 + 官方 10 个 ONNX 策略；硬件对上可直接跑',
        s288: '训练代码、部署程序与预训练 ONNX；预训练对应原行走基线',
      },
    },
    {
      id: 'verified',
      label: '实机验证',
      values: {
        feitech: '站立、行走、前滚翻后起身、倒立、跳跃；第三只完整流程跑通',
        xl330: '官方成品已验证；社区复刻有 Fanduck 等实机参考',
        s288: '已有整机实物与训练 / 部署主线；真机范围有限、细节补齐中',
      },
    },
    {
      id: 'effort',
      label: '主要工作量',
      values: {
        feitech: '打印 + 装配 + 基础焊接 + 标定首跑',
        xl330: '选型 + 打板 / SMT + 逆向对齐 + 调试',
        s288: '补 BOM / 装配细节 + 改总线配置 + 训练 / 部署',
      },
    },
    {
      id: 'language',
      label: '资料语言',
      values: {
        feitech: '中文为主',
        xl330: '英文官方 + 中文社区',
        s288: '中文',
      },
    },
    {
      id: 'bestFor',
      label: '适合谁',
      values: {
        feitech: '第一次手搓、预算约 ¥3k、愿意基础焊接',
        xl330: '有电子 / 舵机经验、想玩官方固件与策略',
        s288: '有经验、愿意跟随进行中的项目',
      },
    },
    {
      id: 'risk',
      label: '最大风险',
      values: {
        feitech: '版本更新快；BOM 不含隐藏成本；自训非现成',
        xl330: '成本高、周期长；官方未公开 BOM / CAD / IMU 板；超压供电',
        s288: 'BOM 与装配细节未齐；不给总价；真机验证有限',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/*  Zero-build / reference options shown on the routes page            */
/* ------------------------------------------------------------------ */

export const otherOptions = [
  {
    id: 'official',
    name: '官方成品 MicroDuck',
    en: 'BUY THE REAL DUCK',
    badge: '不想手搓',
    price: '$399',
    priceNote: '2026-08-27 开启预购 · 税前运费另计 · 首批预计 2026 圣诞前发货',
    accent: 'ink',
    summary:
      'Pollen Robotics 的成品机器鸭。开箱即用，不用打印、焊接、标定，直接玩官方软件与策略。',
    goodFor: '想直接有一只、想支持原作者、想先看真实完成度',
    caveat:
      '不是 DIY 套件；官方没有发布完整整机 BOM、可编辑 CAD 与 imu_to_dxl 板工程。$399 不含税与运费，发货排期以官网 / 商店为准。',
    links: [
      { label: '官方产品页', url: 'https://pollen-robotics.com/microduck/' },
      { label: '官方商店', url: 'https://store.pollen-robotics.com/products/microduck' },
    ],
    action: {
      label: '去官网看看',
      href: 'https://pollen-robotics.com/microduck/',
      external: true,
    },
  },
  {
    id: 'sim',
    name: '官方浏览器仿真',
    en: 'PLAY IN THE BROWSER',
    badge: '零成本先试',
    price: '¥0',
    priceNote: '官方 Hugging Face Space · 打开网页就能玩',
    accent: 'blue',
    summary:
      '不用买舵机、不用打印，先在浏览器里看它走、坐、翻、捡。适合还没决定要不要入坑的人。',
    goodFor: '想先看真实动作、给孩子 / 朋友演示、确认自己是否真的想装一只',
    caveat: '仿真不等于实机：手感、重心、供电、地面摩擦与装配误差，只有上真机才知道。',
    links: [
      {
        label: '官方浏览器仿真',
        url: 'https://huggingface.co/spaces/pollen-robotics/microduck-simulator',
      },
    ],
    action: {
      label: '打开仿真玩五分钟',
      href: 'https://huggingface.co/spaces/pollen-robotics/microduck-simulator',
      external: true,
    },
  },
  {
    id: 'fanduck',
    name: 'Fanduck XL330 资料包',
    en: 'FANDUCK REFERENCE PACK',
    badge: 'XL330 参考',
    price: '公开资料',
    priceNote: '资料版本 maker-20260916 · 4 个 ZIP：物料打印 / 板件 / 工具 / 镜像工作台',
    accent: 'teal',
    summary:
      '一个已经复刻成功的 XL330 个人项目，公开了物料清单、打印文件、板件制造资料、工具源码与 3D 姿态工作台。走 XL330 路线前值得先读。',
    goodFor: '已经决定走 XL330 路线、想参考别人的板件与物料选择',
    caveat:
      '非官方复刻资料；机械模型与衍生件沿用 CC BY-NC-SA；DCHUB 是衍生设计、非官方 1:1 板，使用边界见其设计说明。',
    links: [
      { label: 'Fanduck 仓库', url: 'https://github.com/7757/fanduck' },
      { label: 'Fanduck 官网', url: 'https://duck.fandcode.com/' },
    ],
    action: {
      label: '看 Fanduck 资料',
      href: 'https://github.com/7757/fanduck',
      external: true,
    },
  },
]

/* ------------------------------------------------------------------ */
/*  Honest notes — the fine print the routes page must state plainly   */
/* ------------------------------------------------------------------ */

export const honesty = {
  kicker: 'THE FINE PRINT',
  title: '把丑话说在前面',
  lead:
    '这本手册是独立整理，不是官方文档，也不代表任何复刻项目。下面这些边界，比“哪条路线更强”更重要。',
  items: [
    {
      id: 'identity',
      num: '01',
      label: '身份',
      title: '不是官方文档，也没有官方背书',
      body:
        '本手册由爱好者独立整理，与 Pollen Robotics、Hugging Face、fanhao375、机械行者Robo 及其他项目作者均无隶属关系，也未获其背书。官方仓库、原始复刻仓库才是事实来源；本手册若有出入，以原始资料为准。',
    },
    {
      id: 'official-open',
      num: '02',
      label: '官方开源到哪',
      title: '官方开源了“大脑”和 HAT，没开源整机图纸',
      body:
        '官方软件仓库 pollen-robotics/microduck 以 Apache-2.0 开源，RPI Robot HAT 也完整开源（含 KiCad 与生产文件）。但官方没有发布完整整机 BOM、可编辑机械 CAD 与 imu_to_dxl 板工程，也明确不希望媒体称其为 “open-source hardware”。所以市面上的“手搓”都是社区逆向 / 复刻，不是官方套件。',
      links: [
        { label: '官方软件仓库', url: 'https://github.com/pollen-robotics/microduck' },
        { label: '官方 RPI Robot HAT', url: 'https://github.com/pollen-robotics/elec_RPI_Robot_HAT' },
      ],
    },
    {
      id: 'third-party',
      num: '03',
      label: '飞特线的来源',
      title: '主推荐是第三方复刻，图纸与文档有独立许可',
      body:
        '飞特线由 fanhao375 的复刻主仓与机械行者Robo 的 CAD 仓库共同维护。CAD、图纸与文档按 CC BY-NC-SA 4.0 发布（署名 · 非商业 · 相同方式共享）；代码以 Apache-2.0 为主；镜像与模型仅限个人非商业，不得卖烧好的卡或随收费产品分发。',
      links: [
        { label: 'CAD 仓库与许可声明', url: 'https://github.com/fanhao375/microduck-replica-cad' },
        { label: '复刻主仓 NOTICE', url: 'https://github.com/fanhao375/microduck-replica/blob/master/NOTICE.md' },
      ],
    },
    {
      id: 'prices',
      num: '04',
      label: '价格口径',
      title: '¥2,969.23 是一份采购记录，不是报价单',
      body:
        '飞特版 BOM 的 ¥2,969.23 是 2026-11-02 的原表合计：33 项打印件 + 23 项外购件，含 15 颗舵机 ¥1,800、整套打印件 ¥139、手柄 ¥72。淘宝价格波动大；NP-F550 充电器、螺纹胶、工具通常不在 BOM 内；XL330 是估算区间；S288 没有确定总价。',
    },
    {
      id: 'verified',
      num: '05',
      label: '验证边界',
      title: '“有人跑通”不等于“你一定能跑通”',
      body:
        '飞特线已验证站立、行走、前滚翻后起身、倒立、跳跃，第三只鸭子完整跑通烧卡 → 配网 → 标定 → 手柄 → 急停 → 行走。但自训策略目前还没有本机实测通过的走路策略；S288 真机范围有限；XL330 复刻本手册没有实机数据。装配、标定、地面与个体差异都会影响表现。',
    },
    {
      id: 'bias',
      num: '06',
      label: '我们的偏心',
      title: '推荐飞特线，是因为它最适合“第一次”',
      body:
        '这是一份面向新手的指南，所以首推中文资料最全、实机验证最多的飞特线。如果你已有电子 / 舵机经验、明确想玩官方固件与策略，XL330 更对味；如果你不想动手，官方成品或浏览器仿真更合适。本手册不接推广，也不带返利链接。',
    },
  ],
}
