# 插画交付 · Handoff（illustrator / task-5）

> 交付日期：2026-12-15 · 资料版 2026.12.15
> 范围：`src/components/art/*`、`src/styles/art.css`、`qa/art-*`

## 1. 源文件

| 文件 | 内容 | 状态 |
|---|---|---|
| `src/components/art/DuckHero.jsx` | 主视觉：760×760、透明底、纯 SVG（无内嵌文字），迈步抬脚、3/4 侧视朝右的 MicroDuck；黄圆+墨线+硬阴影、点状轨道、星芒、运动线、青色虚线步迹、地面阴影 | 已上首页 hero |
| `src/components/art/DuckMark.jsx` | 品牌标志：黄底圆角方块 + 白圆角头壳 + 橙色喙/下沿/脚 + 摄像头眼 + 青色胸章；无文字；支持 34px | 已上 Header / Footer |
| `src/components/art/DuckMini.jsx` | 深色页脚小鸭：260×200、朝右行走、暖色光晕 + 地面阴影 + 黄/奶白运动线 + 星芒；奶白/黄/橙/深灰腿 | 已上 Footer |
| `src/styles/art.css` | 动画（浮动、阴影呼吸、镜头快门眨眼、星芒闪烁、迷你鸭浮动）与 `prefers-reduced-motion` 降级 | 已完成 |
| `src/components/art/DuckAnatomy.jsx` | 未做（按 lead 意见：首页已有“15 个舵机”关节地图卡，避免重复） | — |

未改动任何他人文件（HomePage / Header / Footer / index.html / scripts / dist 均未动；`npm run build` 仅用于验证）。

## 2. 设计要点

- **辨识度**：白色横放圆角方盒头壳 + 橙色下沿/喙 + 侧面 5 孔橙色舵机铰链 + 大摄像头镜头眼 + 额头 ToF 双色传感器条 + 白色小躯干（青底闪电贴纸）+ 外露黑色关节腿/橙色关节盘 + 橙黄宽脚/黄色脚底，均来自真实机器鸭参考照片。
- **表情**：大镜头眼（高光 + 青色反光弧）+ 微张橙色喙 + 腮红 + 头部 -8° 上仰；眨眼为“镜头快门”合上 + 闭眼弧线。
- **配色**：奶白 `#fffdf7`、鸭黄 `#ffd43b`、信号橙 `#ff6b3d` / `#ef592c`、墨黑 `#17191e`；青 `#0e8a77` 仅用于贴纸/星芒/镜头反光/ToF/步迹（少量点睛）。
- **线条**：主轮廓 7px、次级 5–6px、腿部 22–28px 圆头粗杆；全部为矢量路径/几何图元，无外链、无位图、无字体依赖。
- **文字**：插画内已完全去掉 `FIG. 01` 与 `15 SERVOS · 50 HZ`；卡片上下已有 `FIG. 001 — MICRODUCK` / `15 SERVOS · 14 RL JOINTS` / `25 CM · < 800 G`，不重复。
- **安全边距**：内容包围盒约 x 107–641、y 43–707（760 画布），四周 ≥ 40px；390 手机时插画约 316px 宽，整只鸭（含脚、喙、黄圆、星芒）完整居中。

## 3. 动效 & 无障碍

- `.duck-hero__float` 上下 7px / 4.6s；阴影同步收缩；星芒 scale/rotate 闪烁（错峰）；`.duck-hero__lid` + `.duck-hero__blink-line` 5.8s 周期快门眨眼；`.duck-mini__float` 4px / 4.2s；迷你星芒闪烁。
- `@media (prefers-reduced-motion: reduce)` 下全部 `animation: none`，镜头保持睁开；`base.css` 的全局降级也兼容。
- SVG `role="img"` + 中文 `aria-label`；装饰元素 `aria-hidden`；文字标签无。
- 焦点/点击目标由 Header/Footer 既有实现负责，插画 `pointer-events` 默认不拦截。

## 4. 截图证据（`qa/`）

