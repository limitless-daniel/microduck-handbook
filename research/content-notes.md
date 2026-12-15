# 内容核对与 QA 记录 · 路线 / 翻车急救 / 资料库

> 负责人：curator（task-1） · 资料版 **2026-12-15** · 对应页面：`/routes`、`/pitfalls`、`/resources`
> 本文件是内容与页面的内部核对记录，不是面向用户的页面。

## 1. 交付文件

| 类型 | 文件 |
|---|---|
| 页面 | `src/pages/RoutesPage.jsx`、`src/pages/PitfallsPage.jsx`、`src/pages/ResourcesPage.jsx` |
| 数据 | `src/data/alternatives.js`、`src/data/pitfalls.js`、`src/data/resources.js` |
| 样式 | `src/styles/content-pages.css`（三类页面共用，类名按 `routes-/rt-`、`pit-`、`res-`、`cp-` 前缀隔离） |
| 核对记录 | `research/content-notes.md`（本文件） |
| QA 证据 | `qa/curator-*.png`、`qa/curator-qa.mjs`（Playwright 巡检脚本，可重复运行；`node qa/curator-qa.mjs overflow|quiz|pitfalls|resources|links|anchors`） |

未改动其他文件。`dist/` 仅通过 `npm run build` 生成；未运行 `npm install`。

## 2. 口径更正（以 lead 最终口径为准）

1. **最新正式软件 = 2026.12.9**（2026-12-11 发布），不是 2026.12.3。
   - 来源：GitHub Releases API `fanhao375/microduck-replica`，tag `microduck-software-v2026.12.9`，`published_at = 2026-12-11T02:29:57Z`，标题「2026.12.9 正式软件 · 手柄按键设置（每个键都能改）、13 个官方情绪 · 配套驱动 control.69」。
   - 1104 镜像发布页现标题为「1104 正式镜像 · Radxa ZERO 3W · 预装软件 2026.12.9」（`published_at = 2026-11-04T10:57:46Z`，页面随软件更新）；全站凡写“最新正式软件 / 最新镜像预装”处统一为 2026.12.9。
   - 2026.12.3 保留为“12 月初版本”（新增追激光，`published_at = 2026-12-01T15:15:19Z`）；2026.12.8 为 12-08 发布（倒立 / 跳跃、自主 / 跟随 / 合唱），2026.12.9 在其上新增按键设置与 13 个官方情绪。
2. **预算四项合计 = 2969.23**（原 `alternatives.js` 占位数据四项相加为 3029.23，已修正）：
   - 15 颗舵机 1800（60.6%）
   - 主控与存储 369（Radxa 309 + TF 卡 60）
   - 电控 / 传感 / 电源 505.65（HAT 140、IMU 板 80、HUB 48、结构金属件 45、URT2 45、NP-F550 47、调试线 2、摄像头 46.8、ToF 49.5、扬声器 2.35）
   - 机械 / 打印 / 手柄 294.58（轴承 50.42、螺丝 17.16、防滑垫 16、打印件 139、手柄 72）
   - 复核：1800 + 369 + 505.65 + 294.58 = **2969.23** ✓；与上游 BOM README「原表合计：2969.23 元」一致（33 项打印件 + 23 项外购件，含整套打印件 139 与手柄 72）。
   - `alternatives.js` 另导出 `BUDGET_TOTAL`、`budgetBreakdownNotes` 供首页 / 路线页复用；首页依赖的 `routes`、`budgetBreakdown` 导出名与既有字段均未改动。
3. **阶段口径 = 九个阶段（00–08）**。三个页面统一写“九个阶段 / 00–08”，全文件搜索无“八阶段 / 8 个阶段”。

## 3. 事实来源

### 3.1 事实底稿
- `research/brief.md`（2026-12-15 核对）。三页所有核心数字、路线结论、接线/首跑/安全要点均以 brief 为第一底稿。
- 原始仓库在当前日期（2026-12-15）的 README / NOTICE / BOM / CAD README / 首次使用指南 / 踩坑记录 / Releases API，用于细化与交叉核对。

### 3.2 相对 brief 的补充事实（均已写入并注明来源，可在页面“原始资料 / 来源”看到）

