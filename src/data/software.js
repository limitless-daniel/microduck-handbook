// 首跑与操控页内容数据。
// 事实来源（2026-12-15 核对）：
// - fanhao375/microduck-replica《Radxa ZERO 3W：烧录和第一次使用》
// - 1104 整卡镜像发布页（microduck-replica-image-20261104）
// - 2026.12.9 / 2026.12.3 软件发布页
// 按钮名、页面位置、版本号与下载文件名可能随软件更新变化；
// 页面统一提示以 Studio 实际显示和原始发布页为准。

export const swLinks = {
  repo: 'https://github.com/fanhao375/microduck-replica',
  releases: 'https://github.com/fanhao375/microduck-replica/releases',
  guide: 'https://github.com/fanhao375/microduck-replica/blob/master/software/image/%E7%83%A7%E5%BD%95%E5%92%8C%E7%AC%AC%E4%B8%80%E6%AC%A1%E4%BD%BF%E7%94%A8.md',
  imageRelease: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-replica-image-20261104',
  imageFile: 'https://github.com/fanhao375/microduck-replica/releases/download/microduck-replica-image-20261104/microduck-replica-20261104.img.xz',
  imageSha: 'https://github.com/fanhao375/microduck-replica/releases/download/microduck-replica-image-20261104/microduck-replica-20261104.img.xz.sha256',
  imageSha256: '5a4b9e7e6030931b881c8bb664f74d046962dc65a698fa87bba0154ad189a1c4',
  softwareLatest: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-software-v2026.12.9',
  software1203: 'https://github.com/fanhao375/microduck-replica/releases/tag/microduck-software-v2026.12.3',
  stock1104: 'https://github.com/fanhao375/microduck-replica/blob/microduck-software-v2026.11.20/software/updater/stock1104/README.md',
  cubieA7z: 'https://github.com/fanhao375/microduck-replica/blob/master/radxa-cubie-a7z/image/README.md',
  orangePi: 'https://github.com/fanhao375/microduck-replica/blob/master/software/orangepi-zero3w/image/README.md',
  offline: 'https://github.com/fanhao375/microduck-replica/blob/master/software/studio/deploy/OFFLINE.md',
  modelsDoc: 'https://github.com/fanhao375/microduck-replica/blob/master/software/image/overlay/usr/share/doc/microduck/%E6%A8%A1%E5%9E%8B%E8%AF%B4%E6%98%8E.txt',
  licenseTxt: 'https://github.com/fanhao375/microduck-replica/releases/download/microduck-replica-image-20261104/microduck-replica-20261104-licenses.txt',
  modelsTxt: 'https://github.com/fanhao375/microduck-replica/releases/download/microduck-replica-image-20261104/microduck-replica-20261104-models.txt',
  thirdPartyTxt: 'https://github.com/fanhao375/microduck-replica/releases/download/microduck-replica-image-20261104/microduck-replica-20261104-third-party.txt',
  etcher: 'https://etcher.balena.io/',
  rpiImager: 'https://www.raspberrypi.com/software/',
}

export const swSections = [
  { id: 'preflight', num: '01', toc: '开跑前检查', label: '开跑前检查' },
  { id: 'flash', num: '02', toc: '下载与烧卡', label: '下载、校验、烧卡' },
  { id: 'first-boot', num: '03', toc: '首次开机配网', label: '首次开机与配网' },
  { id: 'studio', num: '04', toc: '上手清单', label: 'Studio 上手清单' },
  { id: 'gamepad', num: '05', toc: '手柄键位', label: '手柄键位' },
  { id: 'safety', num: '06', toc: '安全与急停', label: '安全与急停' },
  { id: 'troubleshoot', num: '07', toc: '故障速查', label: '首跑故障速查' },
  { id: 'updates', num: '08', toc: '更新与许可', label: '更新与许可' },
]

// ---------- 01 开跑前检查 ----------

