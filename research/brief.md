# MicroDuck 手搓手册 · 团队协作说明（2026-12-15）

> 这是给协作 agent 的内部说明，不是最终交付物。最终面向用户的是 `dist/index.html` 与本地服务。

## 1. 项目在哪里、怎么跑

- 工作区里的项目目录：`\\192.168.12.186\机械研发部门\个人文件夹\DanielLee\agentspacelab\microduck-handbook`
- 由于 Vite 在 UNC 路径下解析失败，已用 `subst X: <项目目录>` 映射为 **`X:\`**；esbuild 构建正常。**请在 `X:\` 下运行命令**（或 pwsh workdir 指向 `X:\`）。
- 构建：`npm run build`（约 1 秒，产物 `dist/index.html`，单文件离线可用，JS/CSS 内联）。
- 本地服务：已由 lead 在后台运行 **http://127.0.0.1:4173/**（`node serve.mjs 4173`），每次 `npm run build` 后刷新即可看到改动。
- 截图：`node scripts/shot.mjs "http://127.0.0.1:4173/#/bom" qa/bom-desktop.png 1440 1000 1`（最后一个参数 1 = 整页）。手机：把宽高换成 `390 844`。截图后请用 read_image 亲眼检查。
- **不要**运行 `npm install`、不要改 `package.json`、不要改 `dist/`（构建产物）、不要改 `src/App.jsx`、`src/components/Header.jsx`、`src/components/Footer.jsx`、`src/lib/progress.jsx`、`src/styles/base.css`、`src/data/guide.js`、`index.html`、`scripts/*`、`serve.mjs`。
- 只改自己任务里列出的文件。需要共享文件配合时，发消息给 lead。
- 不要引入外部字体、CDN、远程图片；所有视觉用 CSS / 内联 SVG。外部链接必须 `target="_blank" rel="noreferrer noopener"`。
- 页面组件签名：`export default function XxxPage({ query, onNavigate })`。站内跳转用 `href="#/guide"` 这类 hash 链接即可；`onNavigate` 可选。`query` 是 `URLSearchParams`（如 `?focus=faq`）。App 已处理滚动到 `id={focus}` 的元素。
- 文案一律简体中文，语气：可靠、具体、稍微有点幽默，但不油腻；不夸大、不编造。

## 2. 视觉系统（请在页面里沿用，不要另起炉灶）

设计方向：**编辑部手册 × 玩具实验室**。暖纸底色、墨黑粗描边、鸭子黄点睛、信号橙与实验青辅助；大胆的展示字体、等宽小标签、编号、轻微硬阴影；留白充足，信息密度高但不拥挤。

CSS 变量（`src/styles/base.css` 已有）：

```
--paper #f7f2e7  --paper-2 #f0e9d9  --surface #fffdf7
--ink #17191e    --ink-soft #3d3f45  --muted #706b60
--line #d9d0be
--yellow #ffd43b --yellow-deep #f2b705 --yellow-soft #fff0b3
--orange #ff6b3d --orange-soft #ffe3d7
--teal #0e8a77   --teal-dark #0a6658   --teal-soft #d8f2ea
--blue #2757e8   --blue-soft #e2e9ff
--red #cf3f2d    --green #1c7c54
--font-body (Noto Sans SC / 微软雅黑), --font-display (Noto Sans SC Black), --font-latin (Bahnschrift), --font-serif (Georgia), --font-mono (Bahnschrift/Consolas)
--radius 20px / --radius-lg 28px / --maxw 1240px
```

可直接复用的类（详见 base.css）：`.container`、`.section`、`.page-head`、`.page-title`、`.page-lead`、`.eyebrow` + `.eyebrow__num`、`.display`（`--xl/--lg/--md/--sm`）、`.lede`、`.btn`（`--primary` 黄 / `--dark` 墨 / `--orange` / `--ghost` / `--sm` / `--lg`）、`.pill`（`--yellow/--ink/--teal/--orange/--red/--soft`）、`.card`（`--soft/--shadow/--yellow/--ink/--teal`）、`.notice`（`--warn/--danger/--info/--teal`）、`.rule`、`.muted`、`.small`、`.mono`、`.hl`（黄色高亮下划线）、`.text-link`、`.ticker`、`.reveal`。

- 每个页面应自己 `import '../styles/xxx.css'`，页面样式写进该文件（类名加页面前缀，避免冲突）。共用动画可复用 `.reveal`（由 lead 的全局 hook 触发；也可自行加 `is-visible`）。
- 页面头部结构参考：
  ```jsx
  <div className="bom-page">
    <header className="page-head">
      <div className="container">
        <nav className="crumbs"><a href="#/">首页</a><span>/</span><span>采购清单</span></nav>
        <p className="eyebrow"><span className="eyebrow__num">03</span> BILL OF MATERIALS</p>
        <h1 className="page-title">采购清单</h1>
        <p className="page-lead">……</p>
      </div>
    </header>
    <section className="section">…</section>
  </div>
  ```
  页面编号：路线 01 / 步骤 02 / 清单 03 / 接线 04 / 首跑 05 / 避坑 06 / 资料 07。
- 响应式必须检查 1440、1024、390 宽度。390 下不允许横向页面滚动（宽表格可包在 `.table-scroll` 内横向滚动）。点击目标 ≥ 40px。
- 交互状态用 `aria-pressed` / `aria-expanded` / `aria-label` / `aria-live` 等；键盘可操作；不要只用颜色表达状态。

## 3. 内容事实底稿（2026-12-15 核对；引用/转述请保持准确）

### 3.1 MicroDuck 是什么

- Pollen Robotics 与 Hugging Face 的开放项目：约 **25 cm 高、800 g 以下** 的双足机器鸭，**15 个舵机**、摄像头、8×8 ToF、两颗 IMU（官方口径；逆向发现 HAT 上的 BMI088 焊了但软件不用，实际只用一颗）、可抓取物品的喙。能走、坐、蹲、摔倒后起身、前滚翻、踢球、捡东西、轮滑、叫。
- 行为由 **MuJoCo 中训练的强化学习策略** 导出 ONNX 运行，控制环 **50 Hz**；14 个关节参与策略，第 15 个舵机是嘴（ID 34），由上层逻辑控制。
- 官方软件仓库 `pollen-robotics/microduck` 以 Apache-2.0 开源；**官方没有发布完整整机 BOM、可编辑机械 CAD、`imu_to_dxl` 板工程**（RPI Robot HAT 完整开源）。官方明确不让媒体称其为 "open-source hardware"。所以市面上的“手搓”均为社区逆向/复刻，不是官方套件。
- 官方整机 2026-08-27 开启预购，**$399**（税前运费），首批预计 2026 圣诞前发货；以官网为准。官方浏览器仿真免费可玩。
- 电机 ID 分配：右腿 10–14、左腿 20–24、颈/头/嘴 30–34；总线 IMU 板 ID 200；总线 1 Mbps TTL 半双工。关节：髋 yaw / 髋 roll / 髋 pitch / 膝 / 踝；颈 pitch / 头 pitch / 头 yaw / 头 roll / 嘴。左腿对应 20–24，右腿 10–14；30 neck_pitch, 31 head_pitch, 32 head_yaw, 33 head_roll, 34 mouth。

### 3.2 三条手搓路线（主推荐：飞特 HD-1910 复刻）

**A. 飞特 HD-1910 复刻（推荐，本手册主线）**

- 中文社区项目：`fanhao375/microduck-replica`（软件/镜像/BOM/文档）+ `fanhao375/microduck-replica-cad`（机械行者Robo 的 CAD/打印/装配书/视频）。
- BOM（2026-11-02）：**33 项打印件 + 23 项外购件，原表合计 ¥2,969.23**（含 15 颗飞特 HD-1910M 共 ¥1,800、盖世小鸡手柄 ¥72、整套打印件 ¥139）。
- 硬件：飞特 HD-1910M ×15、Radxa ZERO 3W（1G/2G 无 eMMC 均可 + 32/64GB TF）、RPI Robot HAT、自研总线 IMU 小板（ID 200）、HUB 分线板 + 香蕉板、URT2 调试板、IMX219 160° 摄像头、VL53L5CX V2 ToF、8Ω2W 扬声器、NP-F550 电池、轴承、M2/M2.5 自攻螺丝、防滑垫等。
- 已验证：站立、行走、前滚翻后起身、倒立、跳跃；第三只鸭子完整跑通烧卡→配网→标定→手柄→急停→行走。
- 软件：专供飞特版的镜像（20261104，Radxa ZERO 3W；2026-12-15 核对发布页预装软件 2026.12.9）+ Studio 网页中控（标定、遥控、动作、摄像头/ToF、日志、诊断包）；截至 2026-12-15 最新正式软件为 **2026.12.9**（2026-12-11 发布；支持逐键自定义手柄、13 个官方情绪）；2026.12.3 是 12 月初版本。镜像与模型仅限个人非商业，不得随收费产品分发/卖卡。
- 打印：2026-12-15 版 3MF，5 盘（PETG 灰、PLA 橙/黄/白、TPU 95A 黄脚底），预设 Bambu P2S、0.4mm 喷嘴、0.2mm 层高；软嘴/软下巴建议 TPU；轮滑件（合体轮胎 ×4、滚轮叶片 ×2、轴承滚轮 ×2、6×12×3 轴承 ×4）为轮滑选装；BOM 材料栏仍写 PLA，以 CAD 说明为准。可选铝合金加强件（颈部、躯干底座、上腿加固板、轴承滚轮）。
- 装配：24 页安装指导书（2026-12-14）+ 12 集 B 站视频（2026-12-13 更新；1 零件清单、2 小腿、3 大腿、4 躯干、5 颈部、6 头部、7 组件、8 整机、9 头部接线、10 躯干接线、11 舵机 ID 与零点、12 镜像烧录）+ 离线三维装配网页。
- 装配顺序：小腿 → 大腿 → 躯干 → 颈部 → 头部 → 组件 → 整机；CAD 组件编号 01 躯干基准 → 左腿 → 颈头 → 右腿（两套顺序，视频与 CAD 略有不同，按说明书对照）。
- 需要基础焊接：香蕉板 → HUB 的电源线（红 +BATT、黑 GND）等；板卡可买成品/拼团，不用自己画 PCB 或做 SMT。URT2 可用于台架调舵机，也可用主板在 Studio 里编号（`/dev/ttyS2`）。“不用焊”只适用于 S288 路线的“无需画 PCB”宣传，且 S288 分线仍需动手。
- 采购入口：BOM 在线页与 Excel；拼团链接见 BOM；淘宝价格波动大，以原表为准。**NP-F550 充电器、螺纹胶、工具通常不在 BOM 内**，要另算。
- 版权/来源：CAD 与文档 CC BY-NC-SA 4.0（机械行者Robo）；代码 Apache-2.0；镜像/模型个人非商业；与 Pollen 无隶属关系。

**B. 官方 XL330 路线（硬核原版）**

- 15 × Dynamixel XL330-M288-T（约 $359–$629，视渠道）；Radxa Zero 3W；官方 RPI Robot HAT（4 层板，需打样+SMT，约几百元起）；`imu_to_dxl` 板需自绘/找替代；IMX219、VL53L5CX/8CX、NP-F550、喇叭、14 个轴承、约 325 颗紧固件、打印件（XL330 v1.1，约 30 种/41 件，当前无整套 3MF，需要从 SolidWorks 导出/切片）。
- 官方从未发布整机 BOM；上面多来自复刻仓库逆向。硬件细节（接口/ID/寄存器）来自源码。
- XL330 额定 3.7–6.0 V，官方机器人给它 6.6–8.2 V（上游刻意超压，复刻需知晓风险）。
- 官方运行时与官方 10 个 ONNX 策略（`velstand` 默认走路、轮滑、坐下/站起、捡物、前滚翻、踢球等）面向官方硬件；硬件都对上才可直接跑。上游 `microduck_rl` 训练需 CUDA GPU，官方 README 称约 1–2 小时可训出可用步态（4096 envs）。
- Fanduck（`7757/fanduck`）提供了 XL330 复刻资料包（BOM、打印、板件、工具、镜像工作台），可作参考。价格/难度都远高于买整机 $399；适合已有舵机/电子经验、想玩官方固件与策略的人。

**C. S288 路线（无需画 PCB，但资料仍在补齐）**

- `Qiaozhi012/microduck-s288`：15 × 宇树 S288 + Raspberry Pi Zero 2 W + 宇树 USB 电机通信板 + LSM6DSV16X（I2C）+ 3S 航模锂电 + 12V→5V 降压；总线 ID 0–14，14 个 RL 关节 + 1 个非 RL 附加舵机；默认 6 Mbps（官方建议 15 电机用 4 Mbps、3 并 5 串，需要改配置/分支）。
- 好处：不用画 PCB；坏处：BOM 多处 TODO、装配细节（螺丝规格、舵盘朝向、线束）仍在补，训练教程与预训练策略已有但真机范围有限。适合有经验、愿意跟随进行中项目的人。**不要给出 S288 的确定总价。**

**D. 其他选择**：官方成品 $399（想直接有一只，不想手搓）；浏览器仿真（零成本先试）；Fanduck XL330 资料；microduck-s288。

### 3.3 接线（飞特版 + Radxa Zero 3W + HAT；按复刻主仓库 3D 接线图 10 步；该图由 fanhao375 社区项目维护，非 Pollen 官方）

1. **电池 → 香蕉板**：香蕉板横放在电池仓顶部，两根 2.5mm 香蕉头铜柱朝下插进 NP-F550 触点孔，不用线；正常工作电流 3–5A，线别太细。
2. **香蕉板 → HUB J3 电源焊盘**：红 +BATT 接 HUB J3 的 1，黑 GND 接 2；HUB 上所有舵机口 GND/+BATT/DATA 并联，插哪个口电气上都通。
3. **HUB 背面三口**：右腿 HUB→10（髋偏航）→11→12→13→14（踝）；左腿 HUB→20→21→22→23→24；IMU 小板（ID 200）固定电池仓背板，元件面朝前、白色端子朝上，线接 HUB 中间口。三个口等价。
4. **HUB 正面一口 → 头部串**：HUB→30（颈俯仰）→31（头俯仰）→34（嘴）→32（头偏航）→33（头横滚）。每个舵机两个口一进一出。
5. **33 → HAT J14**（最右边 3P 白端子；J13 并联）；3 针 1=GND、2=+BATT、3=DATA；HAT 没有单独电池口，电从头部串送上来，再降到 5V 给主控。
6. **HAT ↔ 主控**：HAT 背面 40 针排母直接插 Radxa ZERO 3W 40 针排针。
7. **ToF → HAT J5**：VL53L5CX 4 根散线；J5 脚序 1=GND、2=3V3、3=SDA、4=SCL；模块丝印常是 VCC 在前、GND 在后，与 J5 顺序不同，逐根对丝印接；只供 3.3V；LPn/INT 不接。**不要买成 VL53L0X / VL53L7CX。**
8. **摄像头 → 主控 CSI**：排线直接进主控，不经过 HAT；金手指朝向要对，压好锁扣；4–15cm 短线足够（主控和摄像头都在头里）。
9. **扬声器 → HAT J1**：33 号上方，两根线接绿色螺丝端子；无极性要求。
10. **HAT 其余口**：J2/J9 外接麦克风；J3/J11 RS-485 不用；J7/J8 预留只供 3.3V；J6 预留；U12 板载 IMU 不用（本机用总线 IMU 小板）。

- 安全：接线/插拔前断电；核对极性；不要带电插拔舵机总线；焊点绝缘；线束留活动余量、避开关节和螺丝；摄像头排线断电插。
- IMU 替代：可用 I2C 的 BNO085 或 LSM6DSV16X 模块，但必须按当前《烧录和第一次使用》接（HAT J5 或 40 针 27/28 脚），并在第一次开机前接好；BOM 主线使用总线 IMU 小板。**两种不要混用/同时接。**
- 来源：`fanhao375/microduck-replica` 的 `docs/wiring3d/app.js`（步骤原文）与 `software/image/烧录和第一次使用.md`。

### 3.4 烧录与首跑（飞特版 ZERO 3W）

- 镜像：`microduck-replica-image-20261104`（新卡；只适用于飞特 HD-1910 + Radxa ZERO 3W）。下载 `.img.xz` + `.sha256`，核对哈希；balenaEtcher / Rufus / Raspberry Pi Imager 自定义镜像；Windows 提示格式化点取消。
- 首次开机约 3 分钟（扩分区、起名 `duck-xxxx`、识别 IMU）；连不上 WiFi 时开热点 `Microduck-xxxx`，密码 `microduck`；手机浏览器开 `http://10.42.0.1:8000/`（关闭移动数据；提示无网络时保持连接）；选家里 WiFi 并输入密码；之后用 `http://duck-xxxx:8000/`（Windows）或 `http://duck-xxxx.local:8000/`（Mac/iPhone）或路由器里找 IP；开着 Clash 等代理时 Windows 用不带 `.local` 的地址，必要时局域网直连。
- IMU 必须在第一次开机前接好；第一次开机会自动识别。
- Studio 上手清单：1 舵机零位（腿伸直、头摆正、嘴闭上，一键校准）；2 IMU 方向（粗校：托起摆正、按提示前倾；更准可站姿校准；主程序会要求 20 秒内前倾 15–30° 验证）；3 写进主程序（先坐/软着；会重启约 20 秒，扶好）；4 配手柄（X 档；雷神 G50 Pro 背面拨 X；也可先用网页手柄）；5 测急停（短按 Select；按住 2 秒是坐下、卸力、关机，别按久）；6 站起来、走几步（Start，推摇杆）。
- 任何时候急停：Studio 右上红色“卸力”/空格；手柄 Select 短按。摔倒后不会自动卸力，扶起前先卸力；低电量只警告不会自动关机；电池电压要留意。
- 手柄（按 Xbox 位置）：Start 第一次按站起、再按开始走/停下；左/右摇杆 走/转；Select 短按 急停；Select 按住 2 秒 坐下+卸力+关机；十字下 坐下/站起；十字右 重启全部舵机；A 低头捡物；X 前滚翻；LB/RB 左脚/右脚踢；Y/B 头部模式/身体姿态；扳机 张嘴；十字上按住 3 秒 走路/轮滑切换（仅装被动轮滑组件时）。
- 模型/策略：镜像自带走路、前滚翻、踢、捡、坐站等；自训是进阶（官方 microduck_rl 要 CUDA；飞特训练目录目前是接入基线，尚无本机实测通过的走路策略，别承诺“自己训一定成”）。先跑通镜像自带策略。
- 镜像/模型许可：个人非商业；不得卖卡/随收费产品分发；官方与复刻模型各有许可，见原仓库。
- 常见问题：看不到热点（已连上 WiFi 或首次开机需多等/重启）；Studio 打不开（热点/同网、:8000、安卓关移动数据、代理）；IMU 未识别（第一次开机没接好；按指南 SSH 重新检测）；低电量/摔倒/过热的安全处理；参考 `docs/上手指南`、`docs/踩坑记录.md`。

### 3.5 关键链接

- 飞特复刻主仓库：https://github.com/fanhao375/microduck-replica
- BOM 在线：https://github.com/fanhao375/microduck-replica/blob/master/BOM/README.md
- 首次使用指南：https://github.com/fanhao375/microduck-replica/blob/master/software/image/烧录和第一次使用.md （链接编码后也可）
- CAD/打印/装配书：https://github.com/fanhao375/microduck-replica-cad
- 装配 PDF：https://github.com/fanhao375/microduck-replica-cad/raw/refs/heads/master/安装说明书/microduck装配安装说明书.pdf
- 3D 接线：https://fanhao375.github.io/microduck-replica/wiring3d/
- 动作广场：https://fanhao375.github.io/microduck-replica/motion-plaza/
- B 站合集：https://space.bilibili.com/312747174/lists/9279084?type=season
- 镜像 1104 发布页：https://github.com/fanhao375/microduck-replica/releases/tag/microduck-replica-image-20261104
- 最新软件 2026.12.9：https://github.com/fanhao375/microduck-replica/releases/tag/microduck-software-v2026.12.9
- 官方仓库：https://github.com/pollen-robotics/microduck
- 官方训练：https://github.com/pollen-robotics/microduck_rl
- 官方浏览器仿真：https://huggingface.co/spaces/pollen-robotics/microduck-simulator
- 官方产品页/商店：https://pollen-robotics.com/microduck/ ；https://store.pollen-robotics.com/products/microduck
- Fanduck：https://github.com/7757/fanduck
- S288：https://github.com/Qiaozhi012/microduck-s288
- Awesome Microduck：https://github.com/joeynyc/awesome-microduck
- 飞特训练：https://github.com/fanhao375/microduck-replica/tree/master/software/training
- 训练平台：https://github.com/fanhao375/microduck-replica/tree/master/software/training-studio

## 4. 分工与文件所有权

| 角色 | 负责文件 |
|---|---|
| lead | `App.jsx`、Header/Footer、base.css、`data/guide.js`、`HomePage.jsx`、`GuidePage.jsx`、集成与 QA |
| content-curator | `pages/RoutesPage.jsx`、`pages/PitfallsPage.jsx`、`pages/ResourcesPage.jsx`、`data/alternatives.js`、`data/pitfalls.js`、`data/resources.js`、`styles/content-pages.css`、`research/content-notes.md` |
| bom-engineer | `pages/BomPage.jsx`、`data/bom.js`、`styles/bom.css` |
| wiring-engineer | `pages/WiringPage.jsx`、`data/wiring.js`、`styles/wiring.css` |
| software-engineer | `pages/SoftwarePage.jsx`、`data/software.js`、`styles/software.css` |
| illustrator | `components/art/*`、`styles/art.css`、`qa/art-*` |

本手册是独立整理的指南，不是官方文档。所有页面都应避免声称“官方教程”；在合适位置注明：资料版 2026-12-15、价格/版本会变、动手前核对原始资料。
