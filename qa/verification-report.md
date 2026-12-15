# 《MicroDuck 手搓手册》独立验收报告（verifier）

> **修复确认（lead，2026-12-15 15:55 重建；verifier 16:00 复验通过）**
> 1. **P1-1 已修复**：`WiringPage.jsx`、`wiring.js`、`guide.js`、`README.md`、`research/brief.md` 中所有「官方 3D 接线图」已改为「复刻主仓库 3D 接线图 / 主仓库 3D 接线图」，首次出现处注明「社区整理，非 Pollen 官方」。verifier 在最终构建（`dist/index.html` 2026-12-15 15:55:00，1,152,004 B）上复验：全站 `官方 3D 接线` 残留 **0** 处；接线页 DOM 中「主仓库 3D 接线图」10 处、「非 Pollen 官方/社区整理」说明存在；`npm run test:e2e` **13/13** 通过。修复前证据：`verify-wiring-step10-1440.png`（15:40 截图，可见旧文案「官方 3D 接线图」）；修复后：`verify-wiring-1440.png`（15:56 截图）。
> 2. **P2-3 部分已修**：`guide.css` 已加 `@page { size: A4; margin: 14mm 12mm }`、`body { print-color-adjust: exact }`、`.phase-card__head { break-inside: avoid }`；verifier 在最终构建 794px 打印媒体下复验：56/56 步可见、勾选 2 项保留、导航/按钮/页脚全隐藏、`scrollW == clientW`（`verify-data/final-print-check.txt`）。
> 3. 本轮 `verify-{8路由}-*.png` 整页截图与打印截图已于 15:56–15:58 由最终构建重新生成；15:39–15:52 的分段截图与 `verify-wiring-step10-1440.png`、`verify-routes-quiz-390.png` 等为修复前（15:40 构建）证据，用于记录 P1-1 原文案与 P2-4 现象。
> 4. 原 `qa/_verify-*` 临时文件已全部移入 `qa/verify-data/`，`qa/` 根目录不再有 `_verify-*`；报告引用的 `verify-*.png` 与 `verify-data/` 均保留。

- **验收对象**：`X:\`（`agentspacelab/microduck-handbook`），站点 `http://127.0.0.1:4173/`
- **验收构建**：主验收在 `dist/index.html` 2026-12-15 15:40:11 构建（1,151,359 B）；**最终复验在 15:55:00 构建（1,152,004 B，含 P1-1 修复与打印/可访问性调整）**；两次均未发现 dist 落后于 src
- **验收时间**：2026-12-15 15:35–16:15（Asia/Shanghai）
- **方法**：Chrome headless（Playwright `playwright-core`，`C:\Program Files\Google\Chrome\Application\chrome.exe`）独立脚本 + `npm run test:e2e` + GitHub API/原始 README 对照 + 全量外链 HTTP 探测；**不修改** `src/`、`dist/`、`scripts/`、`package.json`。截图与数据证据在 `qa/verify-*.png`、`qa/verify-data/`。
- **结论**：**P0 阻断：0 条；P1 应修：1 条（内容/归属口径，文字级，非功能阻断）——已在 15:55 构建中修复并经本轮复验确认，当前残留 0；P2 建议：6 条（P2-3 部分已修，其余仍为可选打磨）**。功能、事实数字、响应式、打印、深链、持久化、链接（可达部分）均通过。**最终构建可交付**。

> 说明：本文把「事实/功能问题」与「主观审美建议」分开。凡标 **[事实/功能]** 的都能用脚本或原始资料复现；标 **[主观审美]** 的是设计建议，不影响验收通过。

---

## 1. 结论摘要

| 维度 | 结果 | 证据 |
|---|---|---|
| 8 路由 × 1440/768/390 布局 | 通过：0 横向溢出、0 console/page error、0 请求失败、每页唯一 h1、0 标题层级跳级、0 非滚动容器越界元素 | `verify-data/audit.json`；`verify-*-1440/768/390.png` |
| 粘性栏 | 通过：header 73px（390 为 65px）；guide rail / guide 移动阶段条 / software TOC 条均贴 header 下方，实测不遮挡正文与锚点 | `verify-data/interact2.json`、`verify-data/sticky.txt`（见 §4） |
| 关键交互 | 通过：问答 5 种结果、指南打印、BOM 全链路、接线键盘/重置、首跑复制降级、深链、前进后退、刷新持久化 | `verify-data/interact-run1.json`、`verify-data/interact-run2.json` |
| e2e | 通过：最终构建复跑 **13/13**；15:40 构建 13/13；首轮（15:36，重建前）12/12 | `verify-data/e2e-final.txt`、`e2e-post-rebuild.txt`、`e2e-initial.txt` |
| 事实/版本 | 通过：12.9=2026-12-11、12.3=2026-12-01（12 月初）、1104 预装 12.9 且 SHA 一致、BOM 2,969.23/139/2,830.23、ID/头部串/J14/J5、九阶段 56 步、无“八阶段” | §5；GitHub API + 原始 README |
| 链接 | 83 个唯一外链：68 个 200/206；9 个淘宝/天猫/京东反爬；6 个受本机网络/反爬限制未见 200（非 404 证据） | `verify-data/linkcheck-run2.json`；§6 |
| 可访问性基础 | 通过：唯一 h1、标题层级、可访问名、aria 状态、跳过正文链接、装饰 SVG 均在 `aria-hidden` 祖先内、键盘可达、焦点可见 | §7 |
| 内容质量 | 通过（除 P1-1）：安全提示醒目、免责声明/许可清楚、“训练不承诺一定成”、未把 XL330/S288 数据写成飞特版；未发现错别字/夸大承诺 | §5、§8 |
| 视觉 | 整体质量高、系统一致；若干可选打磨见 §8 | 截图 `verify-*.png` |

**必须提醒的一项验收方法坑（不是站点 bug）**：Chrome/Playwright 的整页截图在页面高度 > 16384px 时会把内容重复拼接（`guide@1440` 17,193px、`guide@390` 28,243px、`software@390` 19,940px、`pitfalls@390` 19,972px）。`verify-guide-1440.png`、`verify-guide-390.png`、`verify-software-390.png`、`verify-pitfalls-390.png` 末尾出现的“重复页面”是**截图工具限制**；DOM 实测 guide 只有 1 个 `.site-header`、1 个 `.page-head`、9 个 `.phase-card`、56 步（`verify-data/dom.txt`）。移动端/长页视觉请以分段截图（`verify-guide-print-a4-*.png`、`verify-*-top-390.png` 等）为准。

---

## 2. P0 阻断

**无。**

- 未发现坏链（可探测范围内 0 个 404/410）、未发现事实数字错误、未发现关键交互坏掉、未发现移动端横向滚动或主要布局破版、未发现 console/page error。