export const swPreflight = [
  {
    id: 'duck',
    title: '一只装好的飞特 HD-1910 版鸭子',
    body: '15 颗舵机 ID 配好、HAT 插好。原版 XL330 的鸭子不要用这个镜像。',
    tag: '整机',
  },
  {
    id: 'board',
    title: 'Radxa ZERO 3W + microSD 卡',
    body: '实测用的是 ZERO 3W（无 eMMC）+ 32 GB microSD，HAT 是 C1 版。卡至少 8 GB、推荐 32 GB，再准备一个读卡器。',
    tag: '硬件',
  },
  {
    id: 'imu',
    title: '躯干 IMU 已接好（二选一）',
    body: 'IMU 模块（BNO085 或 LSM6DSV16X）或舵机总线 IMU 小板（ID 200）。必须在第一次开机之前接好——第一次开机时鸭子会自己去认它。',
    tag: '最容易漏',
    highlight: '先接 IMU，再第一次开机',
  },
  {
    id: 'tools',
    title: '一台电脑 + 一部手机',
    body: '电脑用来烧卡；手机用来连热点、配家里的 WiFi。烧完卡到配网之间不需要 SSH。',
    tag: '工具',
  },
  {
    id: 'image',
    title: '1104 整卡镜像、校验文件和烧卡工具',
    body: '下载 microduck-replica-20261104.img.xz 和同名 .sha256；烧卡工具用 balenaEtcher 等（第 02 段有清单）。',
    tag: '文件',
  },
  {
    id: 'power',
    title: '电池与舵机电源就位',
    body: '第一次开机要给鸭子上电，舵机电源也接上；写主程序时同样要求舵机电源开着。',
    tag: '电源',
  },
]

export const swScope = [
  {
    ok: true,
    label: '飞特 HD-1910 + Radxa ZERO 3W',
    body: '本页 20261104 整卡镜像的目标组合，照本页做就行。',
  },
  {
    ok: false,
    label: '原版 XL330 的鸭子',
    body: '不要用这个镜像；XL330 是另一条路线。',
    href: '#/routes',
    linkLabel: '看三条路线',
  },
  {
    ok: false,
    label: '主板丝印是 Cubie A7Z',
    body: '换用 A7Z 的烧录与配网说明，本页镜像不适用。',
    href: swLinks.cubieA7z,
    linkLabel: 'A7Z 烧录与配网说明',
  },
  {
    ok: false,
    label: 'Orange Pi Zero 3W',
    body: '有独立的 R2 预览镜像（A733 实板烧卡首启和运动待验），不适用本页。',
    href: swLinks.orangePi,
    linkLabel: 'Orange Pi 说明',
  },
]

export const swImuOptions = [
  {
    key: 'module',
    tag: '方案 A',
    models: 'BNO085 / LSM6DSV16X',
    title: 'IMU 模块直连主板',
    points: [
      '四根线直接接主板：接 HAT 的 J5，或者 40 针的 27 / 28 脚。',
      'D1 版 HAT 自己在头里带了一颗 LSM6DSV16X（地址 0x6A），躯干模块要设成 0x6B。',
      'LSM6DSV16X 模块推荐这样装：模块的 x 轴朝下、z 轴朝鸭子前方。照这个装，IMU 方向那一步可以直接跳过。',
    ],
  },
  {
    key: 'bus',
    tag: '方案 B',
    models: '总线 IMU 小板 · ID 200',
    title: '舵机总线上的 IMU 小板',
    points: [
      '认不到模块时，主程序会去舵机总线上找它。',
      '20261023c 起自动识别：FT6、本仓库 imu_to_dxl 的 Feetech 固件（0.2.0 起），以及使用 124/12 SFLP 布局的 DXL 2.0 固件。',
      '不是所有厂家的任意固件都兼容：其他寄存器格式、ID 或波特率需要适配；IMU 页会显示实际识别结果。',
      '更换 IMU 或安装方向后，要重新做方向校准；旧 Feetech 的方向确认不能直接用于 DXL2 上力。',
    ],
  },
]

// ---------- 02 下载、校验、烧卡 ----------

