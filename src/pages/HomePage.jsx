import DuckHero from '../components/art/DuckHero.jsx'
import { routes, budgetBreakdown as routeBudget } from '../data/alternatives.js'
import { guidePhases } from '../data/guide.js'
import { pitfalls } from '../data/pitfalls.js'
import { useProgress } from '../lib/progress.jsx'
import { useReveal } from '../lib/useReveal.js'
import { formatCNY } from '../lib/format.js'
import '../styles/home.css'

const TICKER = [
  '15 个舵机',
  '14 个 RL 关节',
  '50 Hz 控制环',
  '33 项打印件',
  '23 项外购件',
  '25 cm / 800 g 以下',
  '1 只机器鸭',
]

const FALLBACK_BREAKDOWN = [
  { label: '15 颗舵机', value: 1800, color: 'var(--yellow)' },
  { label: '主控与存储', value: 369, color: 'var(--teal)' },
  { label: '电控 / 传感 / 电源', value: 505.65, color: 'var(--orange)' },
  { label: '机械 / 打印 / 手柄', value: 294.58, color: 'var(--blue)' },
]

const FALLBACK_PITFALLS = [
  {
    title: '把多颗 ID=1 的新舵机同时接上总线',
    symptom: '新舵机出厂全是 ID 1，同时上电会撞号，总线扫描异常。',
    fix: '一次只接一颗，写 ID、回读、贴标签、断电，再换下一颗。',
    severity: 'high',
  },
  {
    title: '买错电池、ToF 或摄像头',
    symptom: 'NP-F970 装不进电池仓；VL53L0X 是单点测距；非 IMX219 摄像头不识别。',
    fix: '认准 NP-F550、VL53L5CX / VL53L8CX、IMX219；下单前逐项对照 BOM。',
    severity: 'high',
  },
  {
    title: '跳过 IMU 标定，站起来就往一边倒',
    symptom: 'IMU 装法不是默认方向，却跳过了方向标定；一上力就侧倒。',
    fix: '按 Studio 提示做 IMU 粗校或站姿校准，再写进主程序；装歪了先重装。',
    severity: 'medium',
  },
]

const JOINT_MAP = {
  head: [
    { id: '30', name: '颈俯仰', en: 'neck_pitch' },
    { id: '31', name: '头俯仰', en: 'head_pitch' },
    { id: '32', name: '头偏航', en: 'head_yaw' },
    { id: '33', name: '头横滚', en: 'head_roll' },
    { id: '34', name: '嘴', en: 'mouth', extra: true },
  ],
  left: [
    { id: '20', name: '髋偏航', en: 'hip_yaw' },
    { id: '21', name: '髋横滚', en: 'hip_roll' },
    { id: '22', name: '髋俯仰', en: 'hip_pitch' },
    { id: '23', name: '膝', en: 'knee' },
    { id: '24', name: '踝', en: 'ankle' },
  ],
  right: [
    { id: '10', name: '髋偏航', en: 'hip_yaw' },
    { id: '11', name: '髋横滚', en: 'hip_roll' },
    { id: '12', name: '髋俯仰', en: 'hip_pitch' },
    { id: '13', name: '膝', en: 'knee' },
    { id: '14', name: '踝', en: 'ankle' },
  ],
}

const FEATURES = [
  {
    big: '15',
    unit: '颗舵机',
    title: '两条腿 10 个 + 颈头 4 个 + 嘴 1 个',
    body: '14 个关节参与策略，第 15 个舵机是嘴（ID 34），由上层逻辑控制，不在 14 维动作向量里。',
    tone: 'yellow',
  },
  {
    big: '50',
    unit: 'Hz 控制环',
    title: '每 20 ms 一次同步读写',
    body: '15 个舵机角度 + IMU 姿态在同一次总线读取里拿回，组成 61 维观测；策略输出 14 维目标位置。',
    tone: 'teal',
  },
  {
    big: '1',
    unit: '颗在用的 IMU',
    title: '官方说 2 颗，软件只用 1 颗',
    body: 'LSM6DSV16X 负责身体姿态；HAT 上焊的 BMI088 在设备树里标为 dormant / unused。复刻不用为第二颗 IMU 纠结。',
    tone: 'orange',
  },
  {
    big: '2',
    unit: '种感知',
    title: '摄像头看，ToF 量距离',
    body: 'IMX219 摄像头走 MIPI CSI；8×8 多区 ToF 挂 I2C。它不是激光雷达，也不是单点测距。',
    tone: 'blue',
  },
]

