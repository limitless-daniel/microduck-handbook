// ============================================================
// MicroDuck 手搓手册 · 接线页数据（飞特 HD-1910 版 / Radxa ZERO 3W + RPI Robot HAT）
// 事实核对：research/brief.md 第 3.3 节；复刻仓库 docs/wiring3d/app.js 的 STEPS；
//          《烧录和第一次使用》；飞特版标定文件 hd1910-calibration.option-a.toml。
// 核对日期：2026-12-15。本页是示意图，不替代复刻主仓库 3D 接线图与实物丝印（该图由社区维护，非 Pollen 官方）。
// 注意：wiring.js 中的 nodes / wires / ports 字段与 WiringPage.jsx 里的 SVG 图元 ID 对应。
// ============================================================

export const WIRING_META = {
  sheet: '04',
  version: '飞特 HD-1910 版',
  verifiedAt: '2026-12-15',
  official3d: 'https://fanhao375.github.io/microduck-replica/wiring3d/',
  appSource: 'https://github.com/fanhao375/microduck-replica/blob/master/docs/wiring3d/app.js',
  firstRunGuide:
    'https://github.com/fanhao375/microduck-replica/blob/master/software/image/%E7%83%A7%E5%BD%95%E5%92%8C%E7%AC%AC%E4%B8%80%E6%AC%A1%E4%BD%BF%E7%94%A8.md',
  calibration:
    'https://github.com/fanhao375/microduck-replica/blob/master/software/image/calib/hd1910-calibration.option-a.toml',
  repo: 'https://github.com/fanhao375/microduck-replica',
  notice:
      '示意图，不替代复刻主仓库 3D 接线图（社区整理，非 Pollen 官方）。零件位置、线束走向不按比例；动手时以主仓库 3D 接线图、实物丝印和当前《烧录和第一次使用》为准。',
}

// 步骤分组：用于左侧步骤列表的分隔标签与信息卡 kicker
export const WIRING_GROUPS = [
  { id: 'power', label: '电源', en: 'POWER', from: 1 },
  { id: 'bus', label: '舵机总线', en: 'BUS', from: 3 },
  { id: 'io', label: '主控与外设', en: 'HAT & I/O', from: 6 },
  { id: 'wrap', label: '收尾', en: 'WRAP-UP', from: 10 },
]

// 图例：线缆用「线型 + 颜色」双重区分，不只靠颜色
export const WIRING_LEGEND = [
  {
    id: 'power',
    name: '电源线',
    desc: '红 = +BATT，黑 = GND',
    note: '粗实线；电池主电，3–5 A',
  },
  {
    id: 'bus',
    name: '舵机总线',
    desc: '3 芯：GND / +BATT / DATA',
    note: '橙色虚线；每颗舵机一进一出',
  },
  {
    id: 'signal',
    name: '信号 / 外设线',
    desc: 'ToF 4 根散线、扬声器 2 根',
    note: '细实线；ToF 线色仅示意',
  },
  {
    id: 'csi',
    name: 'CSI 排线',
    desc: '摄像头 → 主控 CSI',
    note: '宽排线 + 斜纹；不经过 HAT',
  },
]

// 总览（未选中任何步骤时信息卡显示的内容）
export const WIRING_OVERVIEW = {
  n: 0,
  kicker: 'OVERVIEW',
  group: '全图',
  groupEn: 'ALL STEPS',
  title: '先看全貌，再动手',
  sub: '从电池到头部：电怎么走，总线怎么串',
  points: [
    '**电**：NP-F550 → 香蕉板 → HUB J3（1=+BATT，2=GND）→ 顺着头部串送上 HAT。',
    '**腿**：HUB 背面三口 → 右腿 10–14、左腿 20–24，以及 IMU 小板（ID 200）。',
    '**头**：HUB 正面口 → 30 → 31 → 34 → 32 → 33 → HAT J14。',
    '**外设**：ToF → J5，摄像头 → 主控 CSI，扬声器 → J1；HAT 其余口见第 10 步。',
  ],
      warn: '整张图是示意：零件位置、线束走向不按比例，不替代复刻主仓库 3D 接线图。接线前先断电，核对极性，不要带电插拔。',
  badges: ['10 步', '15 舵机', 'IMU 200', '断电操作'],
}