## 3. P1 应修

### P1-1 [事实/内容·归属] 把社区仓库的 3D 接线页称为「官方 3D 接线图」——共 14 处

> **状态：已修复（lead，15:54–15:55；verifier 16:00 复验通过）。** 最终构建中 14 处已全部改为「复刻主仓库 3D 接线图 / 主仓库 3D 接线图」，`wiring.js:5/21/74/619/626`、`WiringPage.jsx:1123/1134/1234/1245/1551/1586`、`guide.js:363/367/421` 均已更新；首次出现处注明「社区整理，非 Pollen 官方」。复验：全站 DOM `官方 3D 接线` 匹配 **0**、`主仓库 3D 接线图` 匹配 10、页面含「非 Pollen 官方/社区整理」说明（`verify-data/final-build-check.txt`）；`npm run test:e2e` 13/13（`verify-data/e2e-final.txt`）。以下为**修复前**的问题记录与证据，保留用于追溯。

- **页面**：接线页（`#/wiring`，多处）、指南页步骤 05/电气的链接与正文（`#/guide`）。数据/视图位置：`src/data/wiring.js`（5、21、74、619、626 行）、`src/pages/WiringPage.jsx`（1123、1134、1234、1245、1551、1586 行）、`src/data/guide.js`（363、367、421 行）。
- **证据**：
  - `wiring.js:626` 直接写作 `label: '官方 3D 接线图（fanhao375/microduck-replica · wiring3d）'`，链接指向 `https://fanhao375.github.io/microduck-replica/wiring3d/`；页面上“来源与核对”区块同样这样展示。
  - 我抓取了该链接页面（HTTP 200）：标题为 **「Microduck 接线图（3D）」**，页面自述「IMU 小板：本项目自研　HUB、香蕉板：社区开源设计（Apache-2.0）　HAT：Pollen Robotics 开源设计　主控：Radxa ZERO 3W」，**没有任何“官方”自称**。
  - 与站内自身口径冲突：`alternatives.js:646`「官方没有发布完整整机 BOM、可编辑机械 CAD 与 imu_to_dxl 板工程」、`alternatives.js:630`「这本手册是独立整理，不是官方文档」、`alternatives.js:638`「与 Pollen Robotics、Hugging Face、fanhao375、机械行者Robo 及其他项目作者均无隶属关系」。
  - 这属于验收清单第 6 条「是否把第三方资料说成官方」：读者可能误以为 `fanhao375.github.io` 是 Pollen 官方页面，或以为“官方”指 fanhao375（但站内“官方”一直指 Pollen / 上游）。
- **复现**：打开 `#/wiring`，看沙盘下方“来源与核对”第一条与画布右下“官方 3D 接线图 ↗”；或 `#/guide` 步骤 05 的资料来源 chip「官方 3D 接线图」。
- **建议修复（文字级，低风险）**：统一改为「复刻主仓库 3D 接线图（fanhao375/microduck-replica）」或「3D 接线图（社区复刻主仓库）」；首次出现处加一句“非 Pollen 官方资料，作者为 fanhao375 复刻项目；本页沙盘是示意图，不替代它”。`alternatives.js` / `resources.js` / `pitfalls.js` 里不带“官方”前缀的「3D 接线图」无需改；`官方 RPI Robot HAT`、`官方浏览器仿真`、`官方成品`、`官方 XL330 路线`、`官方 10 个 ONNX 策略` 等用法均正确，勿误改。
- **截图（修复前）**：`verify-wiring-step10-1440.png`（15:40，可见旧文案「官方 3D 接线图」）；修复后：`verify-wiring-1440.png`（15:56 重建后截图，旧文案已消失）。

> 说明：`research/brief.md` §3.3 自己也写了“按官方 3D 接线图 10 步”，所以这条是团队底稿层面的口径含糊，需要 lead 决策“官方”指谁；无论指谁，站内应统一并注明归属。若 lead 确认「官方」= 该复刻项目自己的“官方接线页”而有意保留，则本条降为 P2，但建议至少加一句“非 Pollen 官方”。

**P1 清单即以上 1 条（已修复并复验）。** 功能/事实/布局层面无应修项。最终构建复验（16:00）：`audit.json` 24/24 采样 0 溢出 / 0 console error / 0 跳级 / 每页 1 个 h1；`e2e-final.txt` 13/13。

---

## 4. 浏览器巡检结果（8 路由 × 3 视口，重建后复跑）

数据：`verify-data/audit.json`（24 次页面采样）；逐页整页截图 `verify-{home,routes,guide,bom,wiring,software,pitfalls,resources}-{1440,768,390}.png`。

| 检查项 | 1440 | 768 | 390 | 备注 |
|---|---|---|---|---|
| 横向溢出（docScrollW > clientW） | 0/8 | 0/8 | 0/8 | 全部 `scrollW == clientW` |
| console/page error / 请求失败 | 0 | 0 | 0 | 24/24 干净 |
| h1 数量 | 每页 1 | 每页 1 | 每页 1 | 文案与路由一致（见 §5） |
| 标题层级跳级 | 0 | 0 | 0 | 首轮 `footer h4` 已改 `h3`，复验通过 |
| 非滚动容器越界元素（右/左超出视口） | 0 | 0 | 0 | 宽表格/接线画布均在 `.table-scroll`/`.wiring-canvas-scroll` 内 |
| 粘性 header 高度 | 73px | 73px | 65px | 固定在顶部，不遮正文（见下） |
| 粘性侧栏/TOC | guide rail 92px 起；wiring rail 88px 起；software TOC 96px 起 | guide 移动阶段条；software TOC 条 | 同左；`sw-tocbar` 滚动后 top=64px、bottom=125px；`guide-mobilenav` top=64px、bottom=112px | 均贴 header 下沿（header bottom=65px），实测不盖住相邻内容/锚点 |
| 目标尺寸 < 40px（390） | — | — | 见 P2-1 | 不含正文内联链接与 sr-only input |

**锚点/深链实测**（`verify-data/interact2.json`）：
- `#/resources?focus=faq`：scrollY=4929，`#faq` top=136px（header bottom=73px）→ 不被遮挡；截图 `verify-resources-focus-faq-1440.png`。
- `#/pitfalls?focus=safety`：scrollY=8494，`#safety` top=136px；截图 `verify-pitfalls-focus-safety-1440.png`。
- 页内跳转：resources「常见问题」→ top=136；「署名与许可」→ top=136；pitfalls「安全红线」→ top=136；routes「对比表」→ top=136；**全部落在粘性 header 之下**。
- 移动端 software TOC 点击：滚动后 target top=213px（tocBottom=125px）→ 不被遮挡。

