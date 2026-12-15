# 来源、署名与许可说明

《微鸭手搓手册 / MicroDuck Field Manual》是一份**独立整理**的学习指南，不是 Pollen Robotics、Hugging Face 或任何复刻项目的官方文档，也未获得其背书或授权。站内所有链接指向原始公开资料；事实、价格、版本与许可均应以原始仓库的最新说明为准。

## 本手册的原创部分

- 页面设计、信息架构、交互（路线问答、进度系统、BOM 计算器、接线沙盘等）与站内文字，由本项目整理/编写。
- 主视觉 `DuckHero`、品牌标志 `DuckMark`、页脚小鸭 `DuckMini` 以及接线图等插图为本项目原创矢量绘制，未复制官方或社区图片/视频。
- 本手册的原创内容用于个人学习与非商业分享；转载/引用请保留出处与链接，并遵守所引用原资料的许可。

## 主要来源项目

### 1. Pollen Robotics / Hugging Face — MicroDuck

- 官方软件仓库：<https://github.com/pollen-robotics/microduck>（Apache-2.0；具体组件许可见仓库）
- 训练工程：<https://github.com/pollen-robotics/microduck_rl>（Apache-2.0；硬件设计文件为 CC BY-SA-NC）
- 官方产品页：<https://pollen-robotics.com/microduck/>；商店：<https://store.pollen-robotics.com/products/microduck>
- 官方浏览器仿真：<https://huggingface.co/spaces/pollen-robotics/microduck-simulator>

说明：官方软件与 RPI Robot HAT 等部分资料开源；截至 2026-12，官方未发布完整整机 BOM、可编辑机械 CAD 与 `imu_to_dxl` 板工程。官方明确未将整机称作“open-source hardware”。本手册中涉及整机 BOM、装配、接线与复刻步骤的内容均来自社区公开资料与逆向整理。

### 2. fanhao375/microduck-replica — 飞特 HD-1910 复刻主线

- 主仓库：<https://github.com/fanhao375/microduck-replica>
- 首次使用指南、镜像、Studio、BOM、3D 接线数据与历史记录等均在该仓库维护。
- 复刻镜像与部分模型：仅限个人学习与非商业复刻；不得随收费产品分发、不得售卖烧录好的存储卡；具体条款以镜像内 `/usr/share/doc/microduck/` 和发布页为准。
- 代码部分：Apache-2.0（具体以仓库 LICENSE / NOTICE 为准）。
- 说明：本手册中的飞特版流程、价格（2026-11-02 BOM）、版本与排障要点大量参考该仓库及 `docs/wiring3d/app.js`、`software/image/烧录和第一次使用.md`。

### 3. fanhao375/microduck-replica-cad — CAD、打印与装配

- 仓库：<https://github.com/fanhao375/microduck-replica-cad>
- 作者：**机械行者Robo**（B 站 UID 312747174、小红书、抖音同名）
- CAD、安装指导书、3D 打印摆盘、组件图、B 站 12 集装配视频。
- 许可：**CC BY-NC-SA 4.0**（署名 · 非商业性使用 · 相同方式共享）。图纸与说明书著作权归机械行者Robo；转载/二次分发请保留署名。
- 本手册未打包或再分发 CAD/3MF/PDF 文件，只提供指向原仓库的链接与文字说明。

### 4. 其他社区项目

- **7757/fanduck**（超能花钱鸭）：XL330 复刻资料包与镜像工作台，<https://github.com/7757/fanduck>。机械模型及衍生件保留上游 CC BY-SA-NC 非商业许可；具体见其 `LICENSES.md` 与包内说明。
- **Qiaozhi012/microduck-s288**：S288 路线、训练与部署资料，<https://github.com/Qiaozhi012/microduck-s288>。模型、代码与资源许可见该仓库 `NOTICE` / `THIRD_PARTY_NOTICES`。
- **joeynyc/awesome-microduck**：社区生态索引，<https://github.com/joeynyc/awesome-microduck>。

## 价格、版本与事实

- 飞特版 BOM 数据：**2026-11-02**（2026-12-07 同步），原表合计 **¥2,969.23**；来源 `fanhao375/microduck-replica/BOM/README.md` 及随附 Excel。价格/链接为社区采购记录，非实时报价；本手册未替原表补造缺失的价格、数量或链接。
- 打印工程：**2026-12-15** 版；安装指导书：**2026-12-14** 版；镜像：**20261104**（发布页标明预装 **2026.12.9**）；最新正式软件：**2026.12.9**（2026-12-11 发布）。这些信息在 2026-12-15 核对，之后可能变化。
- XL330 路线成本（$359–$629 舵机、约 $600–$1,000+ 整机）来自公开渠道与社区逆向估算，不是官方 BOM；S288 路线成本未给出确定总价，因其 BOM 仍有多处待补。

## 商标与免责声明

MicroDuck、Pollen Robotics、Hugging Face、Dynamixel、ROBOTIS、飞特/Feetech、Radxa、Raspberry Pi、宇树/Unitree 等名称与商标归各自权利人所有。本手册仅作说明与指代，不表示任何隶属、合作或背书关系。

本手册按“现状”提供，不附带任何明示或暗示担保。因参考本手册进行采购、打印、装配、接线、通电、运行或训练造成的财产损失、人身伤害或数据损失，由操作者自行承担。请务必阅读并遵守原始资料中的安全说明与许可条款。