// 10 个接线步骤
// nodes / wires / ports 与 WiringPage.jsx 的 SVG 图元 ID 对应；focus 是移动端自动定位的 SVG x 坐标。
export const WIRING_STEPS = [
  {
    n: 1,
    group: '电源',
    groupEn: 'POWER',
    title: '电池 → 香蕉板',
    short: '电池 → 香蕉板',
    railSub: '铜柱朝下，这一段不用线',
    sub: '电池装在躯干后面，触点压到香蕉板',
    nodes: ['bat', 'banana'],
    wires: [],
    ports: [],
    focus: 130,
    points: [
      '香蕉板**横放在电池仓顶部**，板上的两根 **2.5 mm 香蕉头铜柱朝下**，直接插进 NP-F550 电池的触点孔——这一段**不用线**。',
      '这一段走的是整机主电：正常工作电流 **3–5 A**，所以后面从香蕉板往 HUB 走的线**别用太细**。',
      '香蕉板元件面朝上、铜柱朝下；先把第 2 步的电源线焊好、检查完，再装电池。',
    ],
    warn: '接线、焊接、插拔前先断电。装电池前，确认香蕉板到 HUB J3 的线已经焊好且极性正确。',
    badges: ['不用线', '2.5 mm 铜柱', '3–5 A', '元件面朝上'],
  },
  {
    n: 2,
    group: '电源',
    groupEn: 'POWER',
    title: '香蕉板 → HUB 电源焊盘',
    short: '香蕉板 → HUB J3',
    railSub: '红 +BATT → 1，黑 GND → 2',
    sub: '红黑两根线，焊到 HUB 的 J3',
    nodes: ['banana', 'hub'],
    wires: ['w_ban_batt', 'w_ban_gnd'],
    ports: [],
    focus: 220,
    points: [
      '香蕉板中间的焊盘出**红黑两根线**，焊到集线板 HUB 上的 **J3 电源焊盘**：**1 = +BATT，2 = GND**。红线接 1，黑线接 2。',
      'HUB 上所有舵机口都是 **GND / +BATT / DATA 并联**的，插哪个口电气上都通；别把“插哪个口”当成“怎么供电”。',
      '需要基础焊接：焊点做好绝缘，别让 +BATT 和 GND 碰到一起。',
    ],
    warn: '极性接反可能烧板。焊完先用万用表确认 J3 的 1、2 之间没有短路，再装电池。',
    pins: {
      title: 'HUB J3 电源焊盘',
      note: '红 → 1（+BATT）；黑 → 2（GND）。焊完先查短路。',
      items: [
        { n: '1', label: '+BATT' },
        { n: '2', label: 'GND' },
      ],
    },
    badges: ['红 → 1', '黑 → 2', '需焊接', '3–5 A 线别太细'],
  },
  {
    n: 3,
    group: '舵机总线',
    groupEn: 'BUS',
    title: 'HUB 背面三口：两条腿 + IMU',
    short: '双腿 + IMU',
    railSub: '10–14 · 20–24 · IMU 200',
    sub: '10→14 右腿、20→24 左腿、IMU 小板接中间口',
    nodes: [
      'hub',
      'imu',
      's10',
      's11',
      's12',
      's13',
      's14',
      's20',
      's21',
      's22',
      's23',
      's24',
    ],
    wires: [
      'w_hub_10',
      'w_10_11',
      'w_11_12',
      'w_12_13',
      'w_13_14',
      'w_hub_20',
      'w_20_21',
      'w_21_22',
      'w_22_23',
      'w_23_24',
      'w_hub_imu',
    ],
    ports: [],
    focus: 336,
    points: [
      '**右腿**：HUB → **10**（髋偏航）→ 11（髋横滚）→ 12（髋俯仰）→ 13（膝）→ **14**（踝）。**左腿**：HUB → **20** → 21 → 22 → 23 → **24**，同理。',
      '每个舵机有**两个口，一进一出**；线从上一个的空口接到下一个，一路串下去。',
      '**IMU 小板（总线 ID 200）**固定在电池仓背板上，**元件面朝前、白色端子朝上**，线接 HUB 的**中间口**，和舵机走同一根总线。',
      'HUB 背面的三个口**完全等价**，左右顺序按线够得着来。',
    ],
    warn: '断电插拔，不要带电插拔舵机总线；线束留活动余量，避开关节和螺丝。',
    badges: ['右腿 10–14', '左腿 20–24', 'IMU 200 · 中间口', '每颗一进一出', '背面三口等价'],
  },
  {
    n: 4,
    group: '舵机总线',
    groupEn: 'BUS',
    title: 'HUB 正面一口 → 头部串',
    short: '头部串 30→…→33',
    railSub: '30 → 31 → 34 → 32 → 33',
    sub: '30 → 31 → 34 → 32 → 33',
    nodes: ['hub', 's30', 's31', 's34', 's32', 's33'],
    wires: ['w_hub_30', 'w_30_31', 'w_31_34', 'w_34_32', 'w_32_33'],
    ports: [],
    focus: 360,
    points: [
      'HUB **正面**的口接 **30**（颈俯仰），再依次串 **31**（头俯仰）→ **34**（嘴）→ **32**（头偏航）→ **33**（头横滚）。',
      '注意顺序：**34 号（嘴）在 32 前面**，不是按编号从小到大串。',
      '每个舵机两个口一进一出，线从上一个的空口接到下一个；33 的空口留给下一步接 HAT。',
    ],
    warn: '最容易接错的一段：不是 30→31→32→33→34，而是 30→31→34→32→33。插完对着编号再数一遍。',
    badges: ['30 → 31 → 34 → 32 → 33', '34 在 32 前面', '每颗一进一出'],
  },
  {
    n: 5,
    group: '舵机总线',
    groupEn: 'BUS',
    title: '头部串末端 → HAT',
    short: '33 → HAT J14',
    railSub: 'J14 / J13 · 3P 白端子',
    sub: '33 号的线插 J14（板子最右边的 3P 白端子）',
    nodes: ['s33', 'hat'],
    wires: ['w_33_hat'],
    ports: ['J14', 'J13'],
    focus: 650,
    points: [
      '33 号舵机的线插 HAT 的 **J14**：板子最右边那个 **3P 白端子**；**J13** 与它并联，是另一个同样的口，别两个都插。',
      '3 针脚序：**1 = GND，2 = +BATT，3 = DATA**。',
      '**HAT 没有单独的电池口**：它的电就是顺着这根线、从头部串送上来的，再由 HAT 降到 5 V 给主控。',
    ],
    warn: '这根线是 HAT 的总线供电入口，插反或错位会出问题；断电插拔，按端子防呆方向插到底。沙盘为走线清晰把 J14 画在左侧，实物上它是最右边的 3P 白端子，认丝印和防呆口。',
    pins: {
      title: 'HAT J14 / J13 · 3P 白端子',
      note: 'J13 与 J14 并联，只插一个；1=GND，2=+BATT，3=DATA。',
      items: [
        { n: '1', label: 'GND' },
        { n: '2', label: '+BATT' },
        { n: '3', label: 'DATA' },
      ],
    },
    badges: ['J13 并联', 'HAT 无单独电池口', '由头部串供电'],
  },
  {
    n: 6,
    group: '主控与外设',
    groupEn: 'HAT & I/O',
    title: 'HAT 与主控对插',
    short: 'HAT ↔ 主控',
    railSub: '40 针排母 ↔ 40 针排针',
    sub: 'HAT 背面的 40 针排母插在 Radxa 的 40 针排针上',
    nodes: ['hat', 'radxa'],
    wires: [],
    ports: ['J4'],
    focus: 840,
    points: [
      'HAT 背面（**J4**）的 **40 针排母**，直接插在 **Radxa ZERO 3W** 的 40 针排针上，不用线。',
      '叠好后 HAT 在 Radxa 上面，是一摞；装进头里之前确认排针没有错位、压到底。',
      '摄像头、ToF 的接法见后面两步；HAT 和主控的供电关系见第 5 步。',
    ],
    warn: '40 针排针容易插偏：先对齐第一针和板边，再压到底；断电对插，别把排针压弯。',
    badges: ['不用线', 'J4 · 40 针排母', 'HAT 叠在 Radxa 上', '对准压到底'],
  },
  {
    n: 7,
    group: '主控与外设',
    groupEn: 'HAT & I/O',
    title: 'ToF → HAT J5',
    short: 'ToF → J5',
    railSub: '4 根散线，只供 3.3 V',
    sub: 'VL53L5CX 模块，4 根散线',
    nodes: ['tof', 'hat'],
    wires: ['w_tof_gnd', 'w_tof_3v3', 'w_tof_sda', 'w_tof_scl'],
    ports: ['J5'],
    focus: 960,
    points: [
      'ToF 用 ST **VL53L5CX**（8×8 测距）模块，4 根散线接 HAT 的 **J5**（4 针 JST-SH，I²C）。',
      'J5 脚序：**1 = GND，2 = 3V3，3 = SDA，4 = SCL**。',
      '模块自己的丝印通常是 **VCC 在前、GND 在后**，和 J5 的顺序不一样：别按排列直接对插，**逐根对着丝印接**——VCC→3V3、GND→GND、SDA→SDA、SCL→SCL。',
      '**只供 3.3 V**，不要接 5 V；模块如果还引出 LPn、INT 等脚，本机不接。',
      '不要买成 VL53L0X / VL53L7CX。',
    ],
      warn: '线的颜色是示意；ToF 在头上的具体安装位置是示意。脚序以模块丝印和主仓库 3D 接线图为准。',
    pins: {
      title: 'HAT J5 · ToF（4 针 JST-SH）',
      note: '模块丝印顺序常是 VCC 在前、GND 在后 → 逐根对丝印；只供 3.3 V；LPn / INT 不接。',
      items: [
        { n: '1', label: 'GND' },
        { n: '2', label: '3V3' },
        { n: '3', label: 'SDA' },
        { n: '4', label: 'SCL' },
      ],
    },
    badges: ['只供 3.3 V', '逐根对丝印', 'LPn / INT 不接', 'VL53L5CX'],
  },
  {
    n: 8,
    group: '主控与外设',
    groupEn: 'HAT & I/O',
    title: '摄像头 → 主控 CSI',
    short: '摄像头 → CSI',
    railSub: '直连主控，不经过 HAT',
    sub: '排线直接进主控，不经过 HAT',
    nodes: ['cam', 'radxa'],
    wires: ['w_cam'],
    ports: ['CSI'],
    focus: 1000,
    points: [
      '摄像头用**排线**接主控自己的 **CSI** 口，**不走 HAT**。',
      '**金手指朝向要对**（排线触点面对接口里的触点），插好后**压下锁扣**。',
      '**4–15 cm** 短线足够——主控和摄像头都在头里，别绕远。',
    ],
      warn: '排线断电插。摄像头型号与 CSI 口在主控上的具体位置是示意，以实物丝印和主仓库 3D 接线图为准。',
    badges: ['直连主控', '不经过 HAT', '金手指朝向', '压好锁扣', '4–15 cm'],
  },
  {
    n: 9,
    group: '主控与外设',
    groupEn: 'HAT & I/O',
    title: '扬声器 → HAT J1',
    short: '扬声器 → J1',
    railSub: '绿色螺丝端子，无极性',
    sub: '扬声器装在 33 号上方，两根线接 J1 绿色端子',
    nodes: ['spk', 's33', 'hat'],
    wires: ['w_spk'],
    ports: ['J1'],
    focus: 650,
    points: [
      '扬声器装在 **33 号舵机上方**，两根线接 HAT 的 **J1**（绿色螺丝端子，**5 W**）。',
      '喇叭两根线**没有严格极性要求**；端子上有 + / − 丝印，按丝印接、拧紧就行。',
    ],
    warn: '断电接线；螺丝端子别压到线皮，拧紧后轻拉一下确认不松。',
    badges: ['装在 33 号上方', 'J1 绿色螺丝端子', '无极性要求'],
  },
  {
    n: 10,
    group: '收尾',
    groupEn: 'WRAP-UP',
    title: 'HAT 上其余的口',
    short: 'HAT 其余口',
    railSub: '麦克风 / RS-485 / 预留 / U12',
    sub: '麦克风、RS-485、预留口与板载 IMU',
    nodes: ['hat'],
    wires: [],
    ports: ['J1', 'J2', 'J9', 'J3', 'J11', 'J7', 'J8', 'J6', 'U12'],
    focus: 830,
    points: [
      '**J1**：扬声器（第 9 步已接）。',
      '**J2 / J9**：外接麦克风；**MK1** 是板载麦克风。',
      '**J3 / J11**：4 针 RS-485（标 3 A max），这只鸭子**不用**。',
      '**J7 / J8**：预留扩展口，**只供 3.3 V**；**J6** 预留（原打算接风扇），只供 3.3 V，没上板验证过。',
      '**U12**：板载 IMU，本机**不用**——IMU 用总线上的自研小板（ID 200）。',
    ],
    warn: 'J7 / J8 / J6 只供 3.3 V，别拿它们当 5 V 电源接负载。',
    badges: ['J2/J9 麦克风', 'J3/J11 不用', 'J7/J8 3.3V 预留', 'J6 预留', 'U12 不用'],
  },
]