**移动端横向滚动容器**（`verify-data/interact2.json`）：`wiring-steps` scrollWidth 1455 / clientWidth 340，`.wiring-canvas-scroll` 1000/356，页面本身无横向滚动；截图 `verify-wiring-step7-390.png`。
**移动端菜单**：`aria-expanded` 开/合正确；Escape 关闭并回到菜单按钮；打开时 `body overflow:hidden`，关闭恢复；8 个导航链接 + 1 个附加链接（e2e 校验 8 个 `.mobile-menu__link`）。
**BOM 移动端**：`verify-bom-list-390.png` 表格卡片化、Tab 与筛选条不溢出；`verify-bom-390.png`、`verify-bom-768.png`。
**接线图**：10 步切换与高亮正常（`[data-step]` 11 个 = 全图 + 10 步）；step 4 文本含 `30 → 31 → 34 → 32 → 33`；step 7 含 J5/3V3；step 10 为 HAT 其余口；文字表含 `30 颈俯仰 → 31 头俯仰 → 34 嘴 → 32 头偏航 → 33 头横滚`、`J14`、`J5`、`GND`。截图 `verify-wiring-step10-1440.png`、`verify-wiring-step7-390.png`、`verify-wiring-1440.png`。
**首跑页**：12 个复制按钮；键位表（Start / Select 短按 / Select 按住 2 秒 / 十字键下 / 十字键右 / 十字键上按住 3 秒 / LB / RB / Y / B / 扳机 / A / X 等）齐全；`#gamepad` 与 `#safety` 存在；截图 `verify-software-1440.png`、`verify-software-gamepad-390.png`、`verify-software-copyfail-1440.png`。
**翻车页**：28 张卡、9 条高频、8 个分类（全部 28/采购 5/打印 4/装配 3/接线 5/软件 4/首跑 4/安全 3）；空状态与重置（e2e）、深链到安全红线（上）；安全红线区深色高对比、红框醒目（`verify-pitfalls-1440.png`）。
**资料库**：版本矩阵、FAQ（`aria-expanded` 切换、`is-open`）、署名与许可、许可 CC BY-NC-SA 0；截图 `verify-resources-1440.png`、`verify-resources-versions-390.png`、`verify-resources-focus-faq-1440.png`。
**首页**：hero、规格条（15 舵机/14 RL 关节/50 Hz/33 项打印件/2 种 IMU）、ID 地图、三张路线卡、九阶段、成本构成、翻车卡、CTA 均正常；`verify-home-1440.png`、`verify-home-768.png`、`verify-home-390.png`。

---

## 5. 交互独立验证（e2e 未覆盖/需独立复验项）

完整原始输出：`verify-data/interact-run1.json`、`verify-data/interact-run2.json`；e2e：`verify-data/e2e-post-rebuild.txt`（13/13）、`verify-data/e2e-initial.txt`（12/12，重建前）。

| 项 | 方法 | 结果 |
|---|---|---|
| 问答 5 种结果 | 逐题点击：飞特（亲手装+¥3k+会焊接）、**官方成品**（直接拥有+还没算过+别碰烙铁）、**XL330**（复刻官方原版+¥5k 以上+电路代码都想碰）、**仿真**（先免费看看+0 元+别碰烙铁）、**S288**（亲手装+还没算过+不想画 PCB） | 5/5 结果名与 kicker 正确：官方成品 MicroDuck / 官方 XL330 路线 / 官方浏览器仿真 / S288 免画板路线 / 飞特 HD-1910 复刻；各含 3 个下一步链接、理由与“冷水”提示；无 console 错误。截图 `verify-quiz-feitech-1440.png` |
| 指南打印样式 | 勾选 2 步 → `emulateMedia({media:'print'})`；另以 794px（A4 内容宽）复测 | **通过**：9 个阶段、**56/56 步标题可见**；勾选 2 步保留（深底 `rgb(23,25,30)` + 黄勾 `rgb(255,212,59)`，`verify-guide-print-checked.png` 可见）；`.site-header`/`.site-footer`/`.guide-rail`/`.guide-mobilenav`/`.guide-dash`（打印/重置/继续按钮）、`.phase-card__actions`、`.step__links`/`.chip-link` 全部隐藏；`.reveal` 全部 opacity 1；794px 下 0 溢出（print H=17,837）。截图 `verify-guide-print-a4-1.png`、`verify-guide-print-a4-2.png`、`verify-guide-print-checked.png` |
| BOM 全部取消/全部勾选 | 点“全部取消”→ 已备齐小计 ¥139.00（仅整套打印件）→ 现实预算 ¥439.00；再“全部勾选”→ ¥2,969.23 | 通过 |
| BOM 分类筛选 | 分类 chips：全部 23 / 舵机 1 / 主控与存储 2 / 板卡·传感·电池 9 / 结构金属件 1 / 轴承·紧固件 9 / 手柄 1；选“舵机”后按钮变“勾选本组/取消本组”；取消本组 → 已备齐 ¥1,169.23（2,969.23−1,800）；勾选本组恢复 ¥2,969.23；可见行全部恢复勾选 | 通过 |
| BOM 预留金滑杆 | 设 500 → 现实预算 ¥3,469.23；聚焦后 `ArrowLeft` 步进 −10 → ¥3,459.23；预设 ¥0 → ¥2,969.23 且提示文案切换为“没留缓冲…”；预设 ¥300 恢复 | 通过 |
| BOM 打印件 Tab/开关 | 打印件 33 行；`role="switch"` 初始 true；关闭 → 已备齐小计 **¥2,830.23**、现实预算 ¥3,130.23、状态“整套打印件未计入 · 未备齐 ¥139.00”、`aria-checked=false`；`setcard` 文案“已备齐小计不含 ¥139.00 · 已打印 33/33”（注：我在首轮脚本里误把“未计入”断言到 `.bom-setcard__state`，实际该词在 `.bom-stat__note`，属**脚本误报**，站点文案正确）；打印件筛选“轮滑选装”行数收窄；恢复默认按钮 → 2,969.23 / 3,269.23 | 通过；截图 `verify-bom-prints-off-1440.png` |
| BOM 隐藏成本 Tab | 含 NP-F550 充电器、螺纹胶、工具、运费/补件；显示当前预留金与计算后的现实预算 | 通过；`verify-bom-hidden-1440.png` |
| BOM 刷新持久化 | 关打印件 + 预留金 500 → 刷新：已备齐 ¥2,830.23、现实预算 ¥3,330.23，前后一致 | 通过 |
| 接线键盘 ←/→ | 聚焦步骤 4 按 `ArrowRight` → 步骤 5；`ArrowLeft` → 步骤 4；沙盘区域级按键亦生效 | 通过 |
| 接线检查清单重置 | 勾 2 项 → “已核对 2 / 11”；点“清空勾选” → “已核对 0 / 11”，复选框回到未勾选 | 通过 |
| 首跑复制成功 | 点第 1 个复制按钮（镜像 SHA-256）→ “已复制”，`aria-live` 播报“已复制到剪贴板”；`navigator.clipboard.readText()` 实际读到 `5a4b9e7e6030931b881c8bb664f74d046962dc65a698fa87bba0154ad189a1c4`，与 README/发布页一致 | 通过 |
| 首跑复制失败降级 | 覆写 `navigator.clipboard.writeText` 为 reject + `document.execCommand=()=>false` 后点第 2 个按钮 → 按钮文案“复制失败，请手动复制”，`aria-live` 播报“复制失败，请手动选中文本复制”，3.2s 后恢复；截图 `verify-software-copyfail-1440.png` | 通过 |
| 首跑安全口径 | 页内含：Select 短按=急停、Select 按住 2 秒=坐下+卸力+关机、摔倒后不会自动卸力、低电量只警告（不会自动关机）；`#safety` 区块可见 | 通过 |
| 首跑 2026.12.3 口径 | 文本：“最新 2026.12.9 2026-12-11 发布… 12 月初 2026.12.3 2026-12-01 发布 · 追激光、可选的新版配套驱动… 截至 2026-12-15，Releases 上最新正式软件是 2026…”；12.3 明确归为 12 月初、非最新 | 通过（首轮脚本用跨句正则误报，已排除） |
| 资料库 `?focus=faq` | 见 §4；另外点击页内 jump nav 也落入同一位置 | 通过 |
| 浏览器前进后退 | 首页→路线→BOM，`goBack`×2 回首页、`goForward`×2 回 BOM，URL 与 h1 同步（routes h1 为“先选路，再动手。”） | 通过 |
| 刷新持久化（跨页） | guide 勾 2 → 刷新 2；software 勾 1 → 刷新 1/6；wiring 勾 1 → 刷新 1/11；首页显示 2/56；`localStorage` 键 `microduck.progress.v1`、`microduck.software.preflight.v1`、`microduck.wiring.checklist.v1` 互不串键 | 通过 |
| 首页 CTA/路线卡 | hero“开始手搓”→ `#/guide`；route-card 链接 → `#/routes` | 通过 |
| 首页/菜单 | 移动端菜单开合、Escape、滚动锁定、焦点返回 | 通过 |

