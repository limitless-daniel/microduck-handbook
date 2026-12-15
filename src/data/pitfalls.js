// Pitfalls data — Curator.
// 28 real, sourced traps across sourcing / printing / assembly / wiring /
// software / first run / safety. Every entry is grounded in research/brief.md,
// the upstream 《踩坑记录》, CAD README, BOM README, or 《烧录和第一次使用》
// (all verified 2026-12-15 — see research/content-notes.md).
//
// Shape: id, category, severity ('high' | 'medium' | 'low'), featured, title,
// symptom, cause, fix, tags, source { label, url }.

export const SAFETY_ANCHOR = 'safety'
export const VERIFIED_AT = '2026-12-15'

const SRC = {
  pitfallLog: {
    label: '上游《踩坑记录》',
    url: 'https://github.com/fanhao375/microduck-replica/blob/master/踩坑记录.md',
  },
  firstUse: {
    label: '上游《烧录和第一次使用》',
    url: 'https://github.com/fanhao375/microduck-replica/blob/master/software/image/%E7%83%A7%E5%BD%95%E5%92%8C%E7%AC%AC%E4%B8%80%E6%AC%A1%E4%BD%BF%E7%94%A8.md',
  },
  cadReadme: {
    label: 'CAD 仓库 README（打印 / 装配 / 许可）',
    url: 'https://github.com/fanhao375/microduck-replica-cad',
  },
  bom: {
    label: '上游 BOM（2026-11-02）',
    url: 'https://github.com/fanhao375/microduck-replica/blob/master/BOM/README.md',
  },
  replicaReadme: {
    label: '复刻主仓 README',
    url: 'https://github.com/fanhao375/microduck-replica',
  },
  s288: {
    label: 'Microduck-S288 README',
    url: 'https://github.com/Qiaozhi012/microduck-s288',
  },
  xboxPad: {
    label: '上游《Xbox 手柄蓝牙反复断线》',
    url: 'https://github.com/fanhao375/microduck-replica/blob/master/docs/Xbox%E6%89%8B%E6%9F%84%E8%93%9D%E7%89%99%E5%8F%8D%E5%A4%8D%E6%96%AD%E7%BA%BF-20261208.md',
  },
}

export const pitfallCategories = [
  { id: 'all', label: '全部', en: 'ALL' },
  { id: 'sourcing', label: '采购', en: 'SOURCING' },
  { id: 'printing', label: '打印', en: 'PRINTING' },
  { id: 'assembly', label: '装配', en: 'ASSEMBLY' },
  { id: 'wiring', label: '接线', en: 'WIRING' },
  { id: 'software', label: '软件', en: 'SOFTWARE' },
  { id: 'firstrun', label: '首跑', en: 'FIRST RUN' },
  { id: 'safety', label: '安全', en: 'SAFETY' },
]

export const severityMeta = {
  high: {
    label: '高风险',
    short: '高',
    hint: '可能装不上、烧板或直接翻车，先看',
  },
  medium: {
    label: '常见坑',
    short: '中',
    hint: '不致命，但会多花一个晚上',
  },
  low: {
    label: '小坑',
    short: '低',
    hint: '顺手避开就好',
  },
}

