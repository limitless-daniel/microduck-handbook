# 微鸭手搓手册 · MicroDuck Field Manual

一份写给新手的 **MicroDuck 机器鸭复刻指南**：从“它到底是什么、选哪条路线”，到采购、3D 打印、装配、接线、烧录、标定，再到第一次站起来走两步。

它不是官方文档，也不是资料搬运站，而是一张**从 0 到 1 的路线图 + 可交互的随身工具箱**。主路线聚焦中文资料最完整、已有实机验证的 **飞特 HD-1910 复刻方案**，同时把官方 XL330 路线、S288 路线、成品与仿真选项的真实代价讲清楚。

> **资料版：2026-12-15** · 独立整理，非官方。价格、版本与链接会变化，下单/动手前请核对原始资料。

---

## 云端在线版

**在线访问：<https://limitless-daniel.github.io/microduck-handbook/>**

- 源码仓库：<https://github.com/limitless-daniel/microduck-handbook>（公开仓库）
- **自动同步**：推送到 `main` 分支后，GitHub Actions 会运行 `npm ci && npm run build`，把构建出的单文件站点发布到 `gh-pages` 分支；GitHub Pages 直接服务 `gh-pages`。工作流见 [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)。
- **手动同步**：`npm run deploy`（重新构建并 force-push `dist/` 到 `gh-pages`；会优先读取当前仓库的 `origin`，本机需要 GitHub SSH 权限；fork 可用 `DEPLOY_REMOTE` / `DEPLOY_URL` 覆盖）。
- 本地 `dist/index.html` 与云端页面来自同一份源码、同一套构建；云端更新通常需要 30–90 秒生效。

> GitHub Pages 是公开托管：仓库与站点内容对所有人可见；如果你后续要放不可公开的内容或绑定自定义域名，可以再调整。中国大陆网络访问 `github.io` 可能较慢，必要时可以加一个 Cloudflare Pages / Vercel 镜像。

---

## 立即打开

**本地服务（当前会话已启动）**：<http://127.0.0.1:4173/>

如果服务没有在运行，任选一种方式：

```powershell
# 方式 A：项目根目录下运行（需要 Node.js 18+）
cd microduck-handbook
npm start                 # 等价于 node serve.mjs，默认 http://127.0.0.1:4173/

# 方式 B：双击 start.cmd（Windows）
# 方式 C：直接双击 dist/index.html —— 它是单文件离线页面，不联网也能用
```

重新构建（修改内容后）：

```powershell
npm install               # 首次
npm run build             # 生成单文件 dist/index.html，约 1 秒
```

> 注意：如果在 UNC 网络路径上构建，Vite 会受路径影响；本项目使用 esbuild 直接打包，不依赖 Vite，网络盘上也能正常构建。

---

## 网站里有什么

| 页面 | 路径 | 内容 |
|---|---|---|
| 总览 | `#/` | 主视觉、MicroDuck 规格与关节 ID 地图、路线卡、九阶段路线图、成本构成与“大实话”、高频翻车 |
| 选路线 | `#/routes` | 30 秒选路线问答、三条路线对比、每条路线的真实代价、成品/仿真/资料选项 |
| 手搓步骤 | `#/guide` | **九个阶段（00–08）、56 个可勾选步骤**：目标、时间、花费、完成标志、容易翻车、原始资料；进度本地保存；可打印/存 PDF |
| 采购清单 | `#/bom` | 飞特版 23 项外购件 + 33 项打印件逐行清单、勾选“已备齐”、打印件整套开关、分类筛选、隐藏成本、现实预算计算、原表来源与采购入口 |
| 接线图 | `#/wiring` | 原创交互式接线沙盘：10 步从电池到 15 颗舵机/IMU/ToF/摄像头/喇叭；点击步骤高亮对应节点与连线；附上电前检查表与文字版接线表 |
| 首跑操控 | `#/software` | 镜像核对与烧卡、首次开机与配网、Studio 上手清单、手柄键位图、急停与安全、故障速查、更新与许可 |
| 翻车急救 | `#/pitfalls` | 28 条按症状/原因/解法整理的常见坑，支持搜索与分类筛选；专门的安全红线区块 |
| 资料库 | `#/resources` | 版本矩阵、分组资源链接、FAQ、署名与许可、价格快照说明 |