**已排除的脚本误报（不是站点问题，记录备用）**：
1. 打印按钮 computed `display:flex`：它在 `.guide-dash` 内，祖先 `display:none`，实测量 `rect=0` 且整条祖先链隐藏（`PRINT2` 复核 `printBtn:"hidden"`）。
2. `十字下`：实际文案为 `十字键下` / `十字键右`，比简称更清楚，键位齐全。
3. `2026.12.3` 与“最新”同现：是“最新 2026.12.9 … 12 月初 2026.12.3”的并列说明，口径正确。
4. BOM 隐藏面板中也有同名“全部勾选/取消”按钮；操作前需确认 Tab 面板可见（我的脚本按 `#bom-panel-purchased` 限定后通过）。
5. 装饰性 SVG 缺 `aria-hidden`：深查确认未标 aria 的 svg 祖先链全部带 `aria-hidden="true"`（8 页 0 例外），**可访问性处理正确，无需改**。
6. 长页整页截图重复：见 §1 的 16384px 工具限制说明。

---

## 6. 事实与一致性核对（对照原始来源）

事实底稿：`research/brief.md`；原始来源通过 GitHub API / raw 文件 / 原始 README 实测（`verify-data/orig-*.txt`、`verify-data/rel-out.txt`，见 §11）。

