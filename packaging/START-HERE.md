# 微鸭手搓手册 · MicroDuck Field Manual

**一份写给新手的 MicroDuck 机器鸭复刻指南**：选路线 → 采购 → 3D 打印 → 装配 → 接线 → 烧录 → 标定 → 第一次行走。

- 版本：**v1.0.0**（资料版 2026-12-15）
- 在线演示：<https://limitless-daniel.github.io/microduck-handbook/>
- 源码仓库：<https://github.com/limitless-daniel/microduck-handbook>

> 独立整理，非官方文档；与 Pollen Robotics、Hugging Face 及任何复刻项目作者均无隶属关系。价格、版本与链接会变，动手前请核对原始资料。

---

## 这个包是什么

这是一个**可以直接运行 / 直接上传静态托管**的网站部署包，同时附带完整源码：

| 目录 | 内容 | 什么时候用 |
|---|---|---|
| `site/` | **构建好的单文件网站**（`index.html`，JS/CSS/插画全部内联，约 1.1 MB）+ 一键启动脚本 | 想马上打开、发给别人看、上传到任意静态托管 |
| `source/` | 完整源码（React + esbuild）、测试、部署工作流、资料与验收报告 | 想改内容、重新构建、用 GitHub Actions / Cloudflare Pages 自动部署 |
| `START-HERE.md` | 你正在读的文件 | 先看这个 |
| `DEPLOY.md` | 详细部署指南（本机 / 局域网 / 公网 / 自定义域名 / 排障） | 部署时看 |
| `SHA256SUMS.txt` | 站点文件校验值 | 传输后核对完整性 |

**不需要** Node.js 也能看网站：`site/index.html` 是自包含单文件，双击即可离线打开，不加载任何 CDN 或外部脚本。

---

## 最快上手：三步

### 方式 A：双击打开（零依赖、离线）

解压后直接双击：

- Windows：`site\index.html`
- macOS / Linux：`site/index.html`

所有页面、进度勾选、BOM 计算、接线图都能用；进度保存在本机浏览器。

### 方式 B：本机起一个服务（推荐，地址更像“网站”）

- **Windows**：双击 `site\start.cmd`
- **macOS / Linux**：终端里执行 `bash site/start.sh`

脚本会优先用 Node.js，其次 Python 3，自动起在 **<http://127.0.0.1:4173/>**。也可以手动：

```bash
cd site
node serve.mjs 4173          # 或：python3 serve.py 4173
# 局域网其他电脑访问：node serve.mjs 4173 0.0.0.0
```

### 方式 C：放到云端（公网访问）

把 `site/` 整个文件夹上传到任意静态托管即可（单文件、无需构建）：

- **Cloudflare Pages**：Direct Upload，上传 `site/`
- **Netlify Drop**：把 `site/` 拖进 <https://app.netlify.com/drop>
- **Vercel**：新建项目，Build Command 留空 / Output Directory 填 `site`
- **GitHub Pages**：把 `site/` 内容放到仓库根目录，或直接使用本项目的 Actions 自动部署
- **Nginx / Apache / 宝塔 / 对象存储**：把 `site/index.html` 复制到站点根目录即可（hash 路由，不需要 rewrite 规则）

更详细的步骤（含 GitHub Actions 自动同步、源码构建、自定义域名、排障）见 [`DEPLOY.md`](DEPLOY.md)。

---

## 网站里有什么

| 页面 | 路径 | 内容 |
|---|---|---|
| 总览 | `#/` | 主视觉、规格与关节 ID 地图、路线卡、九阶段路线图、成本构成、高频翻车 |
| 选路线 | `#/routes` | 30 秒选路线问答、三条路线对比、真实代价、成品/仿真选项 |
| 手搓步骤 | `#/guide` | 九个阶段（00–08）、56 个可勾选步骤，含时间、花费、完成标志、避坑；进度本地保存；可打印/存 PDF |
| 采购清单 | `#/bom` | 飞特版 23 项外购件 + 33 项打印件，原表合计 ¥2,969.23；勾选、打印件开关、隐藏成本、预留金、现实预算 |
| 接线图 | `#/wiring` | 原创交互式接线沙盘：10 步高亮、文字版接线表、11 项上电前检查、安全红线 |
| 首跑操控 | `#/software` | 镜像核对/烧卡、首次开机配网、Studio 6 步上手、手柄键位图、急停与故障速查 |
| 翻车急救 | `#/pitfalls` | 28 条按症状/原因/解法整理的坑，可搜索与按阶段筛选 |
| 资料库 | `#/resources` | 版本矩阵、资源分组、FAQ、署名与许可 |