| 事实 | 来源 |
|---|---|
| 12-15 3MF 预设 Bambu Lab P2S / 0.4 mm / 0.2 mm；常规 5 盘耗材为 PETG 灰、PLA 橙 / 黄 / 白、TPU 95A 黄脚底；第 4 盘右壳预留 HUB 开关口；铝件方案另有第 6 盘膝支撑（盘名 PLA、模型指向 PETG） | `microduck-replica-cad` README「打印 / 五盘摆盘与耗材 / HUB 电源开关安装」 |
| 第 3 盘软嘴顶部 / 软下巴工程默认 PLA，BOM 备注建议 TPU；合体轮胎 ×4 用 TPU，轮滑件为 11-19 版选装（含 6×12×3 轴承 ×4） | CAD README + BOM README + 复刻主仓 README |
| 飞特版 SolidWorks 为 v2.2（2026-10-20，77 件 + 13 STEP）；XL330 为 v1.1（2026-09-15，57 件，无整套 3MF）；两版舵盘配合件不能混用 | CAD README「两个版本，选一个下 / 飞特 v2.2 / XL330 v1.1」 |
| 装配视频已更新至 12 集（2026-12-13）；24 页安装指导书为 2026-12-14 | 复刻主仓 README「装配视频教程」、CAD README（CAD README 顶部“共 8 集、已更新 6 集”为旧文案，以主仓/合集当前 12 集为准） |
| 动作广场收录 10 个动作，含出厂动作、走路、深蹲、抖一抖、倒立、跳跃 | 复刻主仓 README「动作库 · 动作广场」 |
| 飞特 HD-1910 脚序 1=Signal / 2=Vcc / 3=GND；XL330 1=GND / 2=Vcc / 3=Signal；URT2 无 2.0 mm 口，需转接/剪线；URT2 先插 USB 再给舵机上电 | 上游《踩坑记录》「买东西 / 工具」 |
| 新舵机出厂 ID 全为 1，需一次只接一颗；可用主板 Studio `/dev/ttyS2` 编号 | 上游《烧录和第一次使用》「舵机还没编号」+《踩坑记录》 |
| ToF 固件只认 VL53L5CX（0x02）/ VL53L8CX（0x0C）；L7CX 为另一颗芯片；常见 L8CX 板 33.4 mm / 孔距 28 mm 装不进脸壳（孔距 20 mm） | 上游《踩坑记录》「买东西」 |
| 摄像头排线 22 pin → 15 pin、同面触点；两端触点都要核对；`/dev/video0` 存在≠传感器已识别 | 上游《踩坑记录》「主板 / HAT / 摄像头」 |
| D1 版 HAT 板载 LSM6DSV16X（0x6A）；外接 LSM6DSV16X 在 D1 上要设 0x6B；J5 只供 3.3 V | 上游《烧录和第一次使用》+《踩坑记录》 |
| 雷神 G50 Pro 在复刻镜像上拨 X 档（Xbox）；S 档配对成功但收不到按键；手柄只记最后一次配对的卡；Xbox 手柄 2026-12-08 有反复断线记录 | 上游《烧录和第一次使用》+《踩坑记录》+ `docs/Xbox手柄蓝牙反复断线-20261208.md` |
| 首次开机约 3 分钟；旧镜像无已保存 WiFi 时曾等 45 秒开热点；热点密码 `microduck` 公开、Studio 默认无登录密码 | 上游《烧录和第一次使用》+《踩坑记录》 |
| 低电量只警告不自动关机；摔倒不自动卸力；Select 短按急停 / 按住 2 秒坐下+卸力+关机 | 上游《烧录和第一次使用》 |
| S288：15 颗 S288、14 个参与 RL + 1 个附加；Pi Zero 2 W + 宇树 USB 电机通信板 + LSM6DSV16X；3S + 12V→5V；默认 6 Mbps、ID 0–14；官方建议 4 Mbps、3 并 5 串；六项训练使用 M6；预训练 `model_4999` 对应原 Hybrid+M4 行走基线；仓库 2026-12-15 仍有提交 | `Qiaozhi012/microduck-s288` README（GitHub API 核对 `pushed_at 2026-12-15T03:45:28Z`） |
| Fanduck：`maker-20260916` 资料包含 4 个 ZIP；DCHUB v1.1 四口分线板（2026-10-30）；资料包/机械模型 CC BY-NC-SA | `7757/fanduck` README |
| 许可拆分：飞特复刻代码（scripts / Studio / 镜像脚本 / 训练代码等）Apache-2.0；`docs/*.md`、原创素材 CC BY-NC-SA 4.0；镜像 / 模型个人非商业；官方 `microduck` Apache-2.0、`microduck_rl` 代码 Apache-2.0 + 3D 模型 CC BY-NC-SA；HAT Apache-2.0 | 复刻主仓 `NOTICE.md`、官方仓库 LICENSE、CAD README「声明与许可」 |
| 官方预购：2026-08-27 开启，$399（税前运费），首批预计 2026 圣诞前发货；官方未发布整机 BOM / 可编辑 CAD / imu_to_dxl 工程 | brief + 官方产品页 / 仓库；以官网为准 |