| 项 | 站内值 | 原始来源核对 | 结论 |
|---|---|---|---|
| BOM 原表合计 | ¥2,969.23；23 外购 + 33 打印；2026-11-02（12-07 同步）；15 舵机 ¥1,800；打印件 ¥139 | `fanhao375/microduck-replica` BOM README（HTTP 200）：「**原表合计：2969.23 元**」「**33 项打印件、23 项外购件**」「整套打印件价格记录：**139 元**」「2026-11-02 版（2026-12-07 … 同步）」「飞特HD1910M舵机 15 120 1800」 | 一致 |
| 外购合计 / 2,830.23 | 关打印件 → 2,830.23（= 2,969.23 − 139）；页面口径“已备齐小计不含打印件” | 2,830.23 为派生值（原 README 未单列）；算法与 BOM 原表结构一致 | 一致 |
| 最新软件 | 2026.12.9，2026-12-11 发布；逐键手柄、13 官方情绪、配套驱动 control.69；锁定 Start/Select | GitHub API `releases/tags/microduck-software-v2026.12.9`：`published_at 2026-12-11T02:29:57Z`（北京 12-11 10:29）；标题「2026.12.9 正式软件 · 手柄按键设置（每个键都能改）、13 个官方情绪 · 配套驱动 control.69」；正文“锁定的键：Start（进出模型接管）和 Select（卸力 / 按住关机）不能改” | 一致 |
| 2026.12.3 | “12 月初”，2026-12-01 发布；追激光 + 可选新驱动；非最新 | API：`published_at 2026-12-01T15:15:19Z`（北京 12-01 23:15）；标题「2026.12.3 正式软件 · 追激光，可选的新版配套驱动」 | 一致 |
| 1104 镜像 | 20261104；发布页预装正式软件 2026.12.9；SHA-256 `5a4b9e…a1c4` | API：`published_at 2026-11-04T10:57:46Z`；名称「1104 正式镜像 · Radxa ZERO 3W · 预装软件 2026.12.9」；正文 SHA-256 与站内/README 完全一致；`img.xz`/`.sha256` 资源 206 可达 | 一致 |
| 官方本体规格 | 约 25 cm、<800 g、15 舵机、50 Hz、ONNX 策略 | `pollen-robotics/microduck` README（HTTP 200）：「About 25 cm and 800 g」「a 50 Hz control loop driving fifteen servos」「export to ONNX」 | 一致 |
| 14 RL 关节 / 嘴 34 / 15 舵机 | 15 舵机中 14 个 RL 关节，第 15 个嘴（ID 34）由上层控制 | 官方 README 只写 15 舵机/50 Hz；14 RL + 嘴 34 源自源码/逆向资料，与 brief 一致；站内 guide/wiring/pitfalls/software/alternatives 交叉一致 | 一致（brief 基线） |
| 舵机 ID | 右腿 10–14、左腿 20–24、颈/头/嘴 30–34；IMU 200；30 neck_pitch/31 head_pitch/32 head_yaw/33 head_roll/34 mouth | 全站数据文件与页面一致（`wiring.js`/`guide.js`/`pitfalls.js`/`alternatives.js`/`software.js`）；与 brief §3.1 一致 | 一致 |
| 头部串 | `30 → 31 → 34 → 32 → 33`，末端 HAT **J14**；J13 并联；HAT 无单独电池口 | `wiring.js`、`guide.js`、`pitfalls.js` 与页面多处一致（含“34 在 32 前面”“不是按 ID 顺序”的警告）；与 brief §3.3 一致 | 一致 |
| ToF → HAT J5 | 1=GND、2=3V3、3=SDA、4=SCL；只供 3.3V；LPn/INT 不接；勿买 VL53L0X/L7CX | guide、pitfalls、wiring 三处一致；`wiring.js` 表与步骤 7 均含 J5/GND/3V3；与 brief 一致 | 一致 |
| 急停 / 安全 | Select 短按=急停卸力；按住 2 秒=坐下+卸力+关机；摔倒不会自动卸力；低电量只警告；Studio 红色“卸力”/空格 | software 页 `#safety`、键位表、guide 步骤 05/07、pitfalls 安全红线交叉一致；12.9 release 的 Select 说明吻合；实测页面文本四项全中 | 一致 |
| 九阶段 / 56 步 | 9 个阶段（00–08）、56 步；README 与页面一致 | DOM：`.phase-card`=9、`.step-item`=56；全站 grep 无「八阶段/八个阶段/8 个阶段」；guide.js 注释、resources FAQ、footer 均为“九个阶段” | 一致 |
| XL330 / S288 不混写 | 飞特版 BOM 只含 HD-1910M/飞特数据；BOM 页有“本清单只适用于飞特版”路由核对框；XL330 用 `$600–1,000+`（USD）、$359–629、$399；S288“待补全/无确定总价” | 页面实测：home 路线卡 02 为 `$600–1,000+`、03 为“待作者补全”；BOM 页对比卡、routes 对比表、alternatives 数据均为各自路线口径；无 ¥/$ 混用 | 一致 |
| CAD / 3MF / 安装书 | v2.2（飞特）、v1.1（XL330）；3MF 2026-12-15、5 盘、PETG/PLA/TPU；24 页安装书；12 集 B 站；CC BY-NC-SA 4.0；v1.1 无整套 3MF | CAD README（HTTP 200）：v2.2 飞特（2026-10-20）/v1.1 XL330；“24 页安装指导书”；「2026-12-15 版 3MF」「5 盘」；TPU；「本仓暂无该版整套打印工程」；CC BY-NC-SA 4.0；GitHub API releases：v2.2 2026-10-20、v1.1 2026-09-15 | 一致 |
| 训练/许可/免责 | 飞特训练目录为接入基线、不承诺训成；镜像/模型个人非商业；CC BY-NC-SA；非官方 | guide/pitfalls/resources/README 多处一致；release/README 口径支持；未发现“保证成功”“官方教程”类表述 | 一致 |
| 官方开放程度 | 官方没有完整整机 BOM、可编辑机械 CAD、`imu_to_dxl` 板工程；RPI Robot HAT 开源；官方不希望称 “open-source hardware” | 与 brief §3.1 一致；原始 README 未见整机 BOM/CAD；站内 `alternatives.js` 与 `resources` 表述一致 | 一致（brief 基线） |
| 首页成本构成 60.6% | 15 舵机 ¥1,800 / ¥2,969.23 = 60.6% | 1,800/2,969.23 = 60.62% | 一致 |

**核对边界（未能独立核到原始出处、沿用 brief 基线的项）**：`61 维观测`、`4096 envs / 1–2 小时训练`、`XL330 $359–629`、`约 325 颗紧固件 / 打印件约 30 种 41 件`、`12 集 B 站（2026-12-13 更新）`、`官方整机 $399 预购与 2026 圣诞前发货`。这些未发现站内矛盾；其中 $399/发货排期与官方商店页本次因 429 未能复核，页面已标注“以官网为准”，风险可接受。建议 lead/内容负责人在交付说明里保留“价格/排期以官网为准”的提示（已有）。

**错别字/夸大/自相矛盾检查**：抽读 8 页正文与数据（guide 56 步、pitfalls 28 条、software 全页、routes quiz/对比、resources FAQ/版本矩阵、BOM 说明），未发现错别字、明显语病或夸大承诺；安全提示在 guide（阶段 00 步骤 05 红框 + 每步 WARN）、wiring（断电/极性/不替代实物）、software（独立红色 `#safety` 区块 + 键位表 danger 行）、pitfalls（整屏深色安全红线 + 急救电话 120/119/110）均醒目；免责声明/许可在每页 footer + resources 署名与许可 + 各页 source 区块均清楚；未把第三方资料说成官方——**唯一例外即 P1-1 的“官方 3D 接线图”**。

---

## 7. 链接检查

- 全站提取：**83 个唯一外链**、272 处站内 hash 链接（`verify-data/links.json`）。
- 站内：所有 `#/...` 路由与 `?focus=` 目标均有效；24 个锚点（`/routes`: quiz/compare/routes/other-options/honesty/route-feitech/route-xl330/route-s288；`/guide`: phase-p0..p8；`/pitfalls`: featured/all/safety；`/resources`: versions/links/credits/faq）全部存在。唯一非路由 hash 是“跳到正文”`#main-content`（设计如此，目标存在，e2e 已验）。
- **HTTP 探测**（`verify-data/linkcheck-run2.json`，UA 模拟浏览器、20s 超时、失败重试 2 次）：**68/83 返回 200/206**；未发现 404/410，未发现拼写错误 URL。

**核心链接逐一确认可达（200/206）**：

| 类别 | 结果 |
|---|---|
| 飞特复刻主仓库 / BOM 在线 / 首次使用指南 / 踩坑记录 / NOTICE / 模型说明 / 标定文件 / wiring3d app.js / 训练 / training-studio / Releases / Issues / 12.9 / 12.3 / 1104 发布页 / 1104 原卡准备说明（分支 raw）/ img.xz / sha256 / licenses / models / third-party / BOM xlsx / 安装书 PDF / CAD 仓库 / CAD v1.1 / v2.2 | 全部 200/206（主仓库根页 `github.com/...` 偶发超时，但 API 200、同仓库 blob/releases/raw 均 200，判定可达） |
| 3D 接线（fanhao375.github.io）/ 动作广场 / B 站合集 / 3 个 B 站视频（BV1Eih46HE8C、BV1Xppb6tECr、BV1ycpb6yEwB） | 全部 200/206 |
| 官方仓库 pollen-robotics/microduck、microduck_rl、RPI Robot HAT、LICENSE、官方产品页 pollen-robotics.com/microduck/ | 200 |
| Fanduck、S288 仓库 + BUILD/DESIGN/TRAIN/07-deployment/NOTICE、awesome-microduck、Microduck-kissqy、LathamZ color-studio、duck.fandcode.com、radxa 文档、etcher（→etcher.io）、creativecommons、doc.feetech.cn | 200/206 |

