// MicroDuck 手搓手册 · 采购清单数据（飞特 HD-1910 版）
//
// 来源：fanhao375/microduck-replica 的 BOM README 与原表 Excel
// 《装配BOM-机械行者Robo-2026-11-02-带采购链接.xlsx》。
// 2026-12-15 逐行核对：README 23 项外购件 + 33 项打印件；Excel I60 = SUM(I3:I59) = 2969.23。
// 金额一律以「分」为单位做整数运算，避免 0.1 + 0.2 的浮点误差；`ORIGINAL_TOTAL` 等由逐项数据计算得出。
// 校对过程、链接清理对照、隐藏成本估算依据见 research/bom-notes.md。

export const STORAGE_KEY = 'microduck.bom.v1'

export const SOURCE = {
  version: '2026-11-02',
  syncedAt: '2026-12-07',
  verifiedAt: '2026-12-15',
  title: '飞特版装配采购清单',
  author: '机械行者Robo',
  repo: 'https://github.com/fanhao375/microduck-replica',
  cadRepo: 'https://github.com/fanhao375/microduck-replica-cad',
  readme: 'https://github.com/fanhao375/microduck-replica/blob/master/BOM/README.md',
  excelName: '装配BOM-机械行者Robo-2026-11-02-带采购链接.xlsx',
  excelUrl:
    'https://raw.githubusercontent.com/fanhao375/microduck-replica/master/BOM/装配BOM-机械行者Robo-2026-11-02-带采购链接.xlsx',
  officialRepo: 'https://github.com/pollen-robotics/microduck',
  fanduck: 'https://github.com/7757/fanduck',
}

export const toCents = (yuan) => Math.round(Number(yuan) * 100)

// ---------- 金额格式化（确定性输出，不依赖运行环境的 locale） ----------