| 截图 | 说明 |
|---|---|
| `art-home-desktop.png` | 真实首页 1440×1000（hero：卡片 + 插画） |
| `art-home-tablet.png` | 真实首页 1024×900 |
| `art-home-mobile.png` | 真实首页 390×844 首屏 |
| `art-home-mobile-hero.png` | 390 宽 `.home-hero` 完整截图（含插画完整构图） |
| `art-home-mobile-full.png` | 390 宽整页（长图） |
| `art-mobile-card.png` | 390 宽 hero 插画卡（344×384） |
| `art-footer-mini.png` | 1440 宽 footer（DuckMini、DuckMark、CTA 同框） |
| `art-mobile-footer.png` | 390 宽 footer CTA（DuckMini） |
| `art-hero-760.png` | 760×760 纯插画（纸底/奶白底 1:1） |
| `art-hero-yellow-bg.png` | 黄底适配测试（560 + 300） |
| `art-card-2x.png` | 真实首页 hero 卡 2× 细节检查 |
| `art-blink-check.png` | 强制快门闭合的眨眼帧（闭眼弧线） |
| `art-brand.png` | DuckMark（38/34/96/180，浅/深底）+ DuckMini（260/200/2×） |
| `art-mini-2x.png` | DuckMini 2× 细节 |
| `art-mark-34-mobile-2x.png` | 390 手机 Header 34px 标志 2× 特写 |
| `art-preview.png` | 自建预览页整页（`qa/art-preview.html`） |
| `art-favicon-check.png` | favicon A/B 候选 16/32/48 对比 + 标签栏模拟 |

预览脚本：`qa/art-preview-build.mjs`（生成 `qa/art-preview.html`）、`qa/art-shot.mjs`（元素/视口截图）、`qa/art-qa.mjs`（自动化检查）。

## 5. 自动化检查（`node qa/art-qa.mjs`）

25/25 通过：
- 桌面/390/360/320/1024：无 console/page error；无横向溢出；插画完整落在 stage 与视口内。
- Header/Footer 标志 38×38；Footer 迷你鸭 260×200；hero 插画 498×498（1440）、315.8²（390）。
- 动画均在运行；`prefers-reduced-motion: reduce` 下全部 `animation-name: none`。
- hero SVG 内 0 个 `<text>`；favicon data URI 解码为 64×64。

## 6. Favicon

- 选用候选 A（与 DuckMark 同款头部：橙眼圈 + 橙喙 + 橙脚，去掉铰链/胸章/高光，加粗描边，16/32px 可读）。
- 资产：`qa/art-favicon-a.svg`（64×64，带 width/height）；可直接替换 `index.html` 的 `<link rel="icon">` 片段在 **`qa/art-favicon-link.txt`**，纯 data URI 在 **`qa/art-favicon-datauri.txt`**。
- 候选 B（无橙眼圈、更大头）保留在 `qa/art-favicon-b.svg`，对比见 `qa/art-favicon-check.png`。

## 7. 与首页集成的注意点（给 lead）

- 插画本身不带任何文字，卡片上下 meta/foot 文案完全由 HomePage 控制；与“中文资料最全的路线”贴纸、“先看懂，再下单”手写注无重叠（已按 1440/390 实际渲染确认）。
- 插画内黄圆/点状轨道/星芒均为 SVG 内元素，透明底；放在奶白卡片上为预期效果；黄底测试见 `art-hero-yellow-bg.png`（也可读，仅黄圆与底色融合）。
- 首页 hero 卡已用 `.home-hero__art-stage { overflow: hidden }`；插画 1:1 正方形，宽度 100%，不会裁切。若将来在更窄容器使用，建议保持 `width: 100%; height: auto`。
- 插画内不使用 `id` 冲突：DuckHero 通过 `idPrefix`（默认 `md-hero`）生成 clipPath id；DuckMini 默认 `md-mini`；DuckMark 使用 `useId`。同一页多次渲染互不冲突。
- 未做 DuckAnatomy；如以后需要“拆解/规格”图，可在同一 `src/components/art/` 与 `art.css` 风格下追加。