// 完整文字版接线表：沙盘的等价文字替代，也方便打印出来核对
export const WIRING_TABLE = [
  {
    group: '电源',
    en: 'POWER',
    rows: [
      {
        step: 1,
        from: 'NP-F550 电池',
        to: '香蕉板',
        cable: '铜柱直插（不用线）',
        pins: '2.5 mm 香蕉头铜柱朝下 → 电池触点孔',
        note: '香蕉板横放在电池仓顶部，元件面朝上；正常电流 3–5 A，往 HUB 的线别太细。',
      },
      {
        step: 2,
        from: '香蕉板',
        to: 'HUB J3 电源焊盘',
        cable: '红 +BATT、黑 GND 两根（焊接）',
        pins: '红 → J3-1（+BATT）；黑 → J3-2（GND）',
        note: 'HUB 所有舵机口 GND / +BATT / DATA 并联；焊点绝缘，装电池前先查短路。',
      },
    ],
  },
  {
    group: '双腿 + IMU',
    en: 'LEGS + IMU',
    rows: [
      {
        step: 3,
        from: 'HUB 背面口',
        to: '右腿 10–14',
        cable: '3 芯总线',
        pins: '10 髋偏航 → 11 髋横滚 → 12 髋俯仰 → 13 膝 → 14 踝',
        note: '每颗舵机两个口，一进一出；线从上一个空口接到下一个。',
      },
      {
        step: 3,
        from: 'HUB 背面口',
        to: '左腿 20–24',
        cable: '3 芯总线',
        pins: '20 髋偏航 → 21 髋横滚 → 22 髋俯仰 → 23 膝 → 24 踝',
        note: '同上；HUB 背面三个口等价，左右按线够得着来。',
      },
      {
        step: 3,
        from: 'IMU 小板（ID 200）',
        to: 'HUB 中间口',
        cable: '3 芯总线',
        pins: '接 HUB 背面中间口',
        note: '固定在电池仓背板；元件面朝前、白色端子朝上；与舵机同一根总线。',
      },
    ],
  },
  {
    group: '头部',
    en: 'HEAD',
    rows: [
      {
        step: 4,
        from: 'HUB 正面口',
        to: '头部串 → 33',
        cable: '3 芯总线',
        pins: '30 颈俯仰 → 31 头俯仰 → 34 嘴 → 32 头偏航 → 33 头横滚',
        note: '34（嘴）在 32 前面，别按编号顺序串。',
      },
      {
        step: 5,
        from: '33 号舵机',
        to: 'HAT J14',
        cable: '3 芯总线，3P 白端子（J13 并联）',
        pins: '1=GND，2=+BATT，3=DATA',
        note: 'J14 是最右的 3P 白端子；J13 并联、只插一个。HAT 没有单独电池口，电从头部串送上来，再降到 5 V 给主控。',
      },
      {
        step: 6,
        from: 'HAT 背面 J4',
        to: 'Radxa ZERO 3W',
        cable: '40 针排母 ↔ 40 针排针（不用线）',
        pins: '直接对插；HAT 叠在主控上',
        note: '对齐第一针、压到底；断电操作。',
      },
    ],
  },
  {
    group: '外设',
    en: 'PERIPHERALS',
    rows: [
      {
        step: 7,
        from: 'ToF（VL53L5CX）',
        to: 'HAT J5',
        cable: '4 根散线，4 针 JST-SH（I²C）',
        pins: '1=GND，2=3V3，3=SDA，4=SCL',
        note: '模块丝印常是 VCC 在前、GND 在后 → 逐根对丝印；只供 3.3 V；LPn / INT 不接；别买成 VL53L0X / VL53L7CX。',
      },
      {
        step: 8,
        from: '摄像头（IMX219）',
        to: '主控 CSI',
        cable: 'CSI 排线（4–15 cm）',
        pins: '直连主控 CSI，不经过 HAT',
        note: '金手指朝向要对，插好后压好锁扣；断电插。',
      },
      {
        step: 9,
        from: '扬声器（8Ω 2W）',
        to: 'HAT J1',
        cable: '2 根线，绿色螺丝端子（5 W）',
        pins: '无极性要求，按端子丝印 + / − 接',
        note: '扬声器装在 33 号舵机上方；螺丝拧紧、别压线皮。',
      },
    ],
  },
  {
    group: 'HAT 其余口',
    en: 'SPARE PORTS',
    rows: [
      {
        step: 10,
        from: 'HAT 其余口',
        to: '—',
        cable: '—',
        pins:
          'J1 扬声器（已接）；J2 / J9 外接麦克风；J3 / J11 RS-485（不用）；J7 / J8 预留只供 3.3 V；J6 预留只供 3.3 V；U12 板载 IMU 不用',
        note: '本机 IMU 用总线小板（ID 200）；J7 / J8 / J6 别接 5 V 负载；MK1 是板载麦克风。',
      },
    ],
  },
]

