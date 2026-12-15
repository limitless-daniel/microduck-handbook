# 部署指南 · 把微鸭手搓手册跑到任意电脑或云端

> 站点是**单文件静态网站**：`site/index.html` 已内联 CSS / JS / 插画，没有后端、没有数据库、没有外部 CDN、没有运行时依赖。  
> 因此“部署”只有三件事：把文件放到某处 → 能通过浏览器访问 → （可选）更新内容。

---

## 0. 先选一条路

| 你的目标 | 用哪条 | 需要什么 |
|---|---|---|
| 自己电脑/离线看 | 双击 `site/index.html` | 浏览器 |
| 本机或局域网当网站跑 | `site/start.cmd` / `bash site/start.sh` | Node.js 或 Python 3（任选其一） |
| 发给别人，让对方本机跑 | 把整个包发给对方，按上面两种方式 | 浏览器；起服务才需要 Node/Python |
| 公网访问，最省事 | 把 `site/` 上传到 Cloudflare Pages / Netlify Drop / Vercel / 对象存储 | 对应平台账号 |
| GitHub Pages（本项目方式） | 用 `source/` 建仓库 + Actions 自动部署 | GitHub 账号 |
| 自己的服务器 / 宝塔 / Nginx | 把 `site/index.html` 放进站点根目录 | 一台能跑 Web 服务的机器 |

---

## 1. 离线直接打开

解压后双击 `site/index.html`。  
已验证：`file://` 下所有页面、hash 路由、进度保存、BOM 计算、接线图都正常，不发起任何资源加载（外部链接只有你点击时才访问）。

适合：发给同事快速看、没有 Node/Python 的电脑、演示前断网备份。

---

## 2. 本机 / 局域网运行

### Windows

双击 `site\start.cmd`。脚本按 Node.js → Python 3 → 直接打开浏览器 的顺序自动降级。

手动方式（PowerShell / CMD）：

```powershell
cd site
node serve.mjs 4173
# 或者：py -3 serve.py 4173
# 或者：python serve.py 4173
```

### macOS / Linux

```bash
cd site
bash start.sh
# 等价于：node serve.mjs 4173  或  python3 serve.py 4173
```

默认地址：<http://127.0.0.1:4173/>。端口被占用时换一个：

```bash
node serve.mjs 4180
python3 serve.py 4180
```

### 让同一 Wi-Fi / 局域网的其他电脑访问

```bash
cd site
node serve.mjs 4173 0.0.0.0
# 或：python3 serve.py 4173 0.0.0.0
```

然后用本机局域网 IP 访问：`http://<本机IP>:4173/`（Windows 用 `ipconfig`，macOS/Linux 用 `ifconfig` / `ip addr`）。  
注意：Windows 防火墙首次可能弹窗，需要允许 Node/Python 的专用网络访问；不要在不可信公共网络上开放。

---

## 3. 上传到静态托管（公网）

`site/` 里的文件就是完整站点：`index.html`、`.nojekyll`，以及本地启动脚本（启动脚本在静态托管上不需要，可一并上传，不影响）。

### 3.1 Cloudflare Pages（国内访问通常比 github.io 好）

**最省事：Direct Upload**

1. 登录 Cloudflare Dashboard → Workers & Pages → Create → Pages → **Upload assets**（不同时间界面文字可能略有差异）。
2. 项目名填 `microduck-handbook`，把 `site/` 文件夹拖进去（或上传其中的 `index.html`）。
3. Deploy，得到 `https://<project>.pages.dev/`。

**Git 自动部署（推荐长期维护）**

1. 把 `source/` 作为仓库根目录推到 GitHub / GitLab（或直接 fork 本项目仓库）。
2. Cloudflare Pages → Connect to Git → 选仓库。
3. Framework preset：`None`；Build command：`npm run build`；Build output directory：`dist`；Node 版本 22。
4. 之后每次 push 自动构建发布。也可在项目里加 `wrangler.toml` 等，本包未预置以免绑定平台。

### 3.2 Netlify Drop（无需 Git，最快拿到网址）

1. 打开 <https://app.netlify.com/drop>。
2. 把 `site/` 文件夹拖进页面。
3. 等待上传完成，得到 `https://<随机名>.netlify.app/`；可在 Sites 设置里改名或绑定域名。