export const swShaCommands = [
  {
    os: 'Windows · PowerShell',
    where: '在下载目录打开 PowerShell',
    cmd: 'Get-FileHash microduck-replica-20261104.img.xz',
    note: '把算出来的哈希跟 .sha256 文件里那串对一下（大小写不用管）。',
  },
  {
    os: 'Mac / Linux',
    where: '在下载目录打开终端',
    cmd: 'shasum -a 256 -c microduck-replica-20261104.img.xz.sha256',
    note: '两个文件放在同一目录，校验通过会显示 OK。',
  },
]

// ---------- 03 首次开机与配网 ----------

export const swBootSteps = [
  {
    num: '01',
    title: '插卡、上电',
    body: 'SD 卡插进主板，给鸭子上电（舵机电源也接上）。',
  },
  {
    num: '02',
    title: '等 3 分钟左右',
    body: '第一次开机要做三件事：把 SD 卡剩下的空间扩出来；给鸭子起个名字（duck- 加 4 位，比如 duck-c51b）；认 IMU 模块。以后开机就快了。',
    chips: ['扩 SD 空间', '起名 duck-xxxx', '认 IMU'],
  },
  {
    num: '03',
    title: '连上鸭子的热点',
    body: '鸭子连不上任何 WiFi 时（第一次开机一定是这样），会自己开一个热点。手机 WiFi 列表里找到 Microduck-xxxx，输入密码 microduck 连上。手机提示「此网络无法上网」时，选保持连接。',
    copy: [
      { id: 'ssid', label: '热点名', value: 'Microduck-xxxx', hint: 'xxxx 就是鸭子名字里那 4 位，比如 Microduck-c51b。' },
      { id: 'pass', label: '热点密码', value: 'microduck', hint: '注意是全小写。' },
    ],
  },
  {
    num: '04',
    title: '手机浏览器打开 Studio',
    body: '打开 http://10.42.0.1:8000/ ，看到 Microduck Studio。打不开的话，先把手机的移动数据关掉再试（有的安卓手机会绕开没网的 WiFi）。',
    url: 'http://10.42.0.1:8000/',
    urlHint: '手机还连着 Microduck-xxxx 热点时用这个地址。',
  },
  {
    num: '05',
    title: '在「连 WiFi」卡片里配网',
    body: '最上面是「连 WiFi」卡片：点你家的 WiFi，填密码，点「连接」，看清确认框里的话，再点「断开去连「你家 WiFi」」。',
    list: [
      '每次连都要填密码，「已保存」的网络也一样。',
      '密码填错或鸭子没连上：热点会自己回来（一般马上，最慢 2 分钟左右）；再连 Microduck-xxxx，卡片上会用红字写上次为什么没连上，改了再试。',
    ],
  },
  {
    num: '06',
    title: '手机会断开，这是正常的',
    body: '鸭子会关掉热点去连你家 WiFi，手机会断开。让手机连回家里的 WiFi，再按下面对应设备的地址打开 Studio。',
  },
]

export const swAccessNote = '下面的 xxxx 就是热点名字里那 4 位（比如热点叫 Microduck-c51b，地址里就用 c51b）。复制后记得把 xxxx 换掉；打开以后，「更多」页里有这只鸭子现在的所有地址，可以加个书签。'

export const swAccessPaths = [
  {
    id: 'win',
    tag: 'WINDOWS',
    label: 'Windows 电脑',
    copy: 'http://duck-xxxx:8000/',
    hint: '不带 .local；开着 Clash 之类的代理也能打开。',
    accent: 'yellow',
    copyable: true,
  },
  {
    id: 'apple',
    tag: 'APPLE',
    label: '苹果手机、Mac',
    copy: 'http://duck-xxxx.local:8000/',
    hint: '地址带 .local；没开代理时最省事。',
    accent: 'teal',
    copyable: true,
  },
  {
    id: 'router',
    tag: 'ROUTER',
    label: '安卓手机，或上面都打不开',
    example: 'http://192.168.1.23:8000/',
    hint: '去路由器管理页面，在设备列表里找 duck-xxxx，用它显示的 IP 打开。192.168.1.23 只是示例，换成你路由器里的地址。',
    accent: 'orange',
    copyable: false,
  },
]