// 部件与接口参考表（节点级）
export const WIRING_NODES = [
  {
    id: 'bat',
    name: 'NP-F550 电池',
    where: '躯干后部电池仓，触点朝上',
    note: '主电从这里出；装电池前先完成第 2 步并查短路。',
  },
  {
    id: 'banana',
    name: '香蕉板',
    where: '横放在电池仓顶部，铜柱朝下插电池触点孔',
    note: '两根 2.5 mm 香蕉头铜柱就是插头；中间焊盘出红黑电源线。',
  },
  {
    id: 'hub',
    name: 'HUB 集线板',
    where: '平放在 10、20 号舵机上方',
    note: 'J3 电源焊盘（1 +BATT / 2 GND）；背面三口 = 右腿 / IMU / 左腿（等价）；正面一口 = 头部串。',
  },
  {
    id: 'imu',
    name: 'IMU 小板（ID 200）',
    where: '固定在电池仓背板；元件面朝前、白色端子朝上',
    note: '接 HUB 背面中间口，和舵机同一根总线；不是 HAT 上的 U12。',
  },
  {
    id: 'legs',
    name: '右腿 10–14 / 左腿 20–24',
    where: '从 HUB 往下串',
    note: '10/20 髋偏航 → 11/21 髋横滚 → 12/22 髋俯仰 → 13/23 膝 → 14/24 踝；每颗两个口一进一出。',
  },
  {
    id: 'head',
    name: '头部串 30 → 31 → 34 → 32 → 33',
    where: 'HUB 正面口一路串到 HAT',
    note: '30 颈俯仰、31 头俯仰、34 嘴、32 头偏航、33 头横滚；34 在 32 前面。',
  },
  {
    id: 'hat',
    name: 'RPI Robot HAT',
    where: '叠在 Radxa ZERO 3W 上，一起装在头里',
    note: 'J14/J13 总线入口；J5 ToF；J1 扬声器；J4 40 针排母；J2/J9 麦克风；J3/J11 RS-485 不用；J7/J8、J6 只供 3.3 V；U12 板载 IMU 不用。',
  },
  {
    id: 'radxa',
    name: 'Radxa ZERO 3W 主控',
    where: 'HAT 下面；和 HAT 一起装在头里',
    note: '40 针排针接 HAT；CSI 口直接接摄像头排线；HAT 没有单独电池口，电从头部串经 J14 送上来再降到 5 V。',
  },
  {
    id: 'tof',
    name: 'ToF（VL53L5CX）',
    where: '头部面板、摄像头附近（安装位置为示意）',
    note: '4 根散线接 HAT J5；只供 3.3 V；模块丝印顺序可能与 J5 不同。',
  },
  {
    id: 'cam',
    name: '摄像头（IMX219 160°）',
    where: '头部；主控和摄像头都在头里',
    note: 'CSI 排线直连主控 CSI，不经过 HAT；4–15 cm 短线足够。',
  },
  {
    id: 'spk',
    name: '扬声器（8Ω 2W）',
    where: '装在 33 号舵机上方',
    note: '两根线接 HAT J1 绿色螺丝端子，无极性要求。',
  },
]