**未返回 200 的 15 个（均非“坏链”证据）**：
- 淘宝 ×5、天猫 ×3、京东 ×1：**反爬/风控**（`item.taobao.com` 部分 200、部分连接被拒；`detail.tmall.com`/`item.jd.com` 拒绝），按验收约定允许，BOM 页已注明“淘宝价格波动大，以原表为准”。
- `https://huggingface.co/spaces/pollen-robotics/microduck-simulator`：本机 `fetch failed`（HF 不可达/被网络策略拦截；站内与官方 README 均指向该 Space）——**待人工点开确认**。
- `https://store.pollen-robotics.com/products/microduck`：`429 local_rate_limited`（商店限流）——**待人工确认**（官方产品页 `pollen-robotics.com/microduck/` 200）。
- `https://www.raspberrypi.com/software/`：403 Cloudflare“Just a moment…”（机器人验证）——URL 正确，非 404。
- `https://github.com/fanhao375/microduck-replica` 根页：首轮超时，次轮 `fetch failed`；API 200 + 子树 200 → 判定为 GitHub 对本机限流/大页面超时，非坏链。
- `https://github.com/fanhao375/microduck-replica/blob/microduck-software-v2026.11.20/software/updater/stock1104/README.md`：blob 页超时，但**分支 raw 文件 200**（`# 原版 1104 开通 Studio 在线更新`）→ 分支存在、文件存在，非坏链。

> 说明：本机网络对 github.com 有明显 429/超时抖动，故“未见 200”不等于“404”；报告已按证据区分。**建议交付前由 lead 在有稳定网络的环境人工点一次 HF Space 与 store 链接**（两条是用户转化路径，值得复核）。

---

## 8. 可访问性基础

| 项 | 结果 | 证据 |
|---|---|---|
| 每页唯一 h1 | 8/8 页 ×3 视口均为 1；文案：首页“从零开始，手搓一只机器鸭。”、路线“先选路，再动手。”、指南“一步一步，把它装出来。”、BOM“采购清单”、接线“接线沙盘”、首跑“首跑与操控”、翻车“翻车了？先别拆。”、资料“资料与版本”（资源页标题以实测为准，见截图） | `verify-data/audit.json` |
| 标题层级 | h1→h2→h3 连贯，0 跳级；footer 由 h4 改 h3 后修复 | 同上 |
| 地标/跳过正文 | `header`/`main`/`footer`/`nav` 齐全；skip-link `#main-content` 目标存在；e2e“跳过导航：跳转正文不触发路由回首页，焦点落在 main”通过 | e2e 13/13 |
| 可访问名 | 按钮/复选框/开关/Tab 均有可访问名（复制按钮 12 个均有具体 `aria-label`，如“复制镜像 SHA-256”；打印件开关“整套打印件 ¥139 计入预算”+`aria-checked`+状态文本；BOM 分类按钮 `aria-pressed`；问答选项 `aria-pressed`；翻车分类 `aria-pressed`）；无未命名可交互控件 | `verify-data/interact-run2.json`、`interact-run1.json` |
| 状态播报 | 复制按钮 `role="status" aria-live="polite"`（成功/失败均播报）；BOM 预算 `role="status"` 汇总；quiz `role="status"`；BOM `progressbar` `aria-valuenow/valuetext`；打印进度 progressbar | 同上 |
| 图表替代文本 | 接线画布有完整文字版接线表（10 步/接口/线序/警告）作为等价替代；成本构成有文字说明与表格；ID 地图有文字列举；插画（DuckHero/DuckMini/art）在 `aria-hidden` 容器内；装饰 SVG 祖先均 `aria-hidden` | `verify-wiring-1440.png`、`verify-home-1440.png`、§5 |
| 键盘可达 | 接线 `←/→`、BOM 滑杆方向键、菜单 Escape、跳转链接、Tab 焦点顺序；`:focus-visible` 样式在 base.css 中定义（未逐一截图验证焦点环，建议交付前人工 Tab 过一遍） | `verify-data/interact-run2.json`、`interact-run1.json` |
| 对比度 | 正文墨黑/暖纸、按钮黄黑、警告橙/红、安全红区深色高对比，未见明显对比度问题；wiring 活动步骤对比度已由 lead 修复（本轮截图 `verify-wiring-1440.png`/`verify-wiring-step10-1440.png` 中当前步可辨） | 截图 + 目检 |
| 打印可读性 | 见 §5：正文 10.5pt、勾选框深底黄勾、表格/阶段卡不破版；P2-3 的页眉页脚/页码/跨页可再打磨 | `verify-guide-print-*.png`、`verify-guide-print-a4-*.png` |

**注意（不算缺陷，供参考）**：A4 打印以 794px 近似测试时，`.guide-head` 与阶段卡排版正常；真实打印机边距取决于浏览器默认页边距（未设 `@page`）。

---

## 9. P2 建议（真实但非阻断）

### P2-1 [事实/功能·可访问性] 移动端触控目标普遍低于 brief 的 ≥40px
- **状态（最终构建 15:55 复验）**：未变——`.guide-chip` 仍为 30px 高、`打印 / 存 PDF` 仍 36px（`verify-data/final-build-check.txt`）。
- **页面**：指南、翻车、路线、资料、接线、BOM（390px 实测）。
- **证据**（`verify-data/a11y.txt`，排除正文内联链接、1×1 视觉隐藏 input 与 sr-only 控件）：`.guide-chip` 9 个 = **30px 高**（142–188×30）；`#print` 按钮 36px；`.btn--sm` 多枚 36px（routes/resources）；`.pit-cat` 8 个 = **38px**；`.pit-card__tag` ≈21px 高；`.wiring-reset` 38×36；`.bom-reserve__preset`（¥0）36×42；`.route-card__link` 26px（文本链接）。
- **复现**：390 视口打开 `#/guide`，量 `.guide-chip` 高度；`#/pitfalls` 量 `.pit-cat`。
- **建议**：移动端给 `.guide-chip`/`.pit-cat`/`.pit-card__tag`/`.btn--sm`/`.wiring-reset` 设 `min-height: 40px`（或 `padding-block` 加大）；`.bom-reserve__preset` 最小宽 40px；内联正文链接豁免。优先级最高的是 guide 阶段 chip（移动端主要导航）。