### 3.3 刻意没有写 / 不承诺的内容
- **S288 不写确定总价**（BOM 多处 TODO）；页面与 FAQ 明确“不要按确定总价做预算”。
- **不承诺“自己训一定成”**：飞特训练目录目前是接入基线，尚无本机实测通过的走路策略；训练平台长训练与自训真机验证待完成。
- **不承诺个体复现**：飞特版有实机验证，但每只装配 / 标定 / 地面不同；页面写“有人跑通≠你一定能跑通”。
- **不编造价格有效期限、库存、发货日期**：BOM 标 2026-11-02 采购记录；官方以官网为准；XL330 为估算区间；`3–5 个周末` 在数据中明确标为估算（`timeNote`）。
- **不冒充官方**：三页头部/诚实说明/署名许可多处说明独立整理、非官方、无隶属关系、未获背书。
- **不把“匹配度”做成伪精确百分比**：选路线测试只给首推 + 备选 + 理由，不显示评分。

## 4. 链接核对（2026-12-15）

方法：从 6 个内容文件提取所有 `https?://` 外链，去重后用 PowerShell `Invoke-WebRequest` HEAD（405/429 时改用 GET，浏览器 UA）逐个请求。

- 页面实际外链去重后 **47 个**，**全部返回 200**（1 个 HTTP 站点 `http://doc.feetech.cn/`，其余 HTTPS）。
- 特殊项：
  - `https://etcher.balena.io/`：HEAD 405，GET 200。
  - `https://store.pollen-robotics.com/products/microduck`：HEAD 429（限流），GET 200；页面已备注“部分网络环境可能限流”。
  - `http://doc.feetech.cn/`：HTTPS 握手失败，HTTP 200；按可用地址链接并标注“HTTP 站点”。
  - GitHub `raw` 大文件（安装指导书 PDF、BOM Excel、3MF）均 200。
- 站内链接：**不使用裸 `#id`**。因为 `App.jsx` 的 hash 路由会把 `#foo` 当成路径 `/foo`（未知路径 → 回首页），所有页内跳转统一用 `#/routes?focus=compare`、`#/pitfalls?focus=safety`、`#/resources?focus=faq` 等，由 App 的 `focus` 逻辑滚动；`scroll-margin-top` 已避开吸顶导航与页内跳转条。
- 外链统一 `target="_blank" rel="noreferrer noopener"`，并附加屏幕阅读器提示“（在新窗口打开）”；`node qa/curator-qa.mjs links` 检查三页 `main` 内无遗漏、无裸 hash。
- 淘宝 / 拼团链接来自上游 BOM；本手册页面只链接 BOM 原表 / 原始仓库，不复制会过期的淘宝商品链接。

## 5. 页面与数据说明