### 几个值得试的交互

- **进度系统**：步骤勾选、阶段完成状态、总进度环、首页进度与“继续下一步”全部联动；保存在 `localStorage`（`microduck.progress.v1`），刷新/重启浏览器都在。
- **选路线问答**：按你的目标、预算和动手意愿给出推荐与理由，不是简单按预算排序。
- **BOM 会算账**：取消勾选不需要的件，实时看“已备齐小计”和“现实预算”；打印件整套可单独开关。
- **接线沙盘**：10 步逐一高亮，支持键盘操作和上一/下一步；文字版接线表作为无障碍替代。
- **翻车急救**：按症状搜索、按阶段筛选；手机端可用。

---

## 这份手册的事实基线（2026-12-15 核对）

| 项目 | 版本 / 日期 | 说明 |
|---|---|---|
| 飞特版装配 BOM | **2026-11-02**（12-07 同步） | 33 项打印件 + 23 项外购件，原表合计 **¥2,969.23** |
| 飞特版 3D 打印工程 | **2026-12-15** | 5 盘（PETG / PLA / TPU），Bambu Studio 摆盘；预设 P2S、0.4 mm 喷嘴、0.2 mm 层高 |
| 安装指导书 | **2026-12-14**（24 页） | B 站《MicroDuck 从零安装教程》已更新至 12 集 |
| 整卡镜像 | **20261104** | Radxa ZERO 3W + 飞特 HD-1910；发布页现标明预装正式软件 **2026.12.9**；SHA-256 `5a4b9e7e6030931b881c8bb664f74d046962dc65a698fa87bba0154ad189a1c4` |
| 最新正式软件 | **2026.12.9**（2026-12-11 发布） | 手柄逐键自定义、13 个官方情绪等；2026.12.3 是 12 月初版本；以 Studio 更新页 / Releases 为准 |
| MicroDuck 本体 | 25 cm / < 800 g / 15 舵机 / 14 RL 关节 / 50 Hz | 官方软件 Apache-2.0；官方成品预购价 $399（不含税运） |
| 官方整机开放程度 | 软件 + RPI Robot HAT 等 | 官方**没有**发布完整整机 BOM、可编辑机械 CAD、`imu_to_dxl` 板工程；手搓方案均为社区复刻/逆向 |

**关键口径：**

- 舵机 ID：右腿 `10–14`、左腿 `20–24`、颈/头/嘴 `30–34`；总线 IMU 板 `200`。嘴 `34` 是第 15 个舵机，不参与 14 维 RL 动作。
- 头部总线串顺序是 `30 → 31 → 34 → 32 → 33`，末端接 HAT `J14`；HAT 没有单独电池口，电从头部串送上来。
- 主线硬件：飞特 HD-1910M ×15 + Radxa ZERO 3W + RPI Robot HAT + 自研总线 IMU 小板（ID 200）+ HUB/香蕉板。
- 三条路线（飞特 / XL330 / S288）的舵机、打印件与镜像**不能混用**。
- 镜像与部分模型仅限个人非商业；不要卖烧好的卡，不要随收费产品分发；图纸/模型遵循 CC BY-NC-SA 4.0。

---

## 技术实现

- **React 19 + esbuild**：没有运行时框架依赖，也不从 CDN 加载任何资源；所有插画为原创内联 SVG，字体使用系统字体（Noto Sans SC / Bahnschrift / 微软雅黑等）。
- **单文件离线构建**：`scripts/build.mjs` 把 JS、CSS 内联进 `dist/index.html`；`file://` 直接打开也可用，hash 路由不依赖服务端重写。
- **零依赖本地服务**：`serve.mjs` 只用 Node 内置模块，默认 `127.0.0.1:4173`；仅监听本机回环地址。
- **数据驱动**：`src/data/guide.js`、`bom.js`、`alternatives.js`、`pitfalls.js`、`resources.js`、`wiring.js`、`software.js` 分离内容与视图；进度键稳定，修改内容不会丢用户勾选（只要不改已有 step id）。
- **可访问性**：语义化标题与地标、跳过正文链接、可见焦点样式、复选框/按钮的 `aria-*` 状态、键盘可操作；动画遵守 `prefers-reduced-motion`；提供打印样式。
- **响应式**：1440 / 1024 / 390 宽度验证；移动端导航为抽屉 + 粘性阶段条；接线图在窄屏可横向滚动。
- **不使用 Cookie / 不发起统计 / 不加载外部脚本**；数据只保存在本机 `localStorage`（`microduck.progress.v1`、`microduck.bom.v1` 等）。