const TRUTHS = [
  {
    k: '01',
    title: '手搓不一定比买成品便宜',
    body: '15 颗舵机 ¥1,800，已经占了 BOM 的六成。如果目标只是“拥有一只”，官方成品 $399 更划算；如果目标是“把它做出来、学会它”，手搓才值。',
  },
  {
    k: '02',
    title: '工具、等待和返工也是成本',
    body: '第一次做，采购 + 打印 + 装配 + 标定，按 3–5 个周末估；工具、充电器、螺纹胶和补件预留 ¥150–500。别省在“等快递”上。',
  },
  {
    k: '03',
    title: '资料会过期，版本要对齐',
    body: 'BOM、打印工程、安装书、镜像、软件各有日期；混用旧版可能多一个孔、少一个开关口。下单前一定打开原表核对。',
  },
  {
    k: '04',
    title: '安全不是可选项',
    body: '锂电、发热的舵机、夹手的连杆、会摔的 800 克机身。先读完安全红线，再按下第一次上电。',
  },
]

function Dots({ value = 0 }) {
  const filled = Math.max(0, Math.min(5, Number(value) || 0))
  return (
    <span className="dots" role="img" aria-label={`难度 ${filled} / 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span key={index} className={index < filled ? 'dots__dot is-on' : 'dots__dot'} />
      ))}
    </span>
  )
}

export default function HomePage() {
  const progress = useProgress()
  const { completed, total, percent, phaseProgress, nextPhase } = progress
  useReveal([])

  const breakdown = Array.isArray(routeBudget) && routeBudget.length ? routeBudget : FALLBACK_BREAKDOWN
  const totalBom = breakdown.reduce((sum, item) => sum + Number(item.value || 0), 0)
  const topShare = breakdown.reduce((max, item) => (item.value > max.value ? item : max), breakdown[0])
  const topPercent = totalBom ? ((topShare.value / totalBom) * 100).toFixed(1) : '0'

  const featured = (Array.isArray(pitfalls) ? pitfalls : []).filter((item) => item.featured).slice(0, 3)
  const pitfallCards = featured.length
    ? [...featured, ...FALLBACK_PITFALLS].slice(0, 3)
    : FALLBACK_PITFALLS

  const nextPhaseData = guidePhases.find((phase) => phase.id === nextPhase())
  const nextLabel = nextPhaseData ? `从第 ${nextPhaseData.num} 阶段继续` : '回看完整步骤'

  return (
    <div className="home-page">
      {/* ---------------- HERO ---------------- */}
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="home-hero__bg" aria-hidden="true">
          <span className="home-hero__sun" />
          <span className="home-hero__blueprint" />
          <span className="home-hero__arrow">↓</span>
        </div>
        <div className="container home-hero__grid">
          <div className="home-hero__copy">
            <p className="eyebrow home-hero__eyebrow">
              <span className="eyebrow__num">0→1</span> MICRODUCK FIELD MANUAL
              <span className="home-hero__ver">资料版 2026.12.15</span>
            </p>
            <h1 className="home-hero__title" id="hero-title">
              <span>从零开始，</span>
              <span>手搓一只</span>
              <span>
                <span className="hl">机器鸭</span>
                <span className="home-hero__dot">。</span>
              </span>
            </h1>
            <p className="home-hero__lede">
              不是把它买回来，而是把它<strong>一块板、一颗舵机、一根线</strong>地装出来。
              这是一份写给新手的 MicroDuck 复刻路线：先选对路，再一步步从零件走到第一次行走。
            </p>
            <div className="home-hero__actions">
              <a className="btn btn--primary btn--lg" href="#/guide">
                开始手搓 <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
              <a className="btn btn--ghost btn--lg" href="#/routes">
                先选路线
              </a>
            </div>
            <ul className="home-hero__facts" aria-label="关键数字">
              <li>
                <strong>15</strong>
                <span>颗舵机</span>
              </li>
              <li>
                <strong>14</strong>
                <span>个 RL 关节</span>
              </li>
              <li>
                <strong>50</strong>
                <span>Hz 控制环</span>
              </li>
              <li>
                <strong>33</strong>
                <span>项打印件</span>
              </li>
            </ul>
          </div>

          <div className="home-hero__art-wrap">
            <div className="home-hero__art-card">
              <div className="home-hero__art-meta">
                <span className="mono">FIG. 001 — MICRODUCK</span>
                <span className="home-hero__art-meta-right">
                  <span className="home-hero__live-dot" aria-hidden="true" />
                  可手搓 / HANDBUILDABLE
                </span>
              </div>
              <div className="home-hero__art-stage">
                <DuckHero className="home-hero__art" />
              </div>
              <div className="home-hero__art-foot">
                <span>15 SERVOS · 14 RL JOINTS</span>
                <span>25 CM · &lt; 800 G</span>
              </div>
            </div>
            <span className="home-hero__sticker home-hero__sticker--top">
              <span className="home-hero__sticker-star" aria-hidden="true">✦</span> 中文资料最全的路线
            </span>
            <span className="home-hero__sticker home-hero__sticker--bottom">
              <span>
                <small>RECOMMENDED</small>
                飞特 HD-1910 复刻
                <b>¥2,969 起</b>
              </span>
            </span>
            <span className="home-hero__hand-note" aria-hidden="true">
              先看懂，再下单
              <svg viewBox="0 0 78 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
                <path d="M74 6C56 4 34 8 17 21" />
                <path d="M26 12L16 22l14 4" />
              </svg>
            </span>
          </div>
        </div>
        <div className="ticker home-hero__ticker" aria-hidden="true">
          <div className="ticker__track">
            {[...TICKER, ...TICKER].map((item, index) => (
              <span className="ticker__item" key={`${item}-${index}`}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- WHAT IS IT ---------------- */}
      <section className="section home-what" id="what" aria-labelledby="what-title">
        <div className="container">
          <div className="home-what__grid">
            <div className="home-what__copy reveal">
              <p className="eyebrow">
                <span className="eyebrow__num">01</span> WHAT IS IT
              </p>
              <h2 className="display display--lg" id="what-title">
                它不是玩具。
                <br />
                是一只靠<strong>强化学习</strong>
                <br />
                学会走路的机器人。
              </h2>
              <p className="lede">
                MicroDuck 由 Pollen Robotics 与 Hugging Face 推出：约 25 cm 高、800 g 以下，15 个舵机、摄像头、8×8 ToF、可抓取物品的喙。
                它会走、坐、蹲、摔倒后起身、前滚翻、踢球、捡东西，甚至轮滑。
              </p>
              <p className="home-what__body">
                每项行为都是一套在 MuJoCo 里训练的神经网络策略，导出成 ONNX，在机载的 50 Hz 控制环里运行——14 个关节连续输出目标位置，
                靠高频微调保持平衡。你手搓的不是一个“遥控玩具”，而是一台微型具身智能机器。
              </p>
              <div className="notice notice--info home-what__notice">
                <span className="notice__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v6M12 7.5v.5" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <strong>先说清楚：官方没有发布完整整机 BOM 与可编辑 CAD。</strong>
                  目前开源得最完整的是软件与 RPI Robot HAT；机械、IMU 板与整机 BOM 来自社区复刻和逆向。所以这不是“照着官方说明书拼乐高”，
                  而是一次有资料支撑的动手复刻。
                </div>
              </div>
            </div>

            <div className="jointmap-card reveal" aria-label="MicroDuck 舵机 ID 与关节地图">
              <div className="jointmap-card__head">
                <div>
                  <p className="mono jointmap-card__kicker">JOINT MAP / 舵机 ID 地图</p>
                  <h3>15 个舵机，一张图记住</h3>
                </div>
                <span className="pill pill--yellow">50 Hz</span>
              </div>

              <div className="jointmap">
                <div className="jointmap__section jointmap__head-row">
                  <span className="jointmap__label">HEAD / NECK / BEAK</span>
                  <div className="jointmap__joints jointmap__joints--head">
                    {JOINT_MAP.head.map((joint) => (
                      <div className={`joint-chip${joint.extra ? ' joint-chip--extra' : ''}`} key={joint.id}>
                        <span className="joint-chip__id">{joint.id}</span>
                        <span className="joint-chip__name">{joint.name}</span>
                        <span className="joint-chip__en">{joint.en}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="jointmap__lower">
                  <div className="jointmap__leg">
                    <div className="jointmap__leg-head">
                      <span>左腿</span>
                      <span className="mono">20–24</span>
                    </div>
                    {JOINT_MAP.left.map((joint) => (
                      <div className="joint-row" key={joint.id}>
                        <span className="joint-row__id">{joint.id}</span>
                        <span className="joint-row__name">{joint.name}</span>
                        <span className="joint-row__en">{joint.en}</span>
                      </div>
                    ))}
                  </div>

                  <div className="jointmap__bus">
                    <span className="jointmap__bus-line" aria-hidden="true" />
                    <div className="jointmap__bus-node">
                      <span className="mono">IMU</span>
                      <strong>200</strong>
                      <small>总线 IMU 板</small>
                    </div>
                    <div className="jointmap__bus-node jointmap__bus-node--plain">
                      <span className="mono">BUS</span>
                      <strong>1 Mbps</strong>
                      <small>TTL 半双工</small>
                    </div>
                    <span className="jointmap__bus-line" aria-hidden="true" />
                  </div>

                  <div className="jointmap__leg">
                    <div className="jointmap__leg-head">
                      <span>右腿</span>
                      <span className="mono">10–14</span>
                    </div>
                    {JOINT_MAP.right.map((joint) => (
                      <div className="joint-row" key={joint.id}>
                        <span className="joint-row__id">{joint.id}</span>
                        <span className="joint-row__name">{joint.name}</span>
                        <span className="joint-row__en">{joint.en}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="jointmap-card__legend">
                <span>
                  <i className="legend-dot legend-dot--rl" aria-hidden="true" /> 参与 RL 策略：14 个关节
                </span>
                <span>
                  <i className="legend-dot legend-dot--extra" aria-hidden="true" /> 嘴 34：不参与策略，由上层控制
                </span>
              </div>
            </div>
          </div>

          <div className="what-features">
            {FEATURES.map((feature) => (
              <article className={`feature-card feature-card--${feature.tone} reveal`} key={feature.big + feature.unit}>
                <div className="feature-card__big">
                  {feature.big}
                  <span>{feature.unit}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- ROUTES ---------------- */}
      <section className="section home-routes" id="routes" aria-labelledby="routes-title">
        <div className="container">
          <div className="section-head">
            <div className="reveal">
              <p className="eyebrow">
                <span className="eyebrow__num">02</span> CHOOSE YOUR ROUTE
              </p>
              <h2 className="display display--lg" id="routes-title">
                三条路，
                <br />
                先选一条走。
              </h2>
            </div>
            <div className="section-head__side reveal">
              <p>
                本手册主线是<strong>飞特 HD-1910 复刻</strong>：中文资料最全、已有多台实机验证，适合第一次手搓。
                另外两条分别给“想要官方原版”和“不想画 PCB”的人；代价都写在卡片里。
              </p>
              <a className="btn btn--dark" href="#/routes?focus=quiz">
                30 秒选路线 <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <div className="route-grid">
            {routes.slice(0, 3).map((route, index) => (
              <article
                className={`route-card route-card--${route.accent || ['yellow', 'teal', 'orange'][index % 3]}${
                  route.recommended ? ' is-recommended' : ''
                } reveal`}
                key={route.id}
              >
                <div className="route-card__top">
                  <span className="route-card__index mono">0{index + 1}</span>
                  <div className="route-card__badges">
                    {route.recommended && <span className="pill pill--ink">推荐给新手</span>}
                    {route.badge && <span className="pill pill--soft">{route.badge}</span>}
                  </div>
                </div>
                <h3 className="route-card__name">{route.name}</h3>
                <p className="route-card__en mono">{route.en}</p>
                <div className="route-card__cost">
                  <strong>{route.cost}</strong>
                  <span>{route.costNote}</span>
                </div>
                <p className="route-card__summary">{route.summary}</p>
                <dl className="route-card__meta">
                  <div>
                    <dt>周期</dt>
                    <dd>{route.time}</dd>
                  </div>
                  <div>
                    <dt>难度</dt>
                    <dd>
                      <Dots value={route.difficulty} /> {route.difficultyLabel}
                    </dd>
                  </div>
                </dl>
                <p className="route-card__best">
                  <span className="mono">适合</span>
                  {route.bestFor}
                </p>
                <a className="route-card__link" href="#/routes">
                  看完整对比与真实代价 <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>

          <div className="other-options reveal">
            <div className="other-options__lead">
              <p className="eyebrow eyebrow--plain">OTHER WAYS</p>
              <h3>不一定非要手搓。</h3>
              <p>只想先有一只、先试试手感，或者先观望？这三条路更省时间。</p>
            </div>
            <div className="other-options__links">
              <a href="https://store.pollen-robotics.com/products/microduck" target="_blank" rel="noreferrer noopener">
                <span className="mono">01 / BUY</span>
                <strong>官方成品</strong>
                <small>$399 预购价（不含税运，以官网为准）↗</small>
              </a>
              <a href="https://huggingface.co/spaces/pollen-robotics/microduck-simulator" target="_blank" rel="noreferrer noopener">
                <span className="mono">02 / SIM</span>
                <strong>浏览器仿真</strong>
                <small>免费，先看它怎么走 ↗</small>
              </a>
              <a href="#/resources">
                <span className="mono">03 / READ</span>
                <strong>更多路线与资料</strong>
                <small>Fanduck、S288、官方仓库 →</small>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- ROADMAP ---------------- */}
      <section className="section section--ink home-roadmap" id="roadmap" aria-labelledby="roadmap-title">
        <div className="container">
          <div className="roadmap-head">
            <div className="reveal">
              <p className="eyebrow eyebrow--on-dark">
                <span className="eyebrow__num">03</span> THE BUILD
              </p>
              <h2 className="display display--lg" id="roadmap-title">
                从 00 到 08，
                <br />
                一步一步来。
              </h2>
              <p className="lede home-roadmap__lede">
                九个阶段，从“先看懂”到“从走到活”。每个阶段都给了时间、花费、完成标志和最容易翻车的地方；
                勾选进度会保存在你这台浏览器里。
              </p>
            </div>
            <div className="roadmap-progress reveal">
              <div className="roadmap-progress__top">
                <span className="mono">YOUR PROGRESS</span>
                <span className="roadmap-progress__count">
                  {completed}
                  <small> / {total} 步</small>
                </span>
              </div>
              <div className="roadmap-progress__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent} aria-label="搭建进度">
                <span style={{ width: `${percent}%` }} />
              </div>
              <p className="roadmap-progress__note">
                {completed === 0
                  ? '还没开始？先花 30 分钟看完第 00 阶段，再决定要不要下单。'
                  : completed === total
                    ? '全部完成。接下来，去录一段属于你的鸭子动作吧。'
                    : `已完成 ${percent}%。${nextPhaseData ? `下一步：第 ${nextPhaseData.num} 阶段 · ${nextPhaseData.title}` : ''}`}
              </p>
              <a className="btn btn--primary" href={nextPhaseData ? `#/guide?focus=phase-${nextPhaseData.id}` : '#/guide'}>
                {nextLabel} <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <ol className="phase-grid">
            {guidePhases.map((phase) => {
              const state = phaseProgress(phase.id)
              const pct = state.total ? (state.done / state.total) * 100 : 0
              return (
                <li key={phase.id}>
                  <a
                    className={`phase-tile reveal${state.complete ? ' is-done' : ''}`}
                    href={`#/guide?focus=phase-${phase.id}`}
                    aria-label={`第 ${phase.num} 阶段 ${phase.title}，${state.done}/${state.total} 步已完成`}
                  >
                    <div className="phase-tile__top">
                      <span className="phase-tile__num">{phase.num}</span>
                      <span className="phase-tile__time">{phase.time}</span>
                    </div>
                    <h3>{phase.title}</h3>
                    <p className="phase-tile__en mono">{phase.en}</p>
                    <div className="phase-tile__foot">
                      <span>{phase.steps.length} 步</span>
                      <span>{state.complete ? '已完成 ✓' : state.done ? `${state.done}/${state.total}` : '未开始'}</span>
                    </div>
                    <span className="phase-tile__bar" aria-hidden="true">
                      <span style={{ width: `${pct}%` }} />
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>

          <div className="roadmap-cta reveal">
            <a className="btn btn--primary btn--lg" href="#/guide">
              打开完整手搓步骤 <span className="btn__arrow" aria-hidden="true">→</span>
            </a>
            <span className="roadmap-cta__note">可以打印 / 存成 PDF，边做边勾。</span>
          </div>
        </div>
      </section>

      {/* ---------------- COST & TRUTH ---------------- */}
      <section className="section home-cost" id="cost" aria-labelledby="cost-title">
        <div className="container">
          <div className="section-head">
            <div className="reveal">
              <p className="eyebrow">
                <span className="eyebrow__num">04</span> THE MONEY &amp; THE TRUTH
              </p>
              <h2 className="display display--lg" id="cost-title">
                钱花在哪，
                <br />
                坑就在哪。
              </h2>
            </div>
            <div className="section-head__side reveal">
              <p>
                飞特版 BOM 原表合计 <strong>¥2,969.23</strong>（2026-11-02 采购记录）。把构成拆开看，你会发现钱几乎都压在舵机上，
                而真正容易漏掉的是工具、充电器、运费和返工。
              </p>
              <a className="btn btn--dark" href="#/bom">
                打开会算账的采购清单 <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <div className="cost-grid">
            <div className="cost-card reveal">
              <div className="cost-card__head">
                <div>
                  <p className="mono">FEETECH BUILD / BOM 2026-11-02</p>
                  <h3>一套“能装起来”的钱</h3>
                </div>
                <span className="pill pill--soft">原表合计</span>
              </div>
              <div className="cost-card__total">
                <strong>{formatCNY(totalBom)}</strong>
                <span>含 33 项打印件 ¥139 与手柄 ¥72</span>
              </div>
              <div className="cost-bar" role="img" aria-label={`BOM 构成：${breakdown.map((item) => `${item.label} ${item.value} 元`).join('，')}`}>
                {breakdown.map((item) => (
                  <span
                    key={item.label}
                    style={{ width: `${(item.value / totalBom) * 100}%`, background: item.color }}
                    title={`${item.label} ${formatCNY(item.value)}`}
                  />
                ))}
              </div>
              <ul className="cost-legend">
                {breakdown.map((item) => (
                  <li key={item.label}>
                    <i style={{ background: item.color }} aria-hidden="true" />
                    <span className="cost-legend__label">{item.label}</span>
                    <span className="cost-legend__value">{formatCNY(item.value)}</span>
                    <span className="cost-legend__pct">{((item.value / totalBom) * 100).toFixed(1)}%</span>
                  </li>
                ))}
              </ul>
              <div className="cost-card__callout">
                <span className="cost-card__big">{topPercent}%</span>
                <p>
                  的钱花在 <strong>{topShare.label}</strong> 上。单颗 HD-1910 约 ¥120，15 颗就是 ¥1,800——这也是为什么“手搓不一定比买成品便宜”。
                </p>
              </div>
              <p className="cost-card__foot">
                不含：NP-F550 充电器、螺纹胶、工具、运费、补件与 3D 打印机。价格与链接是 2026-11 快照，下单前以原表为准。
              </p>
            </div>

            <div className="truths">
              {TRUTHS.map((item) => (
                <article className="truth reveal" key={item.k}>
                  <span className="truth__k mono">{item.k}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
              <div className="notice notice--warn reveal">
                <span className="notice__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 3l9 16H3L12 3z" strokeLinejoin="round" />
                    <path d="M12 9v5M12 17v.5" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <strong>读完再上电：</strong>锂电不过充过放、舵机不堵转、手指远离连杆、摔倒先卸力。
                  <a className="text-link" href="#/pitfalls?focus=safety" style={{ marginLeft: 6 }}>
                    安全红线 →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- PITFALLS ---------------- */}
      <section className="section home-pitfalls" id="pitfalls" aria-labelledby="pitfalls-title">
        <div className="container">
          <div className="section-head">
            <div className="reveal">
              <p className="eyebrow">
                <span className="eyebrow__num">05</span> DON&apos;T PANIC
              </p>
              <h2 className="display display--lg" id="pitfalls-title">
                新手最常翻的，
                <br />
                不是代码。
              </h2>
            </div>
            <div className="section-head__side reveal">
              <p>
                是买错型号、舵机撞号、线序按排列硬插、标定跳过、急停按成关机。翻车不可怕，先学会照着症状查。
              </p>
              <a className="btn btn--dark" href="#/pitfalls">
                打开翻车急救 <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <div className="pitfall-grid">
            {pitfallCards.map((item, index) => {
              const problem = item.symptom || item.body || item.cause || ''
              const fix = item.fix || item.solution || ''
              return (
                <article className="pitfall-card reveal" key={item.id || item.title || index}>
                  <div className="pitfall-card__top">
                    <span className="pitfall-card__index mono">0{index + 1}</span>
                    <span className="pill pill--soft">{item.category || '常见坑'}</span>
                  </div>
                  <h3>{item.title}</h3>
                  {problem && <p className="pitfall-card__symptom">{problem}</p>}
                  {fix && (
                    <p className="pitfall-card__fix">
                      <span className="mono">怎么破</span>
                      {fix}
                    </p>
                  )}
                </article>
              )
            })}
          </div>

          <div className="home-pitfalls__foot reveal">
            <p>
              <span className="serif-accent">“第一次成功之前，先学会怎么安全地失败。”</span>
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <a className="btn btn--ghost" href="#/pitfalls">
                按症状查翻车急救
              </a>
              <a className="btn btn--primary" href="#/guide">
                直接开始第 00 阶段 <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