### 5.1 `/routes`（01）
- 内容：页头 + “三句话结论”；**30 秒选路线**（3 题：目标 / 预算 / 动手意愿；5 种结果：飞特、XL330、S288、官方成品、浏览器仿真；自动计分 + 同分优先级 `tieBreak`；首推理由 3 条 + “先泼一盆冷水” + 下一步按钮 + 备选切换 + 改答案 / 重新测）；完整 12 行对比表；预算构成条（合计 2969.23）；三条路线详情卡（推荐 / 硬件 / 指标 / 值得做 / 先想清楚 / 适合 / 不适合 / 关键事实 / 实机验证 / 注意 / 原始资料 / 下一步）；“不想手搓”三选项（官方成品、浏览器仿真、Fanduck 资料包）；“把丑话说在前面”六条；下一步三件事。
- 评分路径自测：`亲手装一只 + ¥3k + 能拧螺丝` → 飞特；`先免费看看 + 0 元 + 别碰电烙铁` → 仿真；`复刻官方原版 + ¥5k + 电路代码都碰` → XL330；`亲手装一只 + 还没算过 + 不想画 PCB` → S288；`直接拥有一只 + ¥3k + 别碰电烙铁` → 官方成品。
- 交互：选项为真实 `<button aria-pressed>`；选后自动下一题并把焦点移到下一题标题 / 结果标题；`role="status" aria-live="polite"` 播报题号与结果；“上一题 / 改答案 / 重新测”可键盘操作；结果卡标题 `tabIndex={-1}` 可被聚焦。
- 视觉：黄色点阵选路带 + 墨色侧栏；对比表首列 sticky、推荐列浅黄高亮；详情卡顶部按路线配色（黄 / 青 / 橙）；诚实说明为墨黑底。

### 5.2 `/pitfalls`（06）
- 数据：**28 条**（采购 5 / 打印 4 / 装配 3 / 接线 5 / 软件 4 / 首跑 4 / 安全 3），字段含 `id / category / severity / featured / title / symptom / cause / fix / tags / source`；`featured` 9 条；`safetyRules` 7 条（4 红 + 3 注意）。
- 每条均有上游来源链接（《踩坑记录》/《烧录和第一次使用》/ CAD README / BOM / README / Xbox 手柄文档）；措辞为转述 + 新手化，不改变事实。
- 交互：搜索（标题 / 现象 / 原因 / 怎么办 / 标签 / 分类 / 严重度；空格分词 AND；关键词 `<mark>` 高亮）；7 个分类 chip + 全部；`/` 聚焦搜索、`Esc` 清空；结果计数 `aria-live`；空状态含建议词（电池 / ToF / 急停 / 镜像 / 手柄）、“清除筛选看全部 28 条”、“看安全红线”；标签为 `<button>` 可点击搜索；高频卡点击后清空筛选、滚动并聚焦到完整卡片（`tabIndex={-1}`，聚焦高亮）。
- 分类 chip 用 `aria-pressed`；结果数量用 `role="status"`；空状态有明确文案与恢复路径。
- 安全红线：`id="safety"`、`scroll-margin-top` 已适配 footer `#/pitfalls?focus=safety`；含 4 条红线 + 3 条注意 + “出现这些情况立刻停机”清单。
- 移动端：28 条全展开较长（约 19,972 px，超过 Chromium 约 16,384 px 的整页截图纹理上限），已改用分段截图；默认全量列表主要用于浏览，搜索 / 分类是主要导航；所有宽度无横向溢出。

### 5.3 `/resources`（07）
- 版本矩阵：`versionMatrix` 15 行、5 组（飞特打印与装配 / 飞特软件与镜像 / 其他路线 / 官方上游 / 本手册）；字段含 `item / version / date / status / statusLabel / scope / link`；状态用文字 + 颜色（最新 / 源文件 / 价格底稿 / 指南 / 持续更新 / 参考 / 进行中 / 上游 / 本页）。
- 版本快照时间线 7 项（11-02 BOM → 11-04 镜像 → 12-11 软件 2026.12.9 → 12-13 视频 → 12-14 指导书 → 12-15 3MF → 12-15 本手册）。
- “怎么读这张表”解释三个不同步：3MF 12-15 vs SolidWorks 10-20；镜像 11-04 vs 预装软件 2026.12.9；BOM 11-02 非今日淘宝价。
- 资源分组 5 组 33 个入口：飞特硬件与装配（7）、飞特软件与训练（9）、官方上游（6）、其他路线与社区（7）、工具与环境（4）；每条带“解决什么”的说明与类型标签。
- FAQ：14 问、4 组；手风琴（`aria-expanded` / `aria-controls` / `role="region"`，`hidden` 折叠，单开）；按钮支持 Enter / Space；`#/resources?focus=faq` 会自动打开第一问；FAQ 中“最新正式软件 2026.12.9”“1104 镜像预装 2026.12.9”“2026.12.3 为 12 月初版本”与 lead 口径一致。
- 署名与许可：8 组署名（含鸭友贡献者、社区项目）、10 条许可台账（代码 / 文档 / 模型 / 镜像 / 手册分开写）、商标声明、引用与转载说明。**明确区分代码 Apache-2.0 与模型 / 图纸 CC BY-NC-SA、镜像个人非商业**，避免“代码开源 = 模型随便用”的误读。
- 移动端：版本表与快照条可横向滑动，并显示“左右滑动”提示；`scrollWidth` 与视口一致。