### P2-2 [事实/功能·打印] BOM 打印只打印当前 Tab
- **状态（最终构建 15:55 复验）**：未变——打印媒体下 `#bom-panel-prints` 与 `#bom-panel-hidden` 仍为 `display:none`（`verify-data/final-build-check.txt`；外购件面板 h=7989 @390）。
- **页面**：`#/bom`（外购件/打印件/隐藏成本三个 Tab）。
- **证据**：`emulateMedia({media:'print'})` 下实测 `#bom-panel-purchased` display:block（h=2346），`#bom-panel-prints` 与 `#bom-panel-hidden` 均 `hidden=true` → `display:none`。即用户在外购件 Tab 直接 Ctrl+P，只会打印外购件、预算与说明，**没有 33 项打印件清单和隐藏成本清单**；需先切到对应 Tab 再打印。BOM 页也没有“打印”按钮或提示（`bom.css` 有打印样式但未暴露全部面板）。
- **复现**：`#/bom` 默认 Tab → 打印预览；再切“打印件”Tab 打印预览对比。
- **建议**：在 `@media print` 中覆盖 `.bom-panel[hidden]{display:block!important}` 并给面板加打印标题（“外购件”“打印件”“隐藏成本”），或在 BOM 页加“打印完整清单”按钮（临时展开全部面板后 `window.print()`）；若产品上决定“只打当前 Tab”，至少在工具栏/页首注明。

### P2-3 [事实/功能·打印] 指南打印缺页眉页脚信息
- **状态更新（15:55 构建）**：`@page { size: A4; margin: 14mm 12mm }`、`print-color-adjust: exact`、`.phase-card__head { break-inside: avoid }` 已加；794px 打印媒体复验通过（`verify-data/final-print-check.txt`：56/56 步、2 项勾选保留、隐藏项正确、`scrollW=794=clientW`），截图 `verify-guide-print-a4-1/2.png`、`verify-guide-print-checked.png` 已按最终构建重拍。**仍建议**：打印页脚无页码/资料版日期/原始资料 URL（当前 header/footer 全隐藏），读者无法从纸面判断版本与出处；可加 `@page` 页脚或打印专用 `.print-meta`。
- **页面**：`#/guide` 打印/存 PDF。
- **证据**：打印媒体下 header/footer 全隐藏，文档无“资料版 2026-12-15”、无页码、无来源 URL；`@page` 未定义，页边距取决于浏览器；`.phase-card` 为 `break-inside:auto`（允许跨页，内容不会丢，但可能出现半张卡换页）；`step__links`/`chip-link` 被故意隐藏（打印版没有原始资料链接）。
- **复现**：`emulateMedia print` 截图 `verify-guide-print-a4-*.png`；代码 `guide.css:1078`。
- **建议**：加 `@page { margin: 14mm 12mm; }`；在打印头部/尾部输出资料版日期与“非官方·以原始资料为准”；`phase-card` 可考虑 `break-inside: avoid`（若页数可接受）或至少 `break-after: avoid` 于卡片头；如希望打印件可追溯，给每阶段末尾附一行原始仓库短链（可 `.step__links { display:block }` 仅打印 URL 文本）。

### P2-4 [事实/功能·响应式] 移动端横向跳转条右侧截断、无滚动提示
- **页面**：`#/routes`、`#/pitfalls`、`#/resources` 的 `.cp-jump`；`#/wiring` 的 `.wiring-steps`（1455px 轨道）。
- **证据**：`verify-routes-quiz-390.png` 顶部跳转条最后一项只露出“诚”，被视口右缘裁掉；`verify-pitfalls-390.png`/`verify-resources-390.png` 类似；无渐隐/箭头/滚动条提示。最终构建（390）实测：`.cp-jump__inner` 为 `overflow-x:auto`、隐藏滚动条（**可横向滑动**，不是不可达）；但静止时「诚实说明」矩形 x=349–421（视口 390），右侧 31px 被裁，且无渐隐/箭头暗示可滑（`verify-data/final-build-check.txt`、`verify-routes-jump-390.png`）。
- **复现**：390 视口打开 `#/routes`，看 sticky 跳转条。
- **建议**：给横向滚动条加右缘渐隐（`mask-image`/伪元素遮罩）或“→ 滑动查看更多”提示；或移动端改为两行 wrap；并加 `scroll-snap`。wiring 步骤条同理可加边缘渐隐。

### P2-5 [外部检查限制] 两条核心外链本机无法验证
- **项**：`huggingface.co/spaces/pollen-robotics/microduck-simulator`（fetch failed）、`store.pollen-robotics.com/products/microduck`（429）；`raspberrypi.com/software/` 403 反爬。均非 404 证据。
- **建议**：交付前在稳定网络人工点开 HF Space 与官方商店，确认可用；若商店链接需要地区/登录，可在资源页把 `pollen-robotics.com/microduck/` 作为主入口、商店作为次入口（当前两者都已列出，产品页 200 可达）。

### P2-6 [事实/功能·数据展示] 首页成本构成说明里的“其他 22 项”与 23 项外购的口径
- **页面**：首页 `THE MONEY & THE TRUTH` 成本条下说明、`#/bom` 构成卡。
- **证据**：首页截图（`verify-home-1440.png`）进度条下方文案：“其中 15 颗舵机 ¥1,800.00 为最大头，其余 22 项外购件合计 ¥1,030.23”。23 项外购 − 1 项舵机 = 22 项，1,030.23 = 2,969.23 − 1,800 − 139（打印件）→ 口径正确，**不是错误**；但同一段里“其余 22 项外购件”与“整套打印件 139”并列时容易让读者误以为 22 项含打印件。属文案可优化点：建议改为“其余 22 项外购件合计 ¥1,030.23（不含整套打印件 ¥139）”。
- **复现**：`#/` 成本区；`#/bom` 构成卡。**（此条为轻微文案歧义，可改可不改）**

---

## 10. 视觉质量评价与审美建议（主观，不作通过门槛）

**总体**：设计系统统一（暖纸底、墨黑粗描边、鸭子黄点睛、橙/青辅助、硬阴影、编号/等宽标签），8 页气质一致；信息密度高但不乱；动效克制；桌面/平板/手机三档均有明确排版而不是简单缩放。真实截图目检（`verify-*.png`）结论：**达到可交付的观感水准**。