> Netlify Drop 当前策略与是否需要登录以页面实际提示为准；也可用 Netlify Git 集成，Build command `npm run build`，Publish directory `dist`。

### 3.3 Vercel

- **静态上传**：新建项目 → 选择 `site/` 目录（Framework 选 Other，Build 留空），输出目录 `site`。
- **Git 集成**：导入仓库，Framework Preset 选 Other，Build Command `npm run build`，Output Directory `dist`，Install Command `npm ci`。  
- 默认地址 `https://<project>.vercel.app/`；国内访问情况因网络而异。

### 3.4 GitHub Pages

#### 方式 A：直接上传 `site/`（最简单，不用构建）

1. 在 GitHub 新建仓库（如 `microduck-handbook`）。
2. 把 `site/` 里的全部文件（至少 `index.html` 与 `.nojekyll`）放到仓库根目录，推送到 `main`。
3. 仓库 Settings → Pages → Build and deployment → Source：**Deploy from a branch** → Branch 选 `main` / `/ (root)` → Save。
4. 等 30–90 秒，访问 `https://<用户名>.github.io/<仓库名>/`。

#### 方式 B：本项目的 Actions 自动部署（推荐，与源码同步）

本仓库已带 `.github/workflows/deploy-pages.yml`：push 到 `main` 会自动 `npm ci && npm run build`，把 `dist/` 发布到 `gh-pages` 分支。

1. 把 `source/` 的内容作为仓库根目录：

   ```bash
   cd source
   git init -b main
   git add -A
   git commit -m "init: microduck handbook"
   git remote add origin git@github.com:<你的用户名>/<仓库名>.git
   git push -u origin main
   ```

2. 仓库 **Settings → Actions → General → Workflow permissions** 选 **Read and write permissions**（否则 Actions 没有权限推 `gh-pages`）。公开仓库默认一般允许 Actions；若没有运行记录，见排障。
3. 等第一次 Actions 运行成功（Actions 页签 → “Deploy site to GitHub Pages”），它会创建 `gh-pages` 分支。
4. 仓库 **Settings → Pages → Build and deployment → Source**：**Deploy from a branch** → Branch 选 **`gh-pages`** / **`/ (root)`** → Save。
5. 访问 `https://<用户名>.github.io/<仓库名>/`；之后每次 push `main` 自动同步，通常 30–90 秒生效。

**手动部署（Actions 不可用时的后备）**

```bash
cd source
# 需要本机已有该仓库的 git remote 且具备 SSH 推送权限；会自动读取 origin
DEPLOY_URL=https://<用户名>.github.io/<仓库名>/ npm run deploy
```

`npm run deploy` 会重新构建并把 `dist/` 强制推到 `gh-pages`。如果本机 remote 不是目标仓库，可显式指定：

```bash
DEPLOY_REMOTE=git@github.com:<你>/<仓库>.git npm run deploy
```

> 注意：force-push 会覆盖 `gh-pages` 分支历史；`main` 源码不受影响。如果你在 `gh-pages` 上手工改了东西，会被下次部署覆盖——不要把源码放在 `gh-pages`。

### 3.5 自己的服务器 / 宝塔 / Nginx / 对象存储

- **Nginx**：把 `site/index.html` 复制到站点根目录（例如 `/var/www/microduck/index.html`），配置一个 `root` 指向该目录即可。单文件、hash 路由，不需要 `try_files` 回退规则。
- **Apache / 宝塔**：同上，上传到网站根目录。
- **对象存储（OSS / COS / R2 / S3 静态网站）**：上传 `site/index.html`，开启静态网站托管，默认首页设为 `index.html`。
- **不要**把 `source/` 直接当静态站点上传：源码根目录的 `index.html` 是模板（没有内联 JS/CSS），需要先 `npm run build` 用 `dist/index.html`。

一个最小 Nginx 片段：

```nginx
server {
    listen 80;
    server_name microduck.example.com;
    root /var/www/microduck;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }
    add_header Cache-Control "no-store";
}
```

（hash 路由只需 `index.html`，`try_files` 只是顺手加上的兜底。）

---

## 4. 自定义域名