主线是**飞特 HD-1910 复刻**（中文资料最全、已有多台实机验证）；官方 XL330 与 S288 只做路线级对比，不提供逐步教程。

---

## 从源码重新构建 / 修改内容

需要 Node.js 18+（推荐 22）：

```bash
cd source
npm ci                 # 首次安装依赖
npm run build          # 生成 dist/index.html（单文件）
npm run test:e2e       # 13 项端到端检查（需要本机 Chrome/Edge）
npm run start          # 预览构建产物 http://127.0.0.1:4173/
```

内容都在 `source/src/data/*.js`（指南、BOM、路线、避坑、资料、接线、首跑）与 `source/src/pages/*.jsx`；插画在 `source/src/components/art/`。修改后 `npm run build` 即可；推送到 GitHub `main` 会自动构建并发布到 `gh-pages`（工作流见 `source/.github/workflows/deploy-pages.yml`）。

手动发布到自己的 GitHub Pages：

```bash
cd source
git init -b main && git add -A && git commit -m "init"
git remote add origin git@github.com:<你的用户名>/<仓库名>.git
git push -u origin main
# 在仓库 Settings → Pages 把 Source 设为 gh-pages 分支；之后每次 push 自动部署
# 或者手动：DEPLOY_REMOTE=git@github.com:<你>/<仓库>.git DEPLOY_URL=https://<你>.github.io/<仓库>/ npm run deploy
```

> 首次自动部署需要仓库 Actions 有写入权限（Settings → Actions → General → Workflow permissions → Read and write permissions）。如果 Actions 不可用，用 `npm run deploy` 手动发布同样可以。

---

## 验收与已知限制

- 端到端测试 **13/13 通过**；8 个路由 × 1440/768/390 无横向溢出、无 console/page error；独立验收 **P0 = 0，P1 = 0**。
- 验收报告：`source/qa/verification-report.md`（含证据、复现与 P2 建议）；原始验收数据在 `source/qa/verify-data/`。为控制压缩包体积与仓库大小，大量验收截图未随包分发（完整截图在开发工作区的 `qa/`）。
- 事实基线：飞特版 BOM 2026-11-02（¥2,969.23）；打印工程 2026-12-15；镜像 20261104（预装正式软件 2026.12.9）；最新正式软件 2026.12.9；B 站合集 12 集。价格与链接是快照，淘宝/拼团/官方商店可能变化。
- 外部链接中，淘宝/天猫/京东、Hugging Face Space、Pollen 商店等可能因反爬或本机网络无法自动验证；核心 GitHub/Release/PDF/B 站/动作广场链接已验证可达。
- 网站不收集数据、不使用 Cookie、不发统计请求；进度/清单只存在浏览器 `localStorage`。
- 若中国大陆网络访问 `github.io` 较慢，可把 `site/` 上传到 Cloudflare Pages / 自有服务器做镜像。

---

## 许可与致谢

- 本手册的原创文字、页面设计、交互与插画由本项目编写/绘制；引用的事实、价格、链接与原始资料版权归原作者。
- 参考项目：Pollen Robotics / Hugging Face MicroDuck（软件 Apache-2.0；硬件部分资料另有许可）、[fanhao375/microduck-replica](https://github.com/fanhao375/microduck-replica)、[fanhao375/microduck-replica-cad](https://github.com/fanhao375/microduck-replica-cad)（机械行者Robo；CAD/安装书 CC BY-NC-SA 4.0）、Fanduck、Microduck-S288、awesome-microduck 等。
- 复刻镜像与部分模型仅限个人非商业；不要售卖烧好的卡或随收费产品分发。完整署名与许可见 `source/NOTICE.md` 与站内“资料库”页。

> 人人都有属于自己的一只鸭子。🦆