具体观察与建议（按影响排序）：
1. **指南页长文阅读宽度（1440）**：阶段卡内正文单行偏长（约 85–100 字符），长时间阅读易串行；建议 `.step__content` 或 `.step__text` 在 ≥1200px 时 `max-width: 68–72ch`，右侧留白可放“小提示/注意”边注。粘性阶段 rail 很好用，保留。
2. **接线图信息密度**：1440 下画布约 800px 宽，节点标签最小约 9–10px，需要凑近看；移动端靠横向滚动可接受。建议给画布加“放大/全屏查看”按钮（或双击放大），并在图上给“当前步骤”节点更明显的强调；文字表已可读，可作兜底。
3. **首跑页长度（390 下 19,940px）**：内容很扎实，但移动端很长；粘性 TOC 条帮助大。可考虑把“07 故障速查”“08 更新与许可”做成可折叠 `<details>`（默认折叠），或增加“回到顶部”浮动按钮。
4. **移动端整体**：首页 hero 双 CTA 在 390 下换行正常；BOM 卡片化清楚；翻车卡在 390 可读；guide 390 阶段卡略长但结构清楚。可在移动端 sticky 导航上给当前阶段一个更明显的“进度 x/y”反馈（现有 guide 移动阶段条已有）。
5. **翻车页筛选栏**：1440 下搜索框较窄、右侧分类 chips 与“全部 28”排成一行偏紧；可把搜索框放宽至 320–360px 或把分类 chips 单独一行。属可选项。
6. **首页 ticker / 章节间距**：整体节奏好；“THE BUILD”区进度卡与 9 张阶段卡的留白均衡。路线卡 02 的 `$600–1,000+` 金额字号与 01 的 `¥2,969` 略不齐（因字符串长度），可接受。
7. **BOM 表格**：价格/数量右对齐、Tab 与筛选清晰、“已备齐”复选框与备注高亮可读；1440 下表宽接近容器上限，略显密但可读。打印时建议隐藏“采购入口”列或缩短链接文本（当前打印样式未特别处理该列，可能占宽）。
8. **打印观感**：A4 打印版式干净（`verify-guide-print-a4-1/2.png`），墨色/黄勾/绿提示块均有 print-color-adjust；页数偏多（9 阶段约 20+ 页 A4，H=17,837 @794px），如需省纸可提供“只打印阶段标题+步骤标题”的紧凑模式（非必须）。

---

## 11. 证据文件索引

**截图**（`qa/`）：
- 整页（1440/768/390）：`verify-{home,routes,guide,bom,wiring,software,pitfalls,resources}-{1440,768,390}.png`
- 分段/专项：`verify-routes-top-390.png`、`verify-routes-quiz-390.png`、`verify-routes-jump-390.png`、`verify-bom-list-390.png`、`verify-software-gamepad-390.png`、`verify-resources-versions-390.png`、`verify-wiring-step7-390.png`、`verify-wiring-step10-1440.png`、`verify-bom-prints-off-1440.png`、`verify-bom-hidden-1440.png`、`verify-software-copyfail-1440.png`、`verify-pitfalls-focus-safety-1440.png`、`verify-resources-focus-faq-1440.png`、`verify-quiz-feitech-1440.png`、`verify-guide-print-a4-1.png`、`verify-guide-print-a4-2.png`、`verify-guide-print-checked.png`
- 截图时点：`verify-{8路由}-*.png` 整页与 `verify-guide-print-*.png` 为最终构建（15:56–15:58）重拍；`verify-wiring-step10-1440.png`、`verify-wiring-step7-390.png`、`verify-routes-quiz-390.png`、`verify-bom-list-390.png`、`verify-software-copyfail-1440.png`、`verify-*-focus-*-1440.png`、`verify-quiz-feitech-1440.png` 等分段截图为 15:39–15:52（修复前 15:40 构建）拍摄，用于记录 P1-1 旧文案与 P2 现象。
- 注：>16384px 整页截图（`verify-guide-1440/390.png`、`verify-software-390.png`、`verify-pitfalls-390.png`）存在 Chrome 拼接重复伪影，仅作尺寸留档，勿用于判断重复内容。

**数据**（`qa/verify-data/`）：
- `audit.json`：最终构建 8 路由 ×3 视口结构/溢出/标题/可访问名/粘性/小目标全量结果（`audit-final.txt` 为其控制台摘要；`audit.json` 已由 15:56 最终构建重跑覆盖）
- `interact-run1.json`、`interact-run2.json`：交互与打印验证原始结果（含 `PRINT2`、`BOM_PRINT`、`FOCUS_*`、`COPY_OK` 等）
- `links.json`：83 外链 + 272 站内链接 + 24 锚点
- `linkcheck-run1.json`、`linkcheck-run2.json`：外链 HTTP 探测两轮（含状态码/最终 URL/错误）
- `e2e-initial.txt`（15:36 首轮 12/12）、`e2e-post-rebuild.txt`（15:40 构建 13/13）、`e2e-final.txt`（15:55 最终构建 13/13）
- `orig-out.txt`、`rel-out.txt`：原始 BOM/CAD README 与 GitHub Releases/官方 README 抓取摘要
- `sticky.txt`、`a11y.txt`、`a11y-raw.txt`、`svg-aria.txt`、`dom.txt`：粘性条、触控目标、装饰 SVG 祖先 `aria-hidden` 复核（8 页 0 例外）、指南 DOM 计数
- `final-build-check.txt`：最终构建 P1-1 复验（旧文案 0/新文案 10/免责声明）、触控目标实测、BOM 打印面板、首页 CTA/header、移动端跳转条几何
- `final-print-check.txt`：最终构建 794px 打印媒体复验（@page、56/56 步、勾选保留、隐藏项、无溢出）

**验收范围声明**：本轮未修改任何源码/构建产物；未执行 `npm install`；`dist/` 变更由 lead/各页作者完成。主验收基于 2026-12-15 15:40:11 构建，最终复验基于 15:55:00 构建（含 P1-1 修复与打印 `@page` 调整）。若之后 `src/` 再改，本报告结论需重跑 `npm run build && npm run test:e2e` 及本报告脚本复验。

---

## 12. 给 lead 的收尾清单

1. ~~**P1-1**：全局替换「官方 3D 接线图」~~ —— **已完成**（15:54–15:55，残留 0，重建后 e2e 13/13；verifier 复验通过，见顶部“修复确认”）。
2. 可选（P2，不阻塞交付）：移动端 `.guide-chip` 等触控目标 ≥40px（最终构建仍为 30px）；BOM 打印展开全部面板或注明“只打印当前 Tab”；指南打印补页脚页码/资料版日期/来源 URL（`@page` 与卡片头防跨页已加）；横向跳转条加渐隐/滑动提示；人工点开 HF Space 与 store 两条外链确认可达。
3. 其余项（粘贴到交付说明即可）：本报告 §1 的截图工具限制提示；§5 未独立核对的 brief 基线项；P2-6 文案歧义。
4. 验收结论：**最终构建可以交付**；P0=0，P1 已闭环，剩余均为 P2 可选打磨。