## 6. QA 记录（2026-12-15）

### 6.1 构建
- `npm run build` 通过，最近一次产物：`dist/index.html` 约 1124 KB（JS 868 KB、CSS 280 KB，minified）。
- 期间遇到一次构建产物语法错误（`Unexpected identifier 'mark'`）：原因是 `scripts/build.mjs` 当时用字符串替换内联 JS，命中 `$&` 等替换模式；lead 已改为函数 replacer 修复。与内容无关，记录备查。
- 曾出现 `route-card` 类名与 `home.css`（首页路线卡片）冲突，导致 `/routes` 首张路线卡被首页样式染黄；已把详情卡统一改名为 `rd-card*`，并复查 `content-pages.css` 与其余样式表无类名冲突（仅共享 `.btn`、`.container`、状态类等预期通用名）。

### 6.2 响应式 / 溢出（`node qa/curator-qa.mjs overflow`）
- 1440 / 1024 / 768 / 390 四档，`/routes`、`/pitfalls`、`/resources` 三页：`documentElement.scrollWidth === clientWidth`，`body.scrollWidth === clientWidth`，**全部无横向溢出**。
- `/resources` 的修复：版本表与快照条都已在滚动容器内，但 Chromium 在 390 / 768 下仍把表内宽度计入页面 `scrollWidth`（`overflow-x:auto` 外层单独无效）；给 `.cp-table-scroll` 与 `.res-snapshot__track` 增加 `position: relative; z-index: 0; max-width: 100%` 后恢复；另补充移动端滑动提示与说明文案。复核 390：scrollWidth 390（修复前 718）；768：768（修复前 788）。
- 长表格策略：`/routes` 对比表（首列 sticky、外框横向滚动）、`/resources` 版本表（每组独立横向滚动）均包在 `role="region" tabIndex={0}` 的滚动容器中；390 下不撑破页面。
- 截图：`qa/curator-routes-desktop.png` / `-mobile.png` / `-mobile-card.png`；`qa/curator-pitfalls-desktop.png` / `-mobile-top.png` / `-mobile-cards.png` / `-mobile-bottom.png` / `-mobile-toolbar.png` / `-mobile-safety.png`；`qa/curator-resources-desktop.png` / `-mobile.png` / `-tablet.png` / `-mobile-versions.png` / `-mobile-faq.png` / `-mobile-credits.png`；交互态：`curator-quiz-result-desktop.png` / `-mobile.png`、`curator-pitfalls-search.png`、`curator-pitfalls-empty.png` / `-empty-mobile.png`、`curator-pitfalls-safety.png`、`curator-resources-faq-open.png`。整页截图均已用 `read_image` 查看。

### 6.3 交互与键盘（`node qa/curator-qa.mjs quiz|pitfalls|resources|anchors`）
- 选路线：5 种结果路径全部命中正确路线；备选切换 / 回到首选；重新测；键盘 Enter 选答后推进到下一题，焦点落在题目标题（`routes-quiz__question`）；`aria-live` 状态同步。
- 翻车急救：初始 28 条；搜“电池”→6 条（高亮 12 处）；“电池 + 打印”→0 条并出现空状态（含建议词）；点建议“ToF”→3 条且分类回到全部；清除筛选→28 条；点卡片标签“急停”→2 条且输入框同步为“急停”；`/` 聚焦搜索、`Esc` 清空；分类“安全”→3 条；高频卡点击后滚动并聚焦 `pf-npf550-battery`（`scrollY≈2029`）。
- 资料库：14 问 / 4 组；点击展开、互斥单开；键盘 Enter 展开、Space 收起；`#/resources?focus=faq` 自动打开第一问并滚动到 `#faq`（top≈136）；页内跳转 `#/resources?focus=versions` 正常（top≈136，仍在资料库）。
- 锚点：`/routes` 的“对比表”“三条路线”“30 秒选路线”“不手搓的选项”“诚实说明”，对比表列名 → 路线详情，测试结果 CTA → 对比表均停留在 `/routes` 并正确滚动（top≈136）。
- 三页 console error 均为 0；`pageerror` 为 0。
- 外链：47 个 URL 全 200；`target=_blank` 全部带 `noreferrer noopener`；`main` 内无裸 `#id`。