export const swProxy = {
  title: '电脑开着 Clash 之类的代理？',
  points: [
    '.local 地址会被代理接走、打不开（报 502）。',
    'Windows 改用 http://duck-xxxx:8000/ 或者 IP。',
    '开了 TUN 模式还打不开的：在代理软件里把局域网（192.168.0.0/16、10.0.0.0/8）设成直连，或者在绕过列表里加上 *.local。',
  ],
}

export const swWifiAlt = '不想连家里 WiFi 也行：一直连着鸭子的热点用 Studio，所有功能都能用。'

export const swHotspotSecurity = '热点密码大家都知道，Studio 默认又没有登录密码，所以附近的人连上热点就能控制鸭子。在外面演示之前，去 Studio 的「更多」页设一个登录密码。'

// ---------- 04 Studio 上手清单 ----------

export const swStudioUi = {
  intro: '总览页有一张「上手清单」，从上往下做。每一步都有三个按钮：',
  buttons: [
    { label: '去做', tone: 'go', desc: '带你去对应的页面。' },
    { label: '已完成', tone: 'done', desc: '以前做过的（比如舵机零位早就校过）点这里。' },
    { label: '跳过', tone: 'skip', desc: '想先不做点这里；主程序说这一步还没做完的，点「已完成」或「跳过」时会提醒一句后果，确认了就算数。' },
  ],
  estop: '任何时候想让鸭子马上软下来：点页面右上角红色的「卸力」，或者按空格键。',
}

export const swServoId = {
  title: '舵机还没编号？用主板编，不用调试板',
  meta: '旁支任务 · 5 步',
  intro: '新舵机出厂都是 1 号，装之前要先编成它要装的位置（左腿 20–24、右腿 10–14、头颈 30–34）。主板烧好这张卡，就能当调试板用：',
  steps: [
    '接线：电池接 HUB；HUB 一根线接主板，另一根线接一颗要编号的舵机。新舵机一起接会撞号，一次只接一颗。',
    '开机，打开 Studio 的舵机页，串口选 /dev/ttyS2，点「开始调舵机」。',
    '拉到最下面展开「更多」，在「新舵机编号」里点「找舵机」：这颗会标成「还没编号」。',
    '「编成」那一行选它要装的位置，点「写 ID」。页面会说还差哪几颗。',
    '断电换下一颗，再点「找舵机」，直到 15 个位置都齐。',
  ],
  serial: '/dev/ttyS2',
  more: '想看或改某一颗的配置（波特率、限位、P / D 这些）：在同一块的「舵机」里选它，用「导出寄存器」「写寄存器」。',
}