### 目录结构

```
microduck-handbook/
├── index.html                 # 单文件模板（构建时注入 CSS/JS）
├── dist/index.html            # 构建产物：离线单文件网站
├── serve.mjs / start.cmd      # 零依赖本地服务 / Windows 一键启动
├── scripts/
│   ├── build.mjs              # esbuild 打包 + 内联
│   └── shot.mjs               # 截图辅助（Chrome/Edge headless）
├── src/
│   ├── App.jsx / main.jsx     # hash 路由与入口
│   ├── pages/                 # 8 个页面
│   ├── components/            # Header、Footer、art/（原创插画）
│   ├── data/                  # 指南、BOM、路线、避坑、资料、接线、首跑数据
│   ├── lib/                   # 进度 store、滚动 reveal、金额格式化
│   └── styles/                # base + 各页样式
├── tests/                     # 端到端测试（e2e.mjs）与截图脚本（screenshots.mjs）
├── qa/
│   ├── final/                 # 精选桌面/移动端截图与打印样式截图（npm run shots 生成）
│   ├── verification-report.md # 独立验收报告（P0/P1/P2）
│   └── *-qa.mjs / *_notes.md  # 各页专项巡检脚本与核对记录
├── research/                  # 事实底稿、协作说明、数据核对记录
├── README.md / NOTICE.md
```

### 打包分发（发给别的电脑部署）

```powershell
npm run package
# 产物在 release/：
#   microduck-handbook-v1.0.0-deploy.zip      # 推荐：site/ + source/ + START-HERE.md + DEPLOY.md
#   microduck-handbook-v1.0.0-deploy.tar.gz   # macOS / Linux
#   microduck-handbook-v1.0.0-site-only.zip   # 最小包：只含构建好的站点
#   SHA256SUMS.txt                            # 压缩包校验值
```

包内 `START-HERE.md` 有三步上手与部署路径；`DEPLOY.md` 覆盖离线 / 局域网 / Cloudflare Pages / Netlify / Vercel / GitHub Pages / Nginx 与排障。`site/index.html` 是单文件离线站点，可单独发送。打包脚本与模板在 `scripts/package.mjs`、`packaging/`。

### 测试

```powershell
npm run build        # 构建
npm run package      # 打包到 release/（站点 + 源码 + 部署文档 + 校验值）
npm run test:e2e     # 13 项端到端检查（使用本机 Chrome/Edge，headless）
npm run shots        # 生成桌面/移动端/打印样式截图到 qa/final/
```

端到端覆盖：路由与导航、跳过导航链接、菜单、进度勾选与持久化/重置、深链 `?focus=`、BOM 小计（2969.23 → 2830.23 → 2660.23 → 恢复）与持久化、接线 10 步切换/文字表/检查清单、首跑复制按钮与预检、翻车搜索/分类/空状态、FAQ、响应式无横向溢出（1440/768/390 × 全部 8 路由）、控制台错误、外链 `target=_blank` + `noopener`、未知路由回退等。截图与测试均在真实 Chrome 中执行。

除端到端外，各页面还保留了可重复运行的专项巡检脚本（`qa/bom-qa.mjs`、`qa/wiring-qa.mjs`、`qa/curator-qa.mjs`、`qa/art-qa.mjs`），独立验收记录见 [`qa/verification-report.md`](qa/verification-report.md)。