export const pitfalls = [
  /* ------------------------------ 采购 ------------------------------ */
  {
    id: 'npf550-battery',
    category: 'sourcing',
    severity: 'high',
    featured: true,
    title: '电池买成 NP-F970：装不进去，还重得离谱',
    symptom:
      '照图纸文件名 np_f970 下单了 NP-F970，到手发现电池仓塞不下；整机重量也明显不对。',
    cause:
      '上游网格沿用了 np_f970 的占位命名，实物其实是 NP-F550（2S，约 39 × 21 × 71 mm）。真 NP-F970 厚约 60 mm，装不进去，而且约 300 g，会吃掉整机预算的三分之一。',
    fix:
      '只买 NP-F550（BOM 第 9 项，2S / 6.6–8.4 V）。满电 8.4 V 正好等于 HD-1910 的电压上限，刚充满别直接堵转测试；长期存放按 3.8 V/cell。',
    tags: ['NP-F550', '电池', 'BOM'],
    source: SRC.pitfallLog,
  },
  {
    id: 'tof-model',
    category: 'sourcing',
    severity: 'high',
    featured: true,
    title: 'ToF 买错型号：L0X 不认，L7CX 固件不认，L8CX 大板装不进',
    symptom:
      '买了 VL53L0X 或 VL53L7CX，上电没读数、固件直接报错；换成 VL53L8CX，板子又塞不进脸壳。',
    cause:
      '官方 tof 固件只认 VL53L5CX（revision 0x02）和 VL53L8CX（0x0C）；L7CX 是另一颗 90° 宽视场芯片，不是改个 ID 能绕过去的。常见 L8CX 模块长 33.4 mm、孔距 28 mm，而脸壳孔距是 20 mm。',
    fix:
      '认准 BOM 第 12 项「VL53L5X V2 ToF 模块」（VL53L5CX，孔距 20 mm，板体约 15.8 × 10 mm）。选型顺序：先看固件认不认，再看板子塞不塞得进；不要买成 VL53L0X / VL53L7CX。',
    tags: ['ToF', 'VL53L5CX', '传感器'],
    source: SRC.pitfallLog,
  },
  {
    id: 'servo-model',
    category: 'sourcing',
    severity: 'medium',
    featured: false,
    title: '舵机别买错：HD-1910 才配飞特版，脚序和 XL330 相反',
    symptom:
      '买了 HL-2915 或 XL330，装不上、带不动；或者自己压线后接上没反应。',
    cause:
      '飞特版只认 HD-1910（HD-1910M / C001）；HL-2915 是 9–14 V 舵机，2S 电池带不动，脚序也相反。HD-1910 脚序 1=Signal / 2=Vcc / 3=GND；XL330 是 1=GND / 2=Vcc / 3=Signal。两种线间距不同（2.0 vs 2.5 mm）一般插不进对方，但自己压线可能压反；中间那根一定是 V。',
    fix:
      '按 BOM 买飞特 HD-1910M ×15（单价 120，可拼团）。飞特版与 XL330 版的打印配合件、舵机线和电子件都不能混用；自己压线后先用万用表点一遍再上电。',
    tags: ['HD-1910', 'XL330', '舵机', '脚序'],
    source: SRC.pitfallLog,
  },
  {
    id: 'hidden-costs',
    category: 'sourcing',
    severity: 'medium',
    featured: false,
    title: '只按 BOM 备钱：工具、充电器、螺纹胶和运费都还没算',
    symptom:
      'BOM 合计 ¥2,969.23，实际结账多出好几百；装到一半发现还缺充电器、螺纹胶或工具。',
    cause:
      'BOM 是外购件 + 打印件的采购记录，不含 NP-F550 充电器、螺纹胶、螺丝刀 / 内六角 / 镊子 / 万用表等工具，也不含运费与试错补件。Radxa Zero 3W 低配裸板还可能没有排针、没有存储，需要自己焊 2×20 排针并另配高耐久 TF 卡。',
    fix:
      '预算在 BOM 之外留 10–15% 余量；下单前把工具、充电器、螺纹胶、备用 TF 卡与运费列一张自己的清单；Radxa 买前确认是否带排针与存储（BOM 写「2G 带排针，1G 也可」）。',
    tags: ['预算', '工具', '隐藏成本'],
    source: SRC.bom,
  },
  {
    id: 'urt2-adapter',
    category: 'sourcing',
    severity: 'medium',
    featured: false,
    title: 'URT2 调试板插不上飞特线：2.0 mm 线对不上 TTL 口',
    symptom:
      'BOM 买了飞特 URT2 调试板想台架改 ID，却发现舵机线插不进 TTL 口；或先给舵机上电再插 USB，总线直接不通。',
    cause:
      'HD-1910 原装线是 AMP2.0-3P（2.0 mm 间距），URT2 的 TTL 口比它大，板子没有 2.0 mm 口。另外 URT2 逻辑电来自 USB：先给舵机上电再插 USB，可能把总线电平拉死。',
    fix:
      '不想折腾转接就跳过 URT2，直接用主板 Studio（/dev/ttyS2）给舵机编号；一定要用 URT2：买 PH2.0 3P 端子线对焊转接，或临时剪一根舵机线按 S / V1 / G 接（V 接错会烧），并先插 USB 再给舵机上电。',
    tags: ['URT2', '调试板', '配 ID', '2.0 mm'],
    source: SRC.pitfallLog,
  },

  /* ------------------------------ 打印 ------------------------------ */
  {
    id: 'mixed-version-parts',
    category: 'printing',
    severity: 'high',
    featured: true,
    title: '打印件混版本：飞特版和 XL330 版的配合件不能混用',
    symptom:
      '拿 XL330 的打印包给飞特舵机用，舵盘装不进；或者拿飞特版 3MF 当 XL330 的打印包。',
    cause:
      '两款舵机外形接近，但 HD-1910 舵盘凸出、XL330 凹进去，8 个配合件（左右上腿、小腿、躯干底座、偏航转横滚、轴承滚轮、上腿加固板、偏航横滚运动等）都改了。XL330 版目前没有整套 3MF，要从 v1.1 SolidWorks 导出 STL 再切片。',
    fix:
      '先确认舵机版本，再选打印资料：飞特版用 12-15 版 3MF；XL330 版用 v1.1 SolidWorks（57 个文件）自行导出。两版配合件不能混用，飞特版排盘工程不能当 XL330 打印包。',
    tags: ['3MF', 'XL330', '版本'],
    source: SRC.cadReadme,
  },
  {
    id: 'print-preset',
    category: 'printing',
    severity: 'medium',
    featured: false,
    title: '直接按 3MF 预设切片：打印机、喷嘴和耗材都不是你的',
    symptom:
      '打开 3MF 直接切片，第一层就不对；或打出来的颜色 / 材料与说明不一致。',
    cause:
      '12-15 版 3MF 预设为 Bambu Lab P2S、0.4 mm 喷嘴、0.2 mm 层高；常规打印 5 盘：PETG 灰、PLA 橙、PLA 黄、PLA 白、TPU 95A 黄脚底。补打带开关口的右壳选第 4 盘；用铝件方案时还有第 6 盘（膝支撑），盘名写 PLA 但模型指向 1 号耗材（PETG）。',
    fix:
      '切片前先切到自己的打印机与喷嘴，逐盘核对耗材；需要 TPU 的件单独移到 TPU 盘；用铝件方案时按配套要求核对第 6 盘材料；不确定就对照 CAD 仓库 README 的「五盘摆盘与耗材」。',
    tags: ['3MF', '切片', '耗材', 'Bambu P2S'],
    source: SRC.cadReadme,
  },
  {
    id: 'soft-mouth-tpu',
    category: 'printing',
    severity: 'medium',
    featured: false,
    title: '软嘴和软下巴打成硬 PLA：BOM 写了建议 TPU',
    symptom:
      '照着 3MF 第 3 盘直接打出软嘴顶部和软下巴，装好发现是硬邦邦的 PLA，不像“软嘴”。',
    cause:
      '第 3 盘在 3MF 工程里设为 PLA；BOM 备注写的是软嘴顶部、软下巴「建议改用 TPU 软料」。两者并不矛盾——工程默认按 PLA 排盘，想要柔软效果要自己换材料。',
    fix:
      '把软嘴顶部、软下巴移到单独的 TPU 盘切片；脚和眼睛仍用 PLA。只用默认 5 盘也能装，只是嘴部手感不同。',
    tags: ['TPU', '3MF', '软嘴'],
    source: SRC.cadReadme,
  },
  {
    id: 'roller-tpu',
    category: 'printing',
    severity: 'low',
    featured: false,
    title: '轮滑件按 BOM 材料栏打 PLA：合体轮胎其实要 TPU',
    symptom:
      '照 BOM 材料栏把合体轮胎打成 PLA，装上去又硬又滑；或者把轮滑件当成必装件一起打了。',
    cause:
      'BOM 材料栏仍写 PLA，但 CAD 说明和 11-19 版轮滑工程要求合体轮胎用 TPU（4 个）。合体轮胎 ×4、滚轮叶片 ×2、轴承滚轮 ×2、6×12×3 轴承 ×4 都是轮滑选装，普通走路不需要。',
    fix:
      '想玩轮滑再打：合体轮胎用 TPU，参考 11-19 版轮滑工程与 CAD README；普通鸭子先不打轮滑件，省材料也省时间。',
    tags: ['TPU', '轮滑', '选装'],
    source: SRC.cadReadme,
  },

  /* ------------------------------ 装配 ------------------------------ */
  {
    id: 'servo-id',
    category: 'assembly',
    severity: 'high',
    featured: true,
    title: '新舵机出厂 ID 全是 1：15 颗一起接，分不清谁是谁',
    symptom:
      '把 15 颗舵机一起接上总线，扫描时全都应答；写 ID 时不知道写到了哪一颗，或者几颗一起“撞号”。',
    cause:
      '新舵机出厂默认 ID 都是 1。飞特版要的分配是：右腿 10–14、左腿 20–24、颈 / 头 / 嘴 30–34（30 neck_pitch、31 head_pitch、32 head_yaw、33 head_roll、34 mouth）；总线 IMU 小板是 ID 200。',
    fix:
      '设 ID 时一次只接一颗：用主板 Studio（串口 /dev/ttyS2，烧好 1104 镜像就能当调试板）或 URT2 台架改；改成目标 ID 后贴标签（关节名 + ID），断电换下一颗，直到 15 个位置都齐。',
    tags: ['舵机 ID', '总线', '/dev/ttyS2'],
    source: SRC.firstUse,
  },
  {
    id: 'servo-center-tighten',
    category: 'assembly',
    severity: 'medium',
    featured: false,
    title: '先锁紧再归中 / 螺丝一次拧死：行程偏移、塑料件变形',
    symptom:
      '装完发现某些关节转不到位置、两边不对称；或者打印件被螺丝压裂、舵机发出异响。',
    cause:
      '舵机类关节件没先通电归中位就锁紧，零位会带偏；螺丝单边一次拧死会让塑料件变形；塑料件过度锁紧会滑牙或开裂。',
    fix:
      '装配前先通电归中位再锁紧舵机；螺丝对角分步预紧，塑料件别过度锁紧；左右对称件（髋 / 大腿 / 小腿 / 踝脚）区分左右；每完成一个活动关节，手动转一次检查干涉、卡滞和异响。',
    tags: ['舵机中位', '螺丝', '装配顺序'],
    source: SRC.cadReadme,
  },
  {
    id: 'left-right-cable',
    category: 'assembly',
    severity: 'medium',
    featured: false,
    title: '左右件装反、线被外壳夹住：合壳前没试，合壳后返工',
    symptom:
      '装完发现两条腿不对称，或某个关节一动就卡、线皮被夹破；合壳后 HUB 开关拨不到。',
    cause:
      '左右对称件外形接近，容易装反；线束没留活动余量，会在关节转动时被拉扯或被螺丝压住。12-15 版右壳（第 4 盘）为 HUB 拨动开关预留了开口，合壳前不试装就可能被外壳挡住或夹线。',
    fix:
      '左右件按说明书逐件确认；线缆统一固定、预留关节活动余量，避开关节和螺丝；合壳前先试装 HUB 开关，确认拨杆能左右拨动、导线没被夹住，再拧紧外壳。',
    tags: ['左右', '线束', 'HUB 开关'],
    source: SRC.cadReadme,
  },

  /* ------------------------------ 接线 ------------------------------ */
  {
    id: 'tof-wiring',
    category: 'wiring',
    severity: 'high',
    featured: true,
    title: 'ToF 接 J5 线序对不上：丝印 VCC 在前，J5 是 GND 在前',
    symptom:
      'ToF 没读数、I²C 扫不到；严重时模块发烫或损坏。',
    cause:
      'HAT J5 的脚序是 1=GND、2=3V3、3=SDA、4=SCL；VL53L5CX 模块丝印常是 VCC 在前、GND 在后，顺序不同。J5 只供 3.3 V；LPn / INT 不接。',
    fix:
      '断电后按丝印逐根对：模块 VCC → J5 的 3V3，GND → GND，SDA / SCL 对应；只接 4 根，不接 LPn / INT；确认无误再上电。',
    tags: ['ToF', 'J5', 'I²C', '3.3 V'],
    source: SRC.replicaReadme,
  },
  {
    id: 'camera-cable',
    category: 'wiring',
    severity: 'high',
    featured: false,
    title: '摄像头排线插进去了却没画面：两端触点都要对',
    symptom:
      'Studio 摄像头页只有测试画面 / 认不到摄像头；或系统里能看到 /dev/video0 却没有图像。',
    cause:
      '排线插头“插进去了”不等于触点接通：两端裸露金属触点都要对准插座内的金属弹片。ZERO 3W 配 IMX219 用 22 pin → 15 pin、同面触点排线；排线正反或接触不对时，驱动会报读寄存器失败。',
    fix:
      '关机、断开所有供电后再插；核对两端触点方向，平直插入并压好锁扣；主控和摄像头都在头里，4–15 cm 短线足够；插好重新开机才认。',
    tags: ['摄像头', 'IMX219', '排线', 'CSI'],
    source: SRC.pitfallLog,
  },
  {
    id: 'bus-chain',
    category: 'wiring',
    severity: 'medium',
    featured: false,
    title: '舵机总线串联顺序错：整条链不通或某颗不应答',
    symptom:
      '某条腿或头部串有几颗舵机扫不到；或者摇杆一动，某个关节不动。',
    cause:
      '舵机是串联的：右腿 HUB → 10 → 11 → 12 → 13 → 14（踝）；左腿 HUB → 20 → 21 → 22 → 23 → 24；头部串 HUB → 30（颈俯仰）→ 31（头俯仰）→ 34（嘴）→ 32（头偏航）→ 33（头横滚），每个舵机两个口一进一出；33 再接到 HAT J14。HUB 背面三个口电气上等价，IMU 小板接中间口；插错口或漏接一进一出都会断链。',
    fix:
      '对照 3D 接线图逐步核对；确认总线 1 Mbps、终端接到 HAT J14；用 Studio 舵机页扫描，看缺哪几颗，再按串联顺序倒查。',
    tags: ['总线', 'HUB', '舵机链', 'J14'],
    source: SRC.replicaReadme,
  },
  {
    id: 'imu-setup',
    category: 'wiring',
    severity: 'high',
    featured: true,
    title: '两种 IMU 不要混用：小板和 I²C 模块只能二选一',
    symptom:
      '首次开机认不到 IMU，或标定 / 首跑一直卡在 IMU 步骤。',
    cause:
      'BOM 主线是总线 IMU 小板（ID 200），固定在电池仓背板，元件面朝前、白色端子朝上，线接 HUB 中间口。也可以用 I²C 模块（BNO085 或 LSM6DSV16X），但必须接 HAT J5 或 40 针 27 / 28 脚，并在第一次开机前接好；D1 版 HAT 板载 LSM6DSV16X 占 0x6A，外接模块要设 0x6B。两种不要同时接。',
    fix:
      '先选一种：照 BOM 主线用总线小板；或用 I²C 模块并按《烧录和第一次使用》接好、设对地址。第一次开机前接好，开机时鸭子会自己识别；换 IMU 或改安装方向后重新做方向校准。',
    tags: ['IMU', 'ID 200', 'BNO085', 'LSM6DSV16X'],
    source: SRC.firstUse,
  },
  {
    id: 'power-wiring',
    category: 'wiring',
    severity: 'high',
    featured: false,
    title: '香蕉板 → HUB 电源焊反 / 线太细：短路或走路掉电',
    symptom:
      '一上电就发烫、冒烟；或者站 / 走时整机掉电重启，日志同时中断。',
    cause:
      '香蕉板 → HUB J3 电源焊盘要红 +BATT 接 1、黑 GND 接 2；接反可能烧板。正常工作电流 3–5 A，起步冲击更大，细线 / 杜邦线扛不住；焊点裸露还可能短路。',
    fix:
      '焊接前断电、核对极性；用足够粗的线（16–18 AWG 级别，尽量短），焊点套热缩管绝缘；第一次上电先不接舵机、量电压；走路掉电先查供电与线径，别急着怀疑软件。',
    tags: ['香蕉板', 'HUB J3', '焊接', '供电'],
    source: SRC.pitfallLog,
  },

  /* ------------------------------ 软件 ------------------------------ */
  {
    id: 'image-mismatch',
    category: 'software',
    severity: 'high',
    featured: true,
    title: '镜像刷错板 / 刷错舵机版本：烧完不开机或舵机不动',
    symptom:
      '烧完 20261104 镜像后起不来，或者 Studio 打开了但舵机完全不对。',
    cause:
      '20261104 镜像只适用于「飞特 HD-1910 + Radxa ZERO 3W」；不是给 XL330，也不是给 Orange Pi Zero 3W、Radxa Cubie A7Z 或 S288。Radxa ZERO 3W 与 Orange Pi Zero 3W 名字相近，容易买错或刷错。',
    fix:
      '先看主板丝印，再下载对应镜像：Radxa ZERO 3W 用 1104 镜像；XL330 用官方软件栈；S288 用仓库的 Pi 部署流程；其他主板看复刻主仓对应入口。别把不同板卡的镜像混用。',
    tags: ['镜像', 'ZERO 3W', 'XL330', 'S288'],
    source: SRC.firstUse,
  },
  {
    id: 'flash-card',
    category: 'software',
    severity: 'medium',
    featured: false,
    title: '烧卡后点了“格式化” / 没核对哈希：启动异常还找不到原因',
    symptom:
      '烧完插回主板起不来；Windows 弹出“需要格式化”的提示，点了确定后卡里的系统没了。',
    cause:
      '烧录后 Windows 不认 ext4 分区，会提示格式化——不能点。镜像下载损坏也会导致启动异常；1104 发布页提供 SHA-256 校验值。',
    fix:
      '下载 .img.xz 与同名 .sha256，核对哈希；用 balenaEtcher（或 Rufus / Raspberry Pi Imager 自定义镜像）烧录；烧完提示格式化时点取消；出现怪问题先复查哈希与卡。',
    tags: ['镜像', '烧录', 'SHA-256', 'SD 卡'],
    source: SRC.firstUse,
  },
  {
    id: 'wifi-studio',
    category: 'software',
    severity: 'medium',
    featured: false,
    title: 'Studio 打不开：热点、IP、代理和 .local 总有一个在坑你',
    symptom:
      '手机搜不到 Microduck-xxxx 热点；或连上热点却打不开 http://10.42.0.1:8000/；或配网后电脑打开 duck-xxxx.local:8000 报 502。',
    cause:
      '首次开机约 3 分钟（扩分区、起名、认 IMU）；已连上家里 WiFi 时不开热点；安卓手机可能绕开无网 WiFi；Windows 开着 Clash 等代理时 .local 会被代理接走（502）；Studio 地址末尾要带 :8000。',
    fix:
      '首次开机多等 2 分钟，还不行断电重开；手机连热点选“保持连接”、关移动数据；配网后热点消失是正常的：Windows 用 http://duck-xxxx:8000/，Mac / iPhone 用 .local，安卓或都打不开就去路由器找 IP；开 TUN 的把局域网设直连。演示前在 Studio「更多」页设登录密码（热点密码 microduck 是公开的）。',
    tags: ['热点', 'Studio', '10.42.0.1:8000', 'Clash', '配网'],
    source: SRC.firstUse,
  },
  {
    id: 'gamepad',
    category: 'software',
    severity: 'medium',
    featured: false,
    title: '手柄配上了却不动 / 很快断开：先看档位，再看是不是换过卡',
    symptom:
      '雷神 G50 Pro 配对成功，但主程序收不到按键，手柄几十秒后自己关机；或换了一张卡后旧手柄连不上。',
    cause:
      'G50 Pro 这类手柄要拨到 X 档（Xbox）；S 档（Switch Pro）虽然能配对，但复刻镜像上主程序收不到按键。手柄只记最后一次配对的卡，换卡要重配。Xbox 手柄还可能在 BlueZ 下反复断线（2026-12-08 有专门记录）。',
    fix:
      'G50 Pro 背面拨 X 档；去 Studio 手柄页按向导配；也可以先用网页手柄。换卡后在当前卡上重新配一次。Xbox 手柄反复断线按上游《Xbox 手柄蓝牙反复断线》处理。',
    tags: ['手柄', 'G50 Pro', 'X 档', '蓝牙'],
    source: SRC.xboxPad,
  },

  /* ------------------------------ 首跑 ------------------------------ */
  {
    id: 'imu-calibration',
    category: 'firstrun',
    severity: 'high',
    featured: true,
    title: 'IMU 方向或零位没校好：一站起来就往一边倒 / 模型一接管就猛冲',
    symptom:
      '写完主程序后，站起来就往一侧倒；或模型接管后立刻朝一个方向冲、几秒就摔。',
    cause:
      'IMU 安装方向不对、舵机零位没校，或装法跟默认不一致却没有重校。主程序还会要求 20 秒内前倾 15–30° 验证方向；跳过前两步时按默认装法写入，装得不一样就会往一边倒。',
    fix:
      '按 Studio 上手清单走：舵机零位（腿伸直、头摆正、嘴闭上 → 一键校准）→ IMU 方向（摆正后 20 秒内前倾 15–30°；更准可站姿校准）→ 写进主程序（先坐 / 软着，会重启约 20 秒，扶好）→ 配手柄 → 测急停 → 站走。装法不一样就做一次站姿校准再写。',
    tags: ['IMU 方向', '零位', '标定', '上手清单'],
    source: SRC.firstUse,
  },
  {
    id: 'imu-not-found',
    category: 'firstrun',
    severity: 'medium',
    featured: false,
    title: 'IMU 步骤提示“主程序还没报用的是哪颗 IMU”',
    symptom:
      '上手清单卡在 IMU 方向，Studio 说主程序还没报 IMU；或标定模式一直等不到 IMU 读数。',
    cause:
      '多半是第一次开机时没认到 IMU：第一次开机前没接好、接线松动、地址不对（D1 版 HAT 板载 0x6A，外接 LSM6DSV16X 要 0x6B），或总线小板没接在 HUB 中间口。',
    fix:
      '先断电检查接线与地址；确认 IMU 在第一次开机前已接好，再开机；仍不行按上游指南用 SSH 运行 sudo microduck-firstboot --detect-imu-only --force，然后重启。',
    tags: ['IMU', '首次开机', '0x6B', '诊断'],
    source: SRC.firstUse,
  },
  {
    id: 'first-boot',
    category: 'firstrun',
    severity: 'medium',
    featured: false,
    title: '第一次开机等不及 / 旧镜像热点慢：以为板子坏了',
    symptom:
      '上电后搜不到热点、页面打不开，以为烧录失败；或者热点两分钟后才出现。',
    cause:
      '第一次开机要扩分区、起名 duck-xxxx、识别 IMU，约 3 分钟；旧版镜像在没有任何已保存 WiFi 时还要先等 45 秒才开热点。已连上家里 WiFi 时则不会开热点。',
    fix:
      '第一次开机给它 3 分钟（旧镜像再多等 2 分钟）；还没有就断电重开一次；若鸭子已连家里 WiFi，改用 duck-xxxx:8000 / .local 或路由器里的 IP。',
    tags: ['首次开机', '热点', '3 分钟'],
    source: SRC.firstUse,
  },
  {
    id: 'power-drop',
    category: 'firstrun',
    severity: 'high',
    featured: false,
    title: '站起 / 走路时整机突然掉电重启：多半是供电，不是软件',
    symptom:
      '站着或走两步突然整机断电重启，录像和系统日志同时中断；有时推摇杆也没反应。',
    cause:
      '十几颗舵机一起发力时的电流冲击，电池、线材或电源撑不住；主板 5 V 由 HAT 从同一路电降压，跟着掉。移动电源 / PD 诱骗线过流时可能退回 5 V，舵机力矩大降，主板也可能重启。',
    fix:
      '用 NP-F550 电池或能出大电流的电源（约 8 V、限流开大），线短而粗；刚充满 8.4 V 别直接堵转；先跑镜像自带策略，别急着把 P / D 或增益调高；持续掉电时先查供电与线径并记录电压。',
    tags: ['掉电', '供电', '电池', '移动电源'],
    source: SRC.pitfallLog,
  },

  /* ------------------------------ 安全 ------------------------------ */
  {
    id: 'estop',
    category: 'safety',
    severity: 'high',
    featured: true,
    title: '急停按错 / 摔倒后直接扶：按住 2 秒是关机，摔倒不会自动卸力',
    symptom:
      '测急停时按住 Select，鸭子直接坐下、卸力、关机；或摔倒后直接上手扶，鸭子还在用力挣扎。',
    cause:
      'Select 短按 = 马上卸力（急停）；按住 2 秒 = 坐下 + 卸力 + 关机，测急停时别按久。摔倒后不会自动卸力；低电量只警告，不会自动关机。',
    fix:
      '先学会急停再让它走：短按 Select 确认能马上卸力；软件上点 Studio 右上红色“卸力”或按空格。摔倒后先卸力再扶；低电量警告出现就停下充电；第一次试前滚翻 / 踢球留出空间。',
    tags: ['急停', 'Select', '卸力', '低电量'],
    source: SRC.firstUse,
  },
  {
    id: 'lipo-safety',
    category: 'safety',
    severity: 'high',
    featured: false,
    title: '锂电池当普通电池用：短路、过放、满电堵转都危险',
    symptom:
      '电池发烫、鼓包；或刚充满电一堵转就保护 / 掉电；长期不用后发现电池鼓了。',
    cause:
      'NP-F550 是 2S 锂电池（6.6–8.4 V），满电 8.4 V 正好等于 HD-1910 上限，零余量；短路会喷火；过放会损坏电芯；充电器不在 BOM 内，用错充电器有风险。',
    fix:
      '用带保护的 NP-F550 充电器并有人看护；别短路、别过放、别满电堵转；长期存放按 3.8 V/cell；鼓包 / 发烫立即停用；接线前断电，焊点绝缘。',
    tags: ['锂电', 'NP-F550', '充电', '安全'],
    source: SRC.pitfallLog,
  },
  {
    id: 'power-off',
    category: 'safety',
    severity: 'high',
    featured: false,
    title: '带电插拔 / 带电焊接：烧板往往只在一瞬间',
    symptom:
      '插拔舵机线或摄像头排线时冒火花、板子不亮；或焊完发现某路电源短路。',
    cause:
      '带电插拔舵机总线、摄像头排线、ToF 线都可能造成瞬间短路或浪涌；7.4 V 只进 HAT 对应输入，不能直接进主板 5 V 或 USB-C；飞线方案往 40 针灌 5 V 也没有保护。',
    fix:
      '接线、插拔、焊接前一律断电：关开关、拔电池；摄像头排线断电插；焊点绝缘；上电前先量极性与电压；用完先让系统关机（或手柄关机手势）再断电，别硬拔伤 SD 卡。',
    tags: ['断电', '焊接', '排线', '极性'],
    source: SRC.pitfallLog,
  },
]