// 上电前检查清单（可勾选，localStorage 持久化）
export const WIRING_CHECKLIST = [
  {
    id: 'power-off',
    title: '全程断电',
    text: '电池还没装、总电源断开；接线、焊接、插拔都在断电状态下做，不要带电插拔舵机总线。',
  },
  {
    id: 'j3',
    title: 'J3 极性与短路',
    text: '香蕉板 → HUB J3：红接 1（+BATT）、黑接 2（GND）；焊点绝缘；装电池前用万用表确认 1、2 之间没有短路。',
  },
  {
    id: 'legs',
    title: '双腿顺序',
    text: '右腿 HUB → 10 → 11 → 12 → 13 → 14；左腿 HUB → 20 → 21 → 22 → 23 → 24；每个插头插到底。',
  },
  {
    id: 'head',
    title: '头部串顺序',
    text: 'HUB 正面口 → 30 → 31 → 34 → 32 → 33；确认 34（嘴）在 32 前面。',
  },
  {
    id: 'j14',
    title: '33 → HAT J14',
    text: '33 号线插 J14（最右 3P 白端子），1=GND、2=+BATT、3=DATA；J13 并联，没有重复插线。',
  },
  {
    id: 'imu',
    title: 'IMU 接好且不混用',
    text: 'IMU 小板（ID 200）接 HUB 中间口，元件面朝前、白色端子朝上；若改用 I2C 模块（BNO085 / LSM6DSV16X），按《烧录和第一次使用》接 40 针 27/28 脚或 J5（别和 ToF 抢 J5），且不要与总线小板同时接。',
  },
  {
    id: 'stack',
    title: 'HAT 与主控',
    text: 'HAT 的 40 针排母对准 Radxa 的 40 针排针、压到底；确认 HAT 无单独电池口，电源来自头部串。',
  },
  {
    id: 'tof',
    title: 'ToF 接 J5',
    text: '4 根线逐根对丝印：1=GND、2=3V3、3=SDA、4=SCL；只供 3.3 V；LPn / INT 不接。',
  },
  {
    id: 'cam',
    title: '摄像头接 CSI',
    text: '排线直接插主控 CSI（不经过 HAT）；金手指朝向对、锁扣压好；断电插。',
  },
  {
    id: 'spk',
    title: '扬声器 J1 与其余口',
    text: '两根线接 HAT J1 绿色端子，拧紧、无极性要求；U12 板载 IMU 不用，J3/J11 RS-485 不用，J7/J8/J6 只供 3.3 V。',
  },
  {
    id: 'harness',
    title: '线束与收尾',
    text: '线束留活动余量，避开关节、螺丝和运动件；装回外壳前再确认没有线被夹住。',
  },
]