function formatCents(cents) {
  const value = Math.round(Number(cents) || 0)
  const negative = value < 0
  const abs = Math.abs(value)
  const whole = Math.floor(abs / 100)
  const fraction = String(abs % 100).padStart(2, '0')
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${negative ? '-' : ''}${grouped}.${fraction}`
}

/** "2,969.23"（不带货币符号，用于大号数字与输入框） */
export function formatAmount(cents) {
  return formatCents(cents)
}

/** "¥2,969.23" */
export function formatYuan(cents) {
  const value = Math.round(Number(cents) || 0)
  return `${value < 0 ? '-¥' : '¥'}${formatCents(Math.abs(value))}`
}

/** 百分比，保留 1 位小数："60.6%" */
export function formatShare(share) {
  return `${(Number(share) * 100).toFixed(1)}%`
}

/** 去掉 .00 的紧凑金额："¥1,800" / "¥460.65" */
export function formatYuanCompact(cents) {
  const value = Math.round(Number(cents) || 0)
  const text = formatCents(value)
  const compact = text.endsWith('.00') ? text.slice(0, -3) : text
  return `${value < 0 ? '-¥' : '¥'}${compact}`
}

// ---------- 原表条目 ----------

const RAW_PURCHASED = [
  {
    id: 'p01',
    no: 1,
    name: 'Radxa Zero 3W 主控板',
    spec: '2G带排针（1G也可）',
    category: '电子件',
    group: 'mcu',
    qty: 1,
    unitPrice: 309,
    total: 309,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=763812025816',
    editorNote: '原表规格写“2G带排针（1G也可）”；1G / 2G 无 eMMC 版本均可，另配 TF 卡（第 2 项）。',
  },
  {
    id: 'p02',
    no: 2,
    name: '64GB TF 卡',
    spec: '',
    category: '电子件',
    group: 'mcu',
    qty: 1,
    unitPrice: 60,
    total: 60,
    note: '',
    url: '',
    editorNote: '原表只写了名称，未填规格、备注与采购网址；本页没有替它补链接。',
  },
  {
    id: 'p03',
    no: 3,
    name: 'HAT拓展板',
    spec: '',
    category: '电子件',
    group: 'boards',
    qty: 1,
    unitPrice: 140,
    total: 140,
    note: '可拼团',
    url: 'https://item.taobao.com/item.htm?id=1095772009248&skuId=6320047714661',
  },
  {
    id: 'p04',
    no: 4,
    name: 'imu_to_dxl姿态模块电路板',
    spec: '',
    category: '电子件',
    group: 'boards',
    qty: 1,
    unitPrice: 80,
    total: 80,
    note: '可拼团',
    url: 'https://item.taobao.com/item.htm?id=1095772009248&skuId=6320047714661',
  },
  {
    id: 'p05',
    no: 5,
    name: 'hub 分线板（含 bamana PCB）',
    spec: '',
    category: '原表未填',
    group: 'boards',
    qty: null,
    unitPrice: 48,
    total: 48,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=1095772009248&skuId=6320047714661',
    editorNote: '原表未填类别和数量；原表拼写“bamana”，指香蕉板（banana PCB）。总价 ¥48.00 已计入合计。',
  },
  {
    id: 'p06',
    no: 6,
    name: '结构金属件',
    spec: '一部分3D打印件强度不够，需要改成金属',
    category: '原表未填',
    group: 'metal',
    qty: null,
    unitPrice: 45,
    total: 45,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=1095772009248&skuId=6320047714661',
    editorNote:
      '原表未填类别和数量。与打印件中“建议铝合金”的项目相关，但具体件数、工艺及 ¥45.00 能否覆盖全部，原表没写明，下单前确认。',
  },
  {
    id: 'p07',
    no: 7,
    name: '飞特HD1910M舵机',
    spec: '',
    category: '电子件',
    group: 'servo',
    qty: 15,
    unitPrice: 120,
    total: 1800,
    note: '可拼团',
    url: 'https://item.taobao.com/item.htm?id=1095772009248&skuId=6320047714661',
    editorNote: '15 颗＝腿部 10 颗 + 颈头 4 颗 + 嘴 1 颗（ID 34）；整机成本的最大头，也是拼团 / 渠道价差最敏感的一项。',
  },
  {
    id: 'p08',
    no: 8,
    name: '飞特舵机URT2调试板',
    spec: '',
    category: '电子件',
    group: 'boards',
    qty: 1,
    unitPrice: 45,
    total: 45,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=575365901461&skuId=5435424470243',
  },
  {
    id: 'p09',
    no: 9,
    name: 'NP-F550电池',
    spec: '',
    category: '电子件',
    group: 'boards',
    qty: 1,
    unitPrice: 47,
    total: 47,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=769425140324&skuId=5445604550341',
    editorNote: '原表只列电池、未列充电器；没有能充 NP-F550 的座充就要另备（见“隐藏成本与易漏项”）。',
  },
  {
    id: 'p10',
    no: 10,
    name: 'AMP2.0转5264 反向 microduck 舵机线',
    spec: '调试用',
    category: '电子件',
    group: 'boards',
    qty: 1,
    unitPrice: 2,
    total: 2,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=1089647066599&skuId=6146736860515',
    editorNote: '原表只单列这一根调试线；其余线材是否随舵机/摄像头附带，原表未说明，下单前确认。',
  },
  {
    id: 'p11',
    no: 11,
    name: 'IMX219摄像头模块',
    spec: '160度',
    category: '光学件',
    group: 'boards',
    qty: 1,
    unitPrice: 46.8,
    total: 46.8,
    note: '',
    url: 'https://detail.tmall.com/item.htm?id=775872575316',
    editorNote: '原表未列排线；购买时确认是否带 4–15cm 排线（主控和摄像头都在头里）。',
  },
  {
    id: 'p12',
    no: 12,
    name: 'VL53L5X V2 ToF 模块',
    spec: 'VL53L5X V2 模块配盖片',
    category: '电子件',
    group: 'boards',
    qty: 1,
    unitPrice: 49.5,
    total: 49.5,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=737603917521&skuId=5090650052053',
    editorNote: '原表写 VL53L5X V2；接线与固件按 VL53L5CX，别买成 VL53L0X / VL53L7CX。',
  },
  {
    id: 'p13',
    no: 13,
    name: '扬声器',
    spec: '8Ω2W',
    category: '电子件',
    group: 'boards',
    qty: 1,
    unitPrice: 2.35,
    total: 2.35,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=683920556900&skuId=5062399686519',
  },
  {
    id: 'p14',
    no: 14,
    name: '轴承 10×15×3',
    spec: '',
    category: '标准件',
    group: 'fasteners',
    qty: 3,
    unitPrice: 2.8,
    total: 8.4,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=670727787832',
  },
  {
    id: 'p15',
    no: 15,
    name: '轴承 16×22×4',
    spec: '',
    category: '标准件',
    group: 'fasteners',
    qty: 11,
    unitPrice: 3.5,
    total: 38.5,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=539024647147&skuId=5716548727712',
  },
  {
    id: 'p16',
    no: 16,
    name: '轴承 6×12×3',
    spec: '轮滑鞋用轴承',
    category: '标准件',
    group: 'fasteners',
    qty: 4,
    unitPrice: 0.88,
    total: 3.52,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=963037239628&skuId=6068333830994',
    editorNote: '轮滑选装用；已计入原表合计。不做轮滑也照原表列出，原表没有拆分价。',
  },
  {
    id: 'p17',
    no: 17,
    name: '自攻螺丝 平尾M2×5',
    spec: '',
    category: '标准件',
    group: 'fasteners',
    qty: 1,
    qtyLabel: '1 包',
    unitPrice: 3.05,
    total: 3.05,
    note: '',
    url: 'https://detail.tmall.com/item.htm?id=534923831046',
  },
  {
    id: 'p18',
    no: 18,
    name: '自攻螺丝 平尾M2×6',
    spec: '',
    category: '标准件',
    group: 'fasteners',
    qty: 1,
    qtyLabel: '1 包',
    unitPrice: 4.05,
    total: 4.05,
    note: '',
    url: 'https://detail.tmall.com/item.htm?id=534923831046',
  },
  {
    id: 'p19',
    no: 19,
    name: '自攻螺丝 平尾M2×8',
    spec: '',
    category: '标准件',
    group: 'fasteners',
    qty: 1,
    qtyLabel: '1 包',
    unitPrice: 4.05,
    total: 4.05,
    note: '',
    url: 'https://detail.tmall.com/item.htm?id=534923831046',
  },
  {
    id: 'p20',
    no: 20,
    name: '自攻螺丝 平尾M2.5×6',
    spec: '',
    category: '标准件',
    group: 'fasteners',
    qty: 1,
    qtyLabel: '1 包',
    unitPrice: 3.93,
    total: 3.93,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=534923831046&skuId=5947341310639',
  },
  {
    id: 'p21',
    no: 21,
    name: '自攻螺丝 平尾M2.5×8',
    spec: '',
    category: '标准件',
    group: 'fasteners',
    qty: 1,
    qtyLabel: '1 包',
    unitPrice: 2.08,
    total: 2.08,
    note: '',
    url: 'https://item.taobao.com/item.htm?id=534923831046&skuId=5947341310640',
  },
  {
    id: 'p22',
    no: 22,
    name: '鞋底防滑垫',
    spec: '黑色 水波纹 10cm ×27cm',
    category: '标准件',
    group: 'fasteners',
    qty: 1,
    unitPrice: 16,
    total: 16,
    note: '',
    url: 'https://detail.tmall.com/item.htm?id=888852278057&skuId=5902232407790',
  },
  {
    id: 'p23',
    no: 23,
    name: '盖世小鸡（GAMESIR）无线游戏手柄',
    spec: '',
    category: '标准件',
    group: 'gamepad',
    qty: 1,
    unitPrice: 72,
    total: 72,
    note: '',
    url: 'https://item.jd.com/100076261957.html',
    editorNote: '手柄已列在原表第 23 项；螺纹胶未单列、也未计入合计，需要另备。',
  },
]

const RAW_PRINTS = [
  { id: 'pr01', no: 1, name: '头部上壳', file: 'top_head_shell_头部上壳.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr02', no: 2, name: '头部下壳', file: 'bottom_head_shell_头部下壳.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr03', no: 3, name: '面部零件', file: 'face_part_面部零件.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr04', no: 4, name: '下巴', file: 'jaw_下巴.stp', qty: 1, remark: '', tags: [] },
  {
    id: 'pr05',
    no: 5,
    name: '软下巴',
    file: 'jaw_soft_软下巴.stp',
    qty: 1,
    remark: '建议改用TPU软料',
    tags: ['soft'],
  },
  {
    id: 'pr06',
    no: 6,
    name: '软嘴顶部',
    file: 'soft_mouth_top_软嘴顶部.stp',
    qty: 1,
    remark: '建议改用TPU软料',
    tags: ['soft'],
  },
  { id: 'pr07', no: 7, name: '眼睛', file: 'noenoeil_眼睛.stp', qty: 1, remark: '', tags: [] },
  {
    id: 'pr08',
    no: 8,
    name: '颈部',
    file: 'neck_颈部.stp',
    qty: 2,
    remark: '建议铝合金',
    tags: ['metal'],
  },
  {
    id: 'pr09',
    no: 9,
    name: '颈部俯仰',
    file: 'neck_pitch_颈部俯仰.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr10',
    no: 10,
    name: '躯干底座',
    file: 'trunk_base_躯干底座.stp',
    qty: 1,
    remark: '建议铝合金',
    tags: ['metal'],
  },
  { id: 'pr11', no: 11, name: '左壳', file: 'left_shell_左壳.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr12', no: 12, name: '右壳', file: 'right_shell_右壳.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr13', no: 13, name: '髋部左', file: 'hip_l_髋部左.stp', qty: 2, remark: '', tags: [] },
  {
    id: 'pr14',
    no: 14,
    name: '偏航转横滚',
    file: 'yaw2roll_偏航转横滚.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr15',
    no: 15,
    name: '偏航横滚运动',
    file: 'yaw_roll_motion_偏航横滚运动.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  { id: 'pr16', no: 16, name: '腿部', file: 'leg_腿部.stp', qty: 2, remark: '', tags: [] },
  {
    id: 'pr17',
    no: 17,
    name: '左上腿',
    file: 'left_upper_leg_左上腿.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr18',
    no: 18,
    name: '右上腿',
    file: 'right_upper_leg_右上腿.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr19',
    no: 19,
    name: '上腿加固板',
    file: 'upper_leg_rigidity_plate_上腿加固板.stp',
    qty: 2,
    remark: '建议铝合金',
    tags: ['metal'],
  },
  { id: 'pr20', no: 20, name: '左脚', file: 'foot_left_左脚.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr21', no: 21, name: '右脚', file: 'foot_right_右脚.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr22', no: 22, name: '左脚底', file: 'sole_left_左脚底.stp', qty: 1, remark: '', tags: [] },
  { id: 'pr23', no: 23, name: '右脚底', file: 'sole_right_右脚底.stp', qty: 1, remark: '', tags: [] },
  {
    id: 'pr24',
    no: 24,
    name: '脚踝左',
    file: 'ankle_left_脚踝左.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr25',
    no: 25,
    name: '脚踝右',
    file: 'ankle_right_脚踝右.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr26',
    no: 26,
    name: '脚踝左(V1备选)',
    file: 'ankle_l_v1_脚踝左V1.stp',
    qty: 1,
    remark: '',
    tags: ['v1'],
  },
  {
    id: 'pr27',
    no: 27,
    name: '脚踝右(V1备选)',
    file: 'ankle_r_v1_脚踝右V1.stp',
    qty: 1,
    remark: '',
    tags: ['v1'],
  },
  {
    id: 'pr28',
    no: 28,
    name: '合体轮胎',
    file: '合体轮胎.stp',
    qty: 4,
    remark: '',
    tags: ['soft', 'wheel'],
    editorNote:
      '原表备注为空；README 说明软嘴、合体轮胎等柔性件按对应打印工程使用 TPU（材料栏仍写 PLA）。',
  },
  {
    id: 'pr29',
    no: 29,
    name: '滚轮叶片',
    file: 'roller_blade_滚轮叶片.stp',
    qty: 2,
    remark: '',
    tags: ['wheel'],
  },
  {
    id: 'pr30',
    no: 30,
    name: '电机支架',
    file: 'motor_support_电机支架.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr31',
    no: 31,
    name: '电源支架',
    file: 'power_support_电源支架.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr32',
    no: 32,
    name: '香蕉形PCB锁扣',
    file: 'banana_pcb_locker_香蕉形PCB锁扣.stp',
    qty: 1,
    remark: '',
    tags: [],
  },
  {
    id: 'pr33',
    no: 33,
    name: '轴承滚轮',
    file: 'bearing_roll_轴承滚轮.stp',
    qty: 2,
    remark: '建议铝合金',
    tags: ['metal', 'wheel'],
  },
]

// ---------- 派生数据：金额（分）与合计 ----------

export const PURCHASED = RAW_PURCHASED.map((item) => ({
  ...item,
  unitCents: toCents(item.unitPrice),
  totalCents: toCents(item.total),
}))

export const PRINTS = RAW_PRINTS.map((item) => ({
  ...item,
  material: 'PLA',
  materialNote: '原表材料栏 33 项均写 PLA；软料/TPU 说明见备注与打印说明。',
}))

export const PRINT_SET_PRICE = 139
export const PRINT_SET_CENTS = toCents(PRINT_SET_PRICE)

export const PURCHASED_TOTAL_CENTS = PURCHASED.reduce((sum, item) => sum + item.totalCents, 0)
export const ORIGINAL_TOTAL_CENTS = PURCHASED_TOTAL_CENTS + PRINT_SET_CENTS
export const ORIGINAL_TOTAL = ORIGINAL_TOTAL_CENTS / 100
export const PURCHASED_TOTAL = PURCHASED_TOTAL_CENTS / 100

// 原表 I60 的缓存值 / 记录值，仅用于对账，不参与页面金额计算。
export const ORIGINAL_TOTAL_STATED = 2969.23
export const ORIGINAL_TOTAL_STATED_CENTS = toCents(ORIGINAL_TOTAL_STATED)
export const ORIGINAL_TOTAL_FORMULA = 'I60 = SUM(I3:I59)'
export const TOTALS_RECONCILE = ORIGINAL_TOTAL_CENTS === ORIGINAL_TOTAL_STATED_CENTS

// ---------- 预算分组（分组汇总由逐项数据计算） ----------

export const BUDGET_GROUPS = [
  {
    key: 'servo',
    label: '舵机',
    short: '舵机',
    chip: '舵机',
    legendMeta: '15 颗 HD-1910M',
  },
  {
    key: 'mcu',
    label: '主控与存储',
    short: '主控',
    chip: '主控与存储',
    legendMeta: '2 项',
  },
  {
    key: 'boards',
    label: '板卡、传感与电池',
    short: '板卡',
    chip: '板卡·传感·电池',
    legendMeta: '9 项',
  },
  {
    key: 'metal',
    label: '结构金属件',
    short: '金属件',
    chip: '结构金属件',
    legendMeta: '1 项',
  },
  {
    key: 'fasteners',
    label: '轴承、紧固件与防滑',
    short: '轴承紧固件',
    chip: '轴承·紧固件',
    legendMeta: '9 项',
  },
  {
    key: 'gamepad',
    label: '游戏手柄',
    short: '手柄',
    chip: '手柄',
    legendMeta: '1 项',
  },
  {
    key: 'prints',
    label: '整套打印件',
    short: '打印件',
    chip: '整套打印件',
    legendMeta: '33 项 / 整套价',
  },
]

export const GROUP_SUMMARY = BUDGET_GROUPS.map((group) => {
  const isPrints = group.key === 'prints'
  const items = isPrints ? PRINTS : PURCHASED.filter((item) => item.group === group.key)
  const amountCents = isPrints
    ? PRINT_SET_CENTS
    : items.reduce((sum, item) => sum + item.totalCents, 0)
  return {
    ...group,
    count: items.length,
    itemIds: items.map((item) => item.id),
    itemNos: items.map((item) => item.no),
    amountCents,
    amount: amountCents / 100,
    share: amountCents / ORIGINAL_TOTAL_CENTS,
  }
})

export const GROUP_MAP = Object.fromEntries(GROUP_SUMMARY.map((group) => [group.key, group]))

// 堆叠条顺序：金额从大到小。
export const CHART_GROUPS = [...GROUP_SUMMARY].sort((a, b) => b.amountCents - a.amountCents)

// 外购件筛选与图例点击使用：按原表分组顺序，不含整套打印件。
export const PURCHASED_GROUPS = BUDGET_GROUPS.filter((group) => group.key !== 'prints')

// ---------- 打印件标签（编注，非原表字段） ----------

export const PRINT_TAGS = {
  metal: {
    label: '建议铝合金',
    hint: '原表备注：建议铝合金；是否改用金属件/如何加工见“隐藏成本与易漏项”。',
  },
  soft: {
    label: '软料 / TPU',
    hint: '原表备注“建议改用TPU软料”，或 README 说明为柔性件（按打印工程用 TPU）。',
  },
  wheel: {
    label: '轮滑选装',
    hint: '合体轮胎 / 滚轮叶片 / 轴承滚轮：轮滑选装件，已包含在整套 ¥139 内。',
  },
  v1: {
    label: 'V1 备选',
    hint: '原表名称标注“(V1备选)”；是否与脚踝左/右同时打印，原表未说明。',
  },
}

export const PRINT_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'metal', label: '建议铝合金' },
  { key: 'soft', label: '软料 / TPU' },
  { key: 'wheel', label: '轮滑选装' },
  { key: 'v1', label: 'V1 备选' },
]

// ---------- 共用链接（按商品 id 归并，用于页面提示「同链接 ×N」） ----------

function linkIdOf(url) {
  try {
    return new URL(url).searchParams.get('id') || url
  } catch {
    return url
  }
}

const sharedGroups = new Map()
PURCHASED.forEach((item) => {
  if (!item.url) return
  const key = linkIdOf(item.url)
  if (!sharedGroups.has(key)) sharedGroups.set(key, [])
  sharedGroups.get(key).push(item)
})

export const SHARED_LINKS = [...sharedGroups.values()]
  .filter((items) => items.length > 1)
  .map((items) => ({
    id: linkIdOf(items[0].url),
    nos: items.map((item) => item.no),
    urls: [...new Set(items.map((item) => item.url))],
  }))

export const SHARED_LINK_BY_NO = Object.fromEntries(
  SHARED_LINKS.flatMap((group) =>
    group.nos.map((no) => [no, { count: group.nos.length, nos: group.nos, id: group.id }]),
  ),
)

export function platformOf(url) {
  if (!url) return ''
  if (url.includes('tmall.com')) return '天猫'
  if (url.includes('taobao.com')) return '淘宝'
  if (url.includes('jd.com')) return '京东'
  return '原表链接'
}

// ---------- 预算计算 ----------

/**
 * 已备齐小计（分）：已勾选外购件总价 + 整套打印件（开启时 139.00）。
 * 打印件逐项勾选只记录进度，不参与金额，因为原表没有按件拆分价。
 */
export function computeSubtotalCents(checked = {}, printsOn = true) {
  const bought = PURCHASED.reduce(
    (sum, item) => sum + (checked[item.id] ? item.totalCents : 0),
    0,
  )
  return bought + (printsOn ? PRINT_SET_CENTS : 0)
}

export const DEFAULT_CHECKED = Object.fromEntries(PURCHASED.map((item) => [item.id, true]))
export const DEFAULT_PRINT_DONE = Object.fromEntries(PRINTS.map((item) => [item.id, true]))

// 校验用：全选 + 整套打印件开启 / 关闭。
export const SUBTOTAL_ALL_WITH_PRINTS_CENTS = computeSubtotalCents(DEFAULT_CHECKED, true)
export const SUBTOTAL_ALL_WITHOUT_PRINTS_CENTS = computeSubtotalCents(DEFAULT_CHECKED, false)

// ---------- 预留金与隐藏成本 ----------

export const RESERVE = {
  default: 300,
  min: 0,
  max: 600,
  step: 10,
  presets: [0, 100, 200, 300, 500],
  hiddenPresets: [200, 300, 500],
}

export const HIDDEN_COSTS = [
  {
    id: 'charger',
    title: 'NP-F550 充电器',
    tag: '先确认',
    tone: 'orange',
    range: '¥20–50',
    estimate: [20, 50],
    rangeNote: '经验区间，非原表数据',
    body: '原表只列了 NP-F550 电池（第 9 项，¥47），没有充电器。先翻翻家里有没有能充 NP-F550 的座充；没有就一起买，别等电池到了才发现充不了。',
  },
  {
    id: 'threadlocker',
    title: '螺纹胶',
    tag: '建议备',
    tone: 'yellow',
    range: '¥10–30',
    estimate: [10, 30],
    rangeNote: '经验区间，非原表数据',
    body: '原表未单列；旧版表格提到过，但金额没有计入本表合计。螺丝防松用中强度螺纹胶（如 243 类），按装配说明使用。',
  },
  {
    id: 'tools',
    title: '工具与耗材',
    tag: '视情况',
    tone: 'soft',
    range: '¥50–150',
    estimate: [50, 150],
    rangeNote: '经验区间，非原表数据',
    body: '精密螺丝刀（十字 / 内六角）、镊子、斜口钳、热缩管、电工胶带、扎带等。多数人家里已有一些，按缺的补，不必一次买齐。',
  },
  {
    id: 'soldering',
    title: '焊接工具（若没有）',
    tag: '视情况',
    tone: 'soft',
    range: '¥40–120',
    estimate: [40, 120],
    rangeNote: '经验区间，非原表数据',
    body: '香蕉板 → HUB 的电源线（红 +BATT、黑 GND）需要自己焊；板卡可以买成品或拼团，但这段线要动手。没有烙铁、焊锡、助焊剂就另算，或找身边人代焊。',
  },
  {
    id: 'shipping',
    title: '运费、补件与返工',
    tag: '预留',
    tone: 'teal',
    range: '¥50–150',
    estimate: [50, 150],
    rangeNote: '经验区间，非原表数据',
    body: '原表未注明价格是否含运费 / 优惠。多店下单的运费、凑单、螺丝 / 轴承 / 线材买错重买，以及打印失败补打，都容易发生。',
  },
  {
    id: 'filament',
    title: '自己打印的耗材（若自打）',
    tag: '自打才需',
    tone: 'soft',
    range: '另计',
    estimate: null,
    rangeNote: '原表未记录，按实际耗材与打印机算',
    body: '¥139 是整套打印件的价格记录。若自己打印，PETG / PLA / TPU 耗材和打印时间不在 BOM 内；原表没有记录这项。',
  },
]

const estimateOf = (ids) =>
  ids.reduce(
    (acc, id) => {
      const item = HIDDEN_COSTS.find((cost) => cost.id === id)
      if (item?.estimate) {
        acc[0] += item.estimate[0]
        acc[1] += item.estimate[1]
      }
      return acc
    },
    [0, 0],
  )

export const RESERVE_GUIDE = {
  withoutSoldering: estimateOf(['charger', 'threadlocker', 'tools', 'shipping']),
  withSoldering: estimateOf(['charger', 'threadlocker', 'tools', 'soldering', 'shipping']),
}

// 原表没写清 / 下单前核对（易漏项）。
export const CHECKLIST = [
  {
    id: 'missing-fields',
    tag: '原表缺项',
    tone: 'orange',
    title: '第 5、6 项没填类别和数量',
    body: 'hub 分线板（含 bamana PCB）和结构金属件两行，原表未填类别与数量；总价 ¥48.00 与 ¥45.00 已计入合计。下单前向店家 / 作者确认规格、件数和加工方式。',
  },
  {
    id: 'print-set',
    tag: '原表缺项',
    tone: 'orange',
    title: '整套打印件 ¥139 没有采购网址，也没按件拆价',
    body: '¥139 来自原表合并区域 I3:I35，是整套价。自找打印服务或自打；轮滑件、V1 备选件是否都打，先和打印商 / 作者对齐。',
  },
  {
    id: 'v1-ankle',
    tag: '易漏',
    tone: 'yellow',
    title: '脚踝左 / 右（V1 备选）要不要一起打？',
    body: '第 26、27 项标注“V1备选”，第 24、25 项是脚踝左 / 右；原表没说两套是否都要。整套打印前确认，避免多打浪费或漏打返工。',
  },
  {
    id: 'wheel',
    tag: '易漏',
    tone: 'yellow',
    title: '轮滑件已经含在 ¥139 里，别重复买',
    body: '合体轮胎 ×4、滚轮叶片 ×2、轴承滚轮 ×2 是整套打印件的一部分；6×12×3 轴承 ×4 已列在外购件第 16 项（¥3.52）。原表没有拆分价，不做轮滑也不能据此减价。',
  },
  {
    id: 'metal-45',
    tag: '待确认',
    tone: 'teal',
    title: '“结构金属件 ¥45”到底包了哪些铝合金件？',
    body: '打印件里 4 项备注“建议铝合金”：颈部 ×2、躯干底座 ×1、上腿加固板 ×2、轴承滚轮 ×2。原表另列结构金属件 ¥45（备注“一部分3D打印件强度不够，需要改成金属”），但没写件数、工艺和是否覆盖全部——下单前问清楚，别默认 ¥45 一定够。',
  },
  {
    id: 'wires',
    tag: '待确认',
    tone: 'teal',
    title: '线材与排线：原表只列了 1 根调试线',
    body: '外购件第 10 项是 AMP2.0→5264 反向调试线（¥2，备注“调试用”）。舵机连接线、IMX219 排线是否随货附带、长度够不够（主控和摄像头都在头里），原表没写清；下单前向店家确认。',
  },
  {
    id: 'shipping-price',
    tag: '口径',
    tone: 'soft',
    title: '价格是采购记录，不含运费 / 优惠，也未含螺纹胶',
    body: '原表没有注明是否含运费或优惠；多店下单的运费、凑单、买错重买和打印返工都不在合计里。螺纹胶未单列，旧版表格提到过但未计入本表合计。',
  },
]

export const ACCOUNTED = {
  included: [
    '轮滑打印件（合体轮胎 ×4、滚轮叶片 ×2、轴承滚轮 ×2）：含在整套打印件 ¥139.00 内。',
    '6×12×3 轴承 ×4：外购件第 16 项，¥3.52。',
    '结构金属件：外购件第 6 项，¥45.00（覆盖哪些件未写明）。',
  ],
  likelyExtra: [
    '铝合金加强件若超出 ¥45 的加工费（CNC / 金属打印）——待确认。',
    '自己打印的耗材、补打与加急。',
    '充电器、螺纹胶、工具、焊接工具、运费 / 补件 / 买错重买。',
  ],
}

// ---------- 页面脚注与说明 ----------

export const EXTERNAL_NOTES = [
  {
    id: 'missing',
    title: '原表缺项照录',
    body: '第 5 项 hub 分线板（含 bamana PCB）和第 6 项结构金属件，原表未填类别和数量；两行总价 ¥48.00 + ¥45.00 = ¥93.00，已计入原表合计。本页没有替原表补值。',
  },
  {
    id: 'shared',
    title: '共用入口与规格',
    body: '第 3–7 项共用同一个拼团 / 店铺入口（id=1095772009248，skuId=6320047714661）；第 17–21 项指向同一商品 id（自攻螺丝 5 种规格，17–19 为天猫链接、20–21 为淘宝链接）。下单时按规格选，别买错。',
  },
  {
    id: 'links',
    title: '采购链接口径',
    body: '链接为原表采购入口，已清理跟踪参数，只保留商品 id / skuId（京东保留商品页地址）。原表链接，可能失效，也可能改价、改规格或下架；打不开时请按名称 / 型号搜索，或回原表核对。第 2 项原表未填链接，保留“原表未填”。',
  },
  {
    id: 'price',
    title: '价格口径',
    body: '价格是 2026-11-02 原表保存的采购记录，单位为人民币元；原表未注明是否含运费 / 优惠。淘宝 / 天猫 / 京东价格随店铺、批次、优惠和拼团变化，下单前以店家页面为准。',
  },
]

export const PRINT_NOTES = [
  {
    id: 'material',
    title: '材料栏与实际用料',
    body: '原表 33 项材料栏均写 PLA。第 5 项软下巴、第 6 项软嘴顶部备注“建议改用TPU软料”；README 另说明软嘴、合体轮胎等柔性件按对应打印工程使用 TPU。实际打印以 CAD 仓库对应版本的打印说明为准，别照材料栏直接下单。',
  },
  {
    id: 'wheel',
    title: '轮滑选装已含在整套内',
    body: '合体轮胎 ×4（第 28 项）、滚轮叶片 ×2（第 29 项）、轴承滚轮 ×2（第 33 项）为轮滑选装，已包含在整套 ¥139 内；对应的 6×12×3 轴承 ×4 已列在外购件第 16 项（¥3.52）。原表未拆分整套价，不做轮滑也不能据表减价。',
  },
  {
    id: 'metal',
    title: '“建议铝合金”与结构金属件',
    body: '颈部 ×2、躯干底座 ×1、上腿加固板 ×2、轴承滚轮 ×2 备注“建议铝合金”。原表另列结构金属件 ¥45（备注：一部分3D打印件强度不够，需要改成金属），但未写具体件数、工艺与覆盖范围；若走 CNC 或金属打印，费用是否超过 ¥45 需向作者 / 加工商确认。',
  },
  {
    id: 'v1',
    title: 'V1 备选件',
    body: '第 26、27 项脚踝左 / 右（V1 备选）标注为“V1备选”；原表没有说明与第 24、25 项脚踝左 / 右的关系。整套打印前确认是否两套都打。',
  },
  {
    id: 'set',
    title: '整套价与采购入口',
    body: '整套 ¥139 对应原表合并区域 I3:I35；原表没有提供这一项的采购网址，也没有按件拆分价格。自打耗材与打印时间不在 ¥139 内（见“隐藏成本与易漏项”）。',
  },
]

// ---------- 飞特 vs XL330 ----------

export const ROUTE_COMPARE = {
  feitech: {
    badge: '本页清单适用',
    title: '飞特 HD-1910M 版',
    en: 'FEETECH REPLICA',
    facts: [
      { label: '舵机', value: '15 × 飞特 HD-1910M，原表 ¥1,800（可拼团）' },
      {
        label: '主控与电控',
        value:
          'Radxa ZERO 3W + RPI Robot HAT + 自研总线 IMU 小板（ID 200）+ HUB 分线板 / 香蕉板 + URT2 调试板；板卡可买成品 / 拼团，香蕉板→HUB 电源线需自己焊',
      },
      {
        label: '打印件',
        value:
          '33 项，整套 ¥139 记录价；CAD 仓库 2026-12-15 版 3MF 共 5 盘（PETG / PLA / TPU），轮滑件为选装',
      },
      {
        label: '软件',
        value: '飞特专用镜像（20261104，预装 2026.12.9，Radxa ZERO 3W）+ Studio 网页中控；最新正式软件 2026.12.9',
      },
      { label: '成本', value: '原表 ¥2,969.23 + 隐藏成本（本页帮你估）' },
      { label: '适合', value: '想以可控成本复刻整机、愿意按手册动手的人' },
    ],
  },
  xl330: {
    badge: '需另做功课',
    title: '官方 XL330 路线',
    en: 'OFFICIAL XL330 ROUTE',
    facts: [
      { label: '舵机', value: '15 × Dynamixel XL330-M288-T，约 $359–$629（视渠道）' },
      {
        label: '主控与电控',
        value:
          'Radxa Zero 3W；官方 RPI Robot HAT 为 4 层板，需打样 + SMT（约几百元起）；imu_to_dxl 板需自绘或找替代',
      },
      { label: '打印件', value: 'XL330 v1.1 约 30 种 / 41 件；当前没有整套 3MF，需从 SolidWorks 导出 / 切片' },
      {
        label: '软件',
        value: '官方运行时 + 官方 10 个 ONNX 策略，面向官方硬件；上游训练需 CUDA GPU',
      },
      {
        label: '成本与难度',
        value: '远高于直接买整机 $399；适合已有舵机 / 电子经验、想玩官方固件与策略的人',
      },
      {
        label: '风险提示',
        value: 'XL330 额定 3.7–6.0 V，官方机器人给它 6.6–8.2 V（上游刻意超压）；复刻需知晓风险',
      },
    ],
  },
  s288Note: '另有 S288 路线（15 × 宇树 S288，无需画 PCB，资料仍在补齐）：本页不列其总价，别按确定预算准备。',
}

// ---------- 自检（页面「复算校验」与 QA 脚本共用） ----------

export const DATA_CHECKS = {
  purchasedCount: PURCHASED.length === 23,
  printCount: PRINTS.length === 33,
  purchasedTotal: PURCHASED_TOTAL_CENTS === toCents(2830.23),
  printSet: PRINT_SET_CENTS === toCents(139),
  originalTotal: ORIGINAL_TOTAL_CENTS === toCents(2969.23),
  statedTotal: TOTALS_RECONCILE,
  groupSum: GROUP_SUMMARY.reduce((sum, group) => sum + group.amountCents, 0) === ORIGINAL_TOTAL_CENTS,
  groupCoverage:
    PURCHASED.every((item) => GROUP_SUMMARY.some((group) => group.itemIds.includes(item.id))) &&
    GROUP_SUMMARY.every((group) => group.count > 0),
  lineMath: PURCHASED.every(
    (item) => item.qty == null || item.qty * item.unitCents === item.totalCents,
  ),
  allCheckedWithPrints: SUBTOTAL_ALL_WITH_PRINTS_CENTS === toCents(2969.23),
  allCheckedWithoutPrints: SUBTOTAL_ALL_WITHOUT_PRINTS_CENTS === toCents(2830.23),
}

export const DATA_OK = Object.values(DATA_CHECKS).every(Boolean)

export const SELF_CHECK_LABELS = [
  { key: 'purchasedCount', label: '外购件 23 项' },
  { key: 'printCount', label: '打印件 33 项' },
  { key: 'purchasedTotal', label: '外购件合计 ¥2,830.23' },
  { key: 'printSet', label: '整套打印件 ¥139.00' },
  { key: 'originalTotal', label: '逐项合计 ¥2,969.23' },
  { key: 'statedTotal', label: '与原表 I60 记录值一致' },
  { key: 'groupSum', label: '分组求和 = 原表合计' },
  { key: 'groupCoverage', label: '23 项外购件都已归组，且每组非空' },
  { key: 'lineMath', label: '逐行 数量 × 单价 = 总价（数量未填的两行除外）' },
  { key: 'allCheckedWithPrints', label: '全选 + 打印件开启 = ¥2,969.23' },
  { key: 'allCheckedWithoutPrints', label: '全选 + 打印件关闭 = ¥2,830.23' },
]