最终独立验收结论（2026-12-15，验收员基于最终构建复验）：**P0 = 0，P1 = 0**。验收期间发现唯一 P1 是“把社区复刻主仓库的 3D 接线页称为‘官方 3D 接线图’”，已在最终构建前统一改为“复刻主仓库 3D 接线图（社区整理，非 Pollen 官方）”并复验残留为 0；其余为不影响交付的 P2 建议（移动端部分触控目标偏小、BOM 打印仅当前 Tab、打印页码、移动端横滑提示等），记录在验收报告中。验收报告、原始数据与 QA 脚本已随仓库保留；体积较大的验收截图/精选截图留在本地工作区 `qa/`，不随公开源码仓库分发（可用 `npm run shots` 重新生成精选截图）。

截图说明：长页面（指南约 17k px、手机版首跑/翻车/指南约 20–28k px）超过 Chromium 约 16384 px 的整页截图纹理上限，整页截图会出现内容重复的伪影，因此交付截图以视口/分段为主，不提供失真的“整页长图”。

---

## 来源与署名

本手册是**独立整理**，与 Pollen Robotics、Hugging Face 及任何复刻项目作者均无隶属关系，未获其背书。

主要参考与链接（详见站内“资料库”页与 [`NOTICE.md`](NOTICE.md)）：

- **Pollen Robotics / Hugging Face**：MicroDuck 官方软件、训练工程、浏览器仿真、产品页与规格。
  <https://github.com/pollen-robotics/microduck> · <https://github.com/pollen-robotics/microduck_rl> · <https://huggingface.co/spaces/pollen-robotics/microduck-simulator>
- **fanhao375/microduck-replica**：飞特版整机复刻、镜像、Studio、BOM、首次使用指南、3D 接线数据与大量实测记录。
  <https://github.com/fanhao375/microduck-replica>
- **fanhao375/microduck-replica-cad**（机械行者Robo）：CAD、3D 打印摆盘、安装指导书、装配视频与 BOM 原始整理。
  <https://github.com/fanhao375/microduck-replica-cad>
- **7757/fanduck**：XL330 复刻资料包与镜像工作台。
- **Qiaozhi012/microduck-s288**：S288 路线、训练与部署资料。
- **joeynyc/awesome-microduck**：社区生态索引。

原始图纸、模型、镜像与策略的许可归各作者所有；本手册中的原创文字、页面设计、交互与插画由本项目编写/绘制。引用的事实、价格、截图与链接版权归原作者。**请以原始仓库的最新说明与许可为准。**

---

## 已知限制与提醒

- **这是一份路线图，不是原资料的替代品。** 真正动手时，请同时打开 BOM、安装指导书、首次使用指南和复刻主仓库的 3D 接线图（社区整理，非 Pollen 官方），并按仓库最新版本核对。
- **价格是 2026-11-02 的快照**，来自社区采购记录；不同店铺/时间波动很大，部分链接可能失效。BOM 页面已保留原表链接并标注“以原表为准”。
- **XL330 与 S288 只做了路线级对比**，没有逐步装配教程；它们的信息量、风险和资料完整度都与主线不同。
- **训练是进阶话题。** 飞特版自带可用策略来自复刻镜像/作者；训练目录截至 2026-12 仍是接入基线，不承诺“照教程训几天就能上真机走”。先跑通现成策略。
- **安全责任在操作者。** 锂电、发热的舵机、夹手的连杆和会摔的机身都真实存在；请阅读站内“安全红线”，第一次上电/站立/做技巧时做好支撑与清场。
- 本手册不是医疗、消防或电气安全规范；如不确定，请找有经验的人现场协助。

---

## 致谢

感谢 Pollen Robotics 与 Hugging Face 公开 MicroDuck 的软件、训练栈与部分硬件资料；感谢 **fanhao375**、**机械行者Robo** 与所有贡献者把飞特版复刻、镜像、Studio、BOM、装配书、3D 接线图和实测记录开放出来；感谢 **Fanduck**、**S288** 与 awesome-microduck 等社区项目让选择更多；也感谢每一位把翻车记录写下来的人。

> 人人都有属于自己的一只鸭子。🦆