export const swStudioSteps = [
  {
    id: 'zero',
    num: '1',
    title: '舵机零位',
    where: '舵机页',
    chip: '一键校准',
    body: '把鸭子摆成零位：腿伸直、头摆正、嘴闭上，点「一键校准」。',
  },
  {
    id: 'imu',
    num: '2',
    title: 'IMU 方向',
    where: 'IMU 页',
    chip: '粗校 → 主程序复验',
    body: '去 IMU 页做粗校：双手托起鸭子、摆正、别动，然后照页面提示往前低头。页面算出方向以后交给主程序再验一遍：摆正，然后 20 秒内往前低头 15～30°。主程序验过了，方向就记下了。',
    keyNumber: { value: '20 秒内', label: '往前低头 15～30°', hint: '主程序复验时的动作' },
    extra: {
      title: '更准的做法：站着校准',
      points: [
        'IMU 页点「站姿使能」，15 颗舵机会在 3 秒内一起转到站姿并锁住（标定模式下也能站，只是不管平衡，要扶着点）。',
        '站住以后做「站着校准」（静止、前、后、左、右），做完点「失能」或顶上的「卸力」，扶住鸭子。',
        '算出来的方向第 3 步一起写进主程序。粗校没做也能站着校。',
      ],
    },
    skip: '点「已完成」或「跳过」，第 3 步会按默认装法写 IMU 方向——总线 IMU 小板用官方装法；BNO085 用 fork 的默认装法；LSM6DSV16X 用复刻推荐装法（模块 x 轴朝下、z 轴朝前）。装得不一样的，站起来会往一边倒：照上面做一次站着校准，再写一次主程序。',
  },
  {
    id: 'write',
    num: '3',
    title: '写进主程序',
    where: '总览页',
    chip: '写进主程序',
    body: '把上面两步的结果一次写进主程序。',
    before: '写之前让鸭子坐着或者软着（站姿使能站着的，先点「失能」），舵机电源要开着。',
    danger: '写完主程序会重启（约 20 秒，慢的话一分钟），从标定模式切到运动模式——扶好鸭子。',
    after: [
      '主程序没认这份标定的话，会自动换回原来的，页面上写原因。',
      '以后开机直接就能站、能走，不开网页也行。',
    ],
  },
  {
    id: 'gamepad',
    num: '4',
    title: '配手柄',
    where: '手柄页',
    chip: '按向导配蓝牙手柄',
    body: '去手柄页按向导配蓝牙手柄。也可以先用网页上的手柄。',
    warn: '雷神 G50 Pro 这类能切平台的手柄，背面拨 X 档（Xbox）：20261021b 上 X 档一下就连上；S 档（Switch Pro）配对能成功，但主程序收不到按键，手柄等一会儿会自己关机（原因还在查）。',
    link: { id: 'gamepad', label: '看键位表与手柄图' },
  },
  {
    id: 'estop',
    num: '5',
    title: '测急停',
    where: '手柄 · Select',
    chip: '短按一次',
    body: '短按一次手柄的 Select，确认鸭子能马上卸力。',
    danger: '按住 Select 2 秒是坐下、卸力、关机——测急停时别按住。',
    link: { id: 'safety', label: '安全与急停' },
  },
  {
    id: 'walk',
    num: '6',
    title: '站起来、走几步',
    where: '总览页 / 手柄',
    chip: '站起来 → 开始走',
    body: '点「站起来」，再点「开始走」，推摇杆。也可以按手柄 Start：第一次按站起来，再按开始走 / 停下。',
    tip: '第一次试前滚翻和踢球时，给鸭子周围留出空间。',
  },
]

// ---------- 05 手柄 ----------

export const swQuickKeys = [
  {
    id: 'start',
    key: 'Start',
    title: '站起来 / 走',
    body: '第一次按站起来；再按开始走 / 停下。',
    tone: 'yellow',
  },
  {
    id: 'stop',
    key: 'Select 短按',
    title: '急停（马上卸力）',
    body: '任何时候想让它软下来，短按一次。',
    tone: 'danger',
  },
  {
    id: 'off',
    key: 'Select 按住 2 秒',
    title: '坐下 + 卸力 + 关机',
    body: '测急停时别按住；平时也别按久。',
    tone: 'danger',
  },
]

export const swGamepadKeys = [
  { keys: ['Start'], action: '第一次按站起来，再按开始走 / 停下', note: '2026.12.9 起锁定不可改', tone: 'yellow' },
  { keys: ['左摇杆', '右摇杆'], action: '走 / 转' },
  { keys: ['Select 短按'], action: '马上卸力（急停）', note: '先记住这一条', tone: 'danger' },
  { keys: ['Select 按住 2 秒'], action: '坐下、卸力、关机', note: '测急停时别按住', tone: 'danger' },
  { keys: ['十字键下'], action: '坐下 / 站起' },
  { keys: ['十字键右'], action: '重启全部舵机' },
  { keys: ['A（下面那颗）'], action: '低头捡东西' },
  { keys: ['X（左边那颗）'], action: '前滚翻' },
  { keys: ['LB / RB'], action: '左脚踢 / 右脚踢' },
  { keys: ['Y / B'], action: '头部模式 / 身体姿态' },
  { keys: ['扳机'], action: '张嘴' },
  { keys: ['十字键上按住 3 秒'], action: '走路和轮滑之间切换', note: '要装被动轮滑组件，普通鸭子别按', tone: 'warn' },
]