// 安全提醒
export const WIRING_SAFETY = [
  '接线、焊接、插拔前先断电；不要带电插拔舵机总线。',
  '核对极性：+BATT 与 GND 别接反；焊完先查短路，再装电池。',
  '焊点做好绝缘，别让裸线碰到板子或彼此。',
  '线束留活动余量，避开关节、螺丝和运动件。',
  '摄像头排线断电插；金手指朝向要对，压好锁扣。',
  'IMU 必须在第一次开机前接好；总线小板与 I2C 模块二选一，别混用。',
  '电池电压要留意：低电量只警告、不会自动关机；发现异常发热、异味或冒烟，立即断电。',
]

// IMU 二选一说明
export const WIRING_IMU_NOTE = {
  title: 'IMU 有两种接法，二选一，别混用',
  main: '本页沙盘按 BOM 主线的**总线 IMU 小板（ID 200）**画：接 HUB 中间口，元件面朝前、白色端子朝上。',
    alt: '也可以改用 I2C 的 **BNO085 或 LSM6DSV16X** 模块，但必须按当前《烧录和第一次使用》接（HAT J5 或 40 针的 27 / 28 脚；本页 ToF 已用 J5，别抢同一个口），并在**第一次开机前**接好；两种不要同时接。',
  detail:
    '第一次开机时鸭子会自己识别 IMU；第一次开机时没接好或不在位，后面可能认不到，要按《烧录和第一次使用》里的办法重新检测。',
  links: [
    { label: '《烧录和第一次使用》', href: WIRING_META.firstRunGuide },
        { label: '主仓库 3D 接线图（社区复刻）', href: WIRING_META.official3d },
  ],
}