### 6.4 无障碍要点
- 所有可点交互均为真实 `<button>` / `<a>`；选路线选项 `aria-pressed`，分类 chip `aria-pressed`，FAQ `aria-expanded` + `aria-controls` + `role="region"`；搜索有 `<label>`、`aria-describedby`，结果数 / 题号 / 结果用 `role="status" aria-live="polite"`；滚动表格容器 `role="region"` + `aria-label` + `tabIndex=0`，表格有 `<caption class="cp-sr">`、`<th scope="col|row">`；结果 / 问题标题 `tabIndex={-1}` 供程序化聚焦；CSP 不需要，无外部字体 / CDN / 远程图片（图标全为内联 SVG，emoji 仅 1 处空状态装饰）。
- 焦点可见：沿用 base 的 `:focus-visible`，并为深色 / 内嵌按钮做局部 outline 调整；`prefers-reduced-motion` 由 base 全局降级，JS 滚动也判断 `matchMedia`。

## 7. 遗留问题 / 需要 lead 知悉

1. **（P2，App.jsx，非 curator 文件）跳过导航链接会把页面带回首页**：`App.jsx` 的 `<a className="skip-link" href="#main-content">` 在 hash 路由下触发 `hashchange`，`readRoute()` 把 `main-content` 当作路径 → 未知路径 → 回首页。实测：在 `/routes` 按 Tab 聚焦 `.skip-link` 回车后，hash 变为 `#main-content`、标题变回首页、`.routes-page` 消失。建议改成 `<button>` + `document.getElementById('main-content')?.focus()` / `scrollIntoView`，或让 `readRoute()` 忽略不以 `/` 开头的 hash。**未改 App.jsx**（不在我的文件范围内），请 lead 决定是否修。
2. `/pitfalls` 移动端全量展开约 19,972 px，超过 Chromium 整页截图上限（16,384 px），整页图可能不可靠；已用分段截图（top / cards / bottom / safety）。页面本身正常；如想缩短，可后续把移动端卡片改成默认折叠，但本次按“搜索 / 分类优先”取舍，未改交互。
3. 外部站点时效：淘宝 / 拼团 / 群二维码会过期；官方商店与发货排期会变；本手册页面只链接原始仓库与官方页，并在 FAQ / 诚实说明中注明“以原始资料为准”。`store.pollen-robotics.com` 对本机 HEAD 限流（429），GET 200；`etcher.balena.io` HEAD 405、GET 200；`doc.feetech.cn` 仅 HTTP 可达——均已记录并选择可用形式。
4. `3–5 个周末` 是经验估算（页面已标“估算 · 首次建议按更慢准备”），不是实测统计；如 lead 希望全站统一口径，可再调。
5. 测试为决策辅助而非评测排名；同分排序见 `quiz.tieBreak`；页面已声明“测试只是帮你缩小范围，不是评测排名”。
6. `qa/curator-qa.mjs` 是我留下的可重复巡检脚本（非页面产物）；如不希望留在 `qa/` 可直接删除，不影响页面。

## 8. 版本 / 价格 / 链接变更时的维护点

- 改版本：`src/data/resources.js` 顶部 `RESOURCE_META` 与 `versionSnapshot`、`versionMatrix`、FAQ 中版本答案；`src/data/alternatives.js` 的路线关键事实（镜像 / 软件）与 `CONTENT_AS_OF`。
- 改预算：`alternatives.js` 的 `budgetBreakdown` 必须保持合计 2969.23（或同步改 `BUDGET_TOTAL` 与首页口径）。
- 改阶段口径：全站统一“九个阶段（00–08）”，三页内搜索“阶段”复核。
- 新增链接：跑 `node qa/curator-qa.mjs links`（外链属性 / 裸 hash）与第 4 节链接检查；外链必须 `target="_blank" rel="noreferrer noopener"`。
- 每次构建后：`node qa/curator-qa.mjs overflow` 检查四档宽度；`quiz|pitfalls|resources|anchors` 回归交互。