export const swGamepadNotes = [
  {
    tone: 'info',
    title: '默认键位，可以改',
    body: '上表按《烧录和第一次使用》里的默认键位整理。2026.12.9 起可在 Studio 的「手柄 → 按键设置」里逐键改（需装配套驱动）；Start（进出模型接管）和 Select（卸力 / 按住关机）锁定不可改。以你卡上实际设置为准。',
  },
  {
    tone: 'plain',
    title: '新版补充',
    body: '2026.12.9 的默认键在旧表基础上新增：十字左 = 倒立、L3 = 跳跃（需装配套驱动，见发布说明）。',
  },
  {
    tone: 'warn',
    title: '轮滑切换别乱按',
    body: '十字键上按住 3 秒是走路 / 轮滑切换，要装被动轮滑组件；普通鸭子别按。第一次试前滚翻和踢球时，先给鸭子周围留出空间。',
  },
  {
    tone: 'plain',
    title: '配不上手柄？',
    body: '雷神 G50 Pro 这类能切平台的手柄，背面拨 X 档（Xbox）；原指南在 20261021b 上记录：X 档一下就连上，S 档配对能成功但主程序收不到按键，手柄等一会儿会自己关机（原因还在查）。',
  },
]

// ---------- 06 安全与急停 ----------

export const swEstop = [
  {
    id: 'studio',
    tag: 'STUDIO',
    title: '红色「卸力」/ 空格键',
    body: '点 Studio 页面右上角红色的「卸力」，或者按空格键。任何时候都能用。',
    tone: 'yellow',
  },
  {
    id: 'select-short',
    tag: 'SELECT',
    title: '短按 Select',
    body: '马上卸力（急停）。',
    tone: 'danger',
    big: '短按',
  },
  {
    id: 'select-hold',
    tag: 'SELECT × 2s',
    title: '按住 Select 2 秒',
    body: '坐下、卸力、关机。测急停时别按住；平时也别按久。',
    tone: 'danger',
    big: '按住 2 秒',
  },
]

export const swMantra = [
  '短按 Select = 卸力',
  '按住 2 秒 = 坐下 + 卸力 + 关机',
  '摔倒先卸力再扶',
  '低电只警告，不会自动关机',
]

export const swDefaultBehaviors = [
  {
    id: 'fall',
    num: '01',
    kicker: '默认行为 01',
    title: '摔倒以后，不会自动卸力',
    body: '扶起来之前，先按 Select 或者点「卸力」。',
    tone: 'danger',
  },
  {
    id: 'battery',
    num: '02',
    kicker: '默认行为 02',
    title: '低电量只警告，不会自动关机',
    body: '电池电压低了只在页面上警告；看到警告就停下充电，别把电池放光。',
    tone: 'warn',
  },
]

export const swSafetyRules = [
  {
    id: 'reboot',
    title: '写主程序会重启',
    body: '约 20 秒，慢的话一分钟；从标定模式切到运动模式，扶好鸭子。',
    tone: 'warn',
  },
  {
    id: 'calib',
    title: '标定模式站姿不管平衡',
    body: '「站姿使能」后 15 颗舵机会在 3 秒内转到站姿并锁住；要扶着点。做完点「失能」或顶上「卸力」，扶住鸭子。',
    tone: 'warn',
  },
  {
    id: 'space',
    title: '试动作先清场',
    body: '第一次试前滚翻和踢球，给鸭子周围留出空间；普通鸭子别按「十字键上按住 3 秒」。',
    tone: 'warn',
  },
  {
    id: 'password',
    title: '外面演示前先设登录密码',
    body: '热点密码是公开的，Studio 默认没有登录密码；附近的人连上热点就能控制鸭子。在 Studio 的「更多」页设一个登录密码。',
    tone: 'danger',
  },
]

// ---------- 07 故障速查 ----------

export const swTriage = [
  '手机连的是 Microduck-xxxx 热点，还是跟鸭子在同一个 WiFi？',
  '地址末尾有 :8000 吗？',
  '安卓关移动数据了吗？电脑的代理绕开局域网了吗？',
]