- **GitHub Pages**：仓库 Settings → Pages → Custom domain 填域名；在 DNS 添加 `CNAME` 记录指向 `<用户名>.github.io`；开启 Enforce HTTPS。项目页若用自定义域名且希望从根路径访问，需要在 `site/` 加 `CNAME` 文件；若继续用 `/<仓库名>/` 子路径，不必加。
- **Cloudflare Pages / Netlify / Vercel**：在项目 Domains 里添加域名，按提示配置 CNAME；HTTPS 自动签发。
- 用子路径部署（如 `https://example.com/microduck/`）时，本网站的资源全部内联且使用 hash 路由，**可以直接放在任意子路径**；如果将来改成 history 路由或外链资源才需要另配 `base`。当前无需修改构建。

---

## 5. 更新与同步

- **本包**：修改 `source/` → `npm run build` → 把新的 `dist/index.html` 复制覆盖 `site/index.html`，重新上传/发布；或直接让云端从源码构建。
- **GitHub Actions 方式**：改 `source/` → commit → push `main` → 自动构建并更新 `gh-pages`。
- **手动**：`cd source && npm run deploy`（自动读取 git origin；可用 `DEPLOY_REMOTE` / `DEPLOY_URL` 覆盖）。
- 本地验证：`npm run test:e2e`（13 项）；截图：`npm run shots`（生成到 `qa/final/`）。
- 版本/事实更新时，建议同步改 `START-HERE.md` 的版本与资料日期、`source/README.md`、以及 `source/src/data/*.js` 里的日期/版本字段。

---

## 6. 排障

| 现象 | 原因与处理 |
|---|---|
| 双击 `index.html` 能看，但服务器上 404 | 上传的不是构建产物。静态托管请上传 `site/`（含 `index.html` 与 `.nojekyll`），或源码构建后的 `dist/`。源码根目录的 `index.html` 是模板，不能直接部署。 |
| GitHub Pages 显示 404 | 还没构建完成（等 1–2 分钟）；Pages Source 没选对（用 Actions 方案时应选 `gh-pages` 分支 `/ (root)`）；用自定义域名但 DNS 未生效。 |
| Actions 里 push `gh-pages` 报 403 / permission denied | 仓库 Settings → Actions → General → Workflow permissions 改为 **Read and write permissions**；或改用手动 `npm run deploy`。 |
| 更新后页面还是旧的 | GitHub Pages / 浏览器缓存。硬刷新（Ctrl+F5 / Cmd+Shift+R）或加查询参数；等待 30–90 秒；确认 `gh-pages` 最新提交时间。本包 `serve.mjs` 已设置 `Cache-Control: no-store`。 |
| 端口被占用 | 换端口：`node serve.mjs 4180` / `python3 serve.py 4180`；或关闭占用 4173 的进程。 |
| 局域网其他设备打不开 | 需绑定 `0.0.0.0`（`node serve.mjs 4173 0.0.0.0`），并允许系统防火墙的专用网络访问；确认在同一 Wi-Fi/网段。 |
| `github.io` 在国内访问慢/不稳定 | 把 `site/` 上传到 Cloudflare Pages、Netlify 或自有服务器；或在 GitHub 仓库外再配一个镜像。 |
| 页面内外部链接打不开 | 本站不代理外部链接；淘宝/天猫/京东可能要求登录或反爬；GitHub/B 站等以你的网络为准。 |
| `npm ci` 失败 | 需要 Node.js 18+（推荐 22）与可访问 npm registry 的网络；可换 npm 镜像（如 `npm config set registry https://registry.npmmirror.com`）。 |
| `npm run test:e2e` 找不到 Chrome | 设置 `CHROME_PATH` 指向本机 Chrome/Edge，或安装 Chrome；测试只用于开发验收，部署不需要。 |

---

## 7. 安全与合规提醒

- 本网站为**纯静态页面**：没有登录、没有后端、没有表单提交、没有统计；`localStorage` 只存进度/勾选，不上传。
- 公开托管意味着内容对所有人可见；请勿把内部链接、密钥、未公开材料加到站点或源码里。
- 手册是独立整理，不是 Pollen Robotics / Hugging Face 官方文档；转载/分发时请保留 `NOTICE.md` 与来源链接；原始图纸/镜像/模型遵循各自许可（CC BY-NC-SA 4.0 / 个人非商业等），不要将复刻镜像用于收费分发或售卖烧好的卡。
- 如绑定自定义域名或企业托管，请按你们内部的安全与合规流程执行。