/* ------------------------------------------------------------------ */
/*  Safety red lines — rendered at #safety (footer jumps here)         */
/* ------------------------------------------------------------------ */

export const safetyRules = [
  {
    id: 'power-off',
    num: '01',
    level: 'red',
    title: '先断电，再动手',
    body:
      '接线、插拔舵机总线 / 摄像头排线、焊接、换件之前，一律关开关、拔电池。不要带电插拔舵机总线；摄像头排线断电插。',
  },
  {
    id: 'polarity',
    num: '02',
    level: 'red',
    title: '先核对极性，再上电',
    body:
      '香蕉板 → HUB J3：红 +BATT 接 1、黑 GND 接 2；ToF 只供 3.3 V；7.4 V 只进 HAT 对应输入，不能直接进主板 5 V 或 USB-C。接反可能当场烧板。',
  },
  {
    id: 'battery',
    num: '03',
    level: 'red',
    title: '锂电池不是玩具',
    body:
      'NP-F550 是 2S 锂电（6.6–8.4 V），满电 8.4 V 正好是 HD-1910 上限。别短路、别过放、别满电堵转；用带保护的充电器并有人看护；鼓包 / 发烫立即停用；长期存放按 3.8 V/cell。',
  },
  {
    id: 'estop',
    num: '04',
    level: 'red',
    title: '先学会急停，再让它走',
    body:
      '手柄 Select 短按 = 马上卸力（急停）；按住 2 秒 = 坐下 + 卸力 + 关机，测急停时别按久。Studio 右上红色“卸力”或空格同样有效。摔倒后不会自动卸力：先卸力再扶。',
  },
  {
    id: 'low-battery',
    num: '05',
    level: 'amber',
    title: '低电量只警告，不会自动关机',
    body:
      '看到低电量警告就停下充电，别把电池放光；电压低时舵机可能突然没力，主板也可能重启。',
  },
  {
    id: 'space',
    num: '06',
    level: 'amber',
    title: '第一次试动作，先清场',
    body:
      '前滚翻、踢球、跳跃、起身都需要空间。桌面中间或地面软垫，周围清空，桌边有人护着；别让幼童、宠物靠近；无人看管时不要让它自己走。',
  },
  {
    id: 'heat',
    num: '07',
    level: 'amber',
    title: '会发热：主板、舵机、电池都要摸一摸',
    body:
      '舵机和主板会发热；主板在机身里散热差，到 85°C 会降频。跑完摸一下、闻一下；发烫 / 异味 / 异响就停机检查；别堵住散热孔，别让手指进关节。',
  },
]