export const swTroubles = [
  {
    id: 'no-hotspot',
    tag: 'NO HOTSPOT',
    q: '看不到 Microduck-xxxx 热点',
    steps: [
      '鸭子已经连上你家 WiFi 时不开热点：直接用 http://duck-xxxx.local:8000/ 或路由器里的 IP 打开。',
      '第一次开机多等 2 分钟；还没有就断电重开一次。',
    ],
  },
  {
    id: 'cant-open',
    tag: 'PAGE',
    q: '页面打不开',
    steps: [
      '确认手机连的是鸭子的热点（或者跟鸭子在同一个 WiFi）。',
      '地址末尾要有 :8000。',
      '安卓手机关掉移动数据再试。',
    ],
  },
  {
    id: 'proxy',
    tag: 'PROXY · 502',
    q: '电脑开着 Clash 之类的代理，打不开或报 502',
    steps: [
      '.local 地址会被代理接走、打不开（报 502）。Windows 改用 http://duck-xxxx:8000/ 或者 IP。',
      '开了 TUN 模式还打不开的：在代理软件里把局域网（192.168.0.0/16、10.0.0.0/8）设成直连，或者在绕过列表里加上 *.local。',
    ],
  },
  {
    id: 'imu-missing',
    tag: 'IMU',
    q: 'IMU 那一步说「主程序还没报用的是哪颗 IMU」',
    steps: [
      '多半是第一次开机时没认到模块。检查接线和地址（D1 版 HAT 上躯干模块要 0x6B）。',
      '然后用 SSH 运行下面的命令，再重启鸭子。',
    ],
    cmd: 'sudo microduck-firstboot --detect-imu-only --force',
    cmdNote: 'SSH 入口在 Studio 的「更多」页 →「SSH 远程登录」；先设网页登录密码，再自定一个 SSH 密码（至少 8 位，不能是 microduck）。',
  },
  {
    id: 'wifi-failed',
    tag: 'WIFI',
    q: '密码填错，或者鸭子没连上',
    steps: [
      '热点会自己回来（一般马上，最慢 2 分钟左右）。',
      '再连 Microduck-xxxx；「连 WiFi」卡片上会用红字写上次为什么没连上，改了再试。',
      '每次连都要填密码，「已保存」的网络也一样。',
    ],
  },
  {
    id: 'phone-disconnect',
    tag: 'NORMAL',
    q: '配完网，手机突然断开了',
    steps: ['这是正常的：鸭子会关掉热点去连你家 WiFi，手机跟着断开。让手机连回家里的 WiFi，再按地址打开即可。'],
  },
]

export const swHelp = {
  title: '还是不行？导出诊断包',
  steps: [
    'Studio 的「更多」页（电脑上也可以去「日志」页）点「导出诊断包」。',
    '把文件发到群里，并说一下卡在哪一步。',
  ],
  note: '诊断包里有鸭子的序列号和局域网 IP，介意的话私发。',
}

// ---------- 08 更新、许可与进阶 ----------

export const swUpdates = {
  latest: { version: '2026.12.9', date: '2026-12-11', note: '手柄按键可逐键设置、13 个官方情绪等' },
  early: { version: '2026.12.3', date: '2026-12-01', note: '追激光、可选的新版配套驱动' },
  imagePreinstall: '2026.12.9',
  points: [
    '以后更新软件都在 Studio → 设置 → 软件更新，按页面提示检查更新、确认安装。',
    '截至 2026-12-15，Releases 上最新正式软件是 2026.12.9（2026-12-11 发布）；2026.12.3 是 12 月初的版本。1104 整卡镜像发布页当前标明预装 2026.12.9，镜像内实际预装版本以发布页为准。',
    '还停在原版 1104 的旧卡，第一次在线升级前先按「原卡准备说明」验签、运行工具并重启一次。',
    '发布说明里的新玩法（追激光、按键设置、官方情绪等，视版本而定）大多还要在同一页的「配套驱动更新」里装配套驱动；部分流程还没在真鸭子上验证。先跑通默认的站、走、急停，再考虑装；装完有问题先点「恢复旧配套驱动」，别反复断电。',
  ],
  caution: '1104 整卡镜像发布页还提醒：新卡启动、热点切换和实际运动仍需实机验收。第一次跑按本页顺序来；有情况用「导出诊断包」反馈，别反复断电。',
}