// 来源与核对记录
export const WIRING_SOURCES = [
  {
        label: '主仓库 3D 接线图（fanhao375/microduck-replica · wiring3d，社区复刻）',
    href: WIRING_META.official3d,
    note: '零件位置、插头朝向与线束走向的最终依据；本页沙盘是示意图，不替代它。',
  },
  {
    label: '步骤原文 docs/wiring3d/app.js',
    href: WIRING_META.appSource,
    note: '10 步的标题、要点、警告逐条对照；本页步骤顺序（30→31→34→32→33、J14 在最右等）取自这里。',
  },
  {
    label: '《烧录和第一次使用》',
    href: WIRING_META.firstRunGuide,
    note: 'IMU 二选一（总线小板 / BNO085 或 LSM6DSV16X 接 J5 或 40 针 27/28 脚）、第一次开机前接好、低电量只警告等。',
  },
  {
    label: '飞特版标定文件 hd1910-calibration.option-a.toml',
    href: WIRING_META.calibration,
    note: '核对 10–14 / 20–24 / 30–34 的 ID ↔ 关节名；腿链上的关节名按这份文件标注。',
  },
  {
    label: '复刻主仓库',
    href: WIRING_META.repo,
    note: 'BOM、镜像、装配资料与更新记录的入口；动手前以仓库当前内容为准。',
  },
]

export const WIRING_DISCLAIMER =
  '本页是独立整理的学习笔记，不是官方教程，与 Pollen Robotics / Hugging Face 无隶属关系。资料核对日期 2026-12-15；硬件版本、镜像与软件会更新，动手前请核对原始仓库与实物丝印。'