export const swLicense = {
  lead: '镜像免费，只供个人学习和非商业复刻。',
  points: [
    '里面的走路和动作模型是作者的个人非商业许可：不得随 HAT、整机、套件等产品预装或分发，不要卖烧好的卡，也不能用于收费服务。',
    '各部分的许可见镜像里的 /usr/share/doc/microduck/，发布页上也有同样的三份 txt。',
  ],
  docs: [
    { label: 'licenses.txt · 许可清单', url: swLinks.licenseTxt },
    { label: 'models.txt · 模型', url: swLinks.modelsTxt },
    { label: 'third-party.txt · 第三方组件', url: swLinks.thirdPartyTxt },
  ],
}

export const swAdvanced = [
  {
    id: 'ssh',
    title: 'SSH 远程登录',
    body: '出问题要自己登进去修、又不想重烧卡时用。Studio 的「更多」页 →「SSH 远程登录」：先在上面设好网页登录密码，再自己定一个 SSH 密码（至少 8 位，不能是 microduck），点「打开 SSH 密码登录」。卡片上会写登录命令，比如 ssh radxa@duck-xxxx：Windows 打开 PowerShell、Mac 打开终端运行它，输刚设的密码。这个密码也是鸭子上 sudo 用的密码。不用了就点「关掉 SSH 密码登录」，回到只认钥匙。',
    cmd: 'ssh radxa@duck-xxxx',
  },
  {
    id: 'offline',
    title: '没有 WiFi 的户外用法',
    body: '手机连 Microduck-xxxx 后打开 https://10.42.0.1:8000/m ，按提示装鸭子的证书，就能用板载 Vosk 识别「手机说话」；实体手柄蓝牙直连，不需要 WiFi。详见 Studio 的离线说明。',
    cmd: 'https://10.42.0.1:8000/m',
    link: { href: swLinks.offline, label: 'Studio 离线说明' },
  },
  {
    id: 'local',
    title: '本机登录（接显示器和键盘）',
    body: '用户名 radxa，默认密码 microduck，root 不能登录。登录后用 passwd 改掉。',
  },
  {
    id: 'camera',
    title: '摄像头 / ToF 即插即认',
    body: '开机时自动识别，不用改配置。认到摄像头就用真实画面，没认到用测试画面，摄像头页会写这次认到了没有；ToF 接上就有读数。排线是断电插的，插好重新开机才认。',
  },
  {
    id: 'password',
    title: 'Studio 登录密码 / 忘了怎么办',
    body: '在「更多」页设。没设过密码时，谁打开 Studio 都能设第一个密码，所以出门演示前自己先设好。忘了：SSH 登录鸭子，删掉密码文件 /var/lib/microduck-studio/password.json 或 /home/radxa/studio-dev/state/password.json（哪个在删哪个），再运行 sudo systemctl restart microduck-studio，就回到没密码的状态。',
  },
]

export const swSource = {
  title: '内容依据与版本',
  lines: [
    '本页依据 fanhao375/microduck-replica 的《Radxa ZERO 3W：烧录和第一次使用》、1104 整卡镜像发布页与 2026.12.9 软件发布页整理，2026-12-15 核对。',
    '按钮名、页面位置、版本号和下载文件名都可能随软件更新变化；动手前以 Studio 实际显示和原始发布页为准。',
    '这是独立整理的手册，不是官方文档，与 Pollen Robotics 无隶属关系。资料版 2026-12-15。',
  ],
  links: [
    { label: '原始指南：烧录和第一次使用', url: swLinks.guide },
    { label: '1104 整卡镜像发布页', url: swLinks.imageRelease },
    { label: '2026.12.9 软件发布页', url: swLinks.softwareLatest },
    { label: '2026.12.3 软件发布页', url: swLinks.software1203 },
    { label: '复刻仓库', url: swLinks.repo },
  ],
}
