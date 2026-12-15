import { useEffect, useRef, useState } from 'react'
import {
  ACCOUNTED,
  CHECKLIST,
  CHART_GROUPS,
  DATA_CHECKS,
  DATA_OK,
  DEFAULT_CHECKED,
  DEFAULT_PRINT_DONE,
  EXTERNAL_NOTES,
  GROUP_MAP,
  HIDDEN_COSTS,
  ORIGINAL_TOTAL,
  ORIGINAL_TOTAL_CENTS,
  ORIGINAL_TOTAL_FORMULA,
  ORIGINAL_TOTAL_STATED_CENTS,
  PRINT_FILTERS,
  PRINT_NOTES,
  PRINT_SET_CENTS,
  PRINT_TAGS,
  PRINTS,
  PURCHASED,
  PURCHASED_GROUPS,
  PURCHASED_TOTAL_CENTS,
  RESERVE,
  RESERVE_GUIDE,
  ROUTE_COMPARE,
  SELF_CHECK_LABELS,
  SHARED_LINK_BY_NO,
  SOURCE,
  STORAGE_KEY,
  TOTALS_RECONCILE,
  computeSubtotalCents,
  formatAmount,
  formatShare,
  formatYuan,
  formatYuanCompact,
  platformOf,
  toCents,
} from '../data/bom.js'
import '../styles/bom.css'

const TAB_KEYS = ['purchased', 'prints', 'hidden']

const TABS = [
  { key: 'purchased', label: '外购件', count: PURCHASED.length },
  { key: 'prints', label: '打印件', count: PRINTS.length },
  { key: 'hidden', label: '隐藏成本与易漏项', count: null },
]

const PRINT_FILTER_COUNTS = Object.fromEntries(
  PRINT_FILTERS.map((filter) => [
    filter.key,
    filter.key === 'all'
      ? PRINTS.length
      : PRINTS.filter((item) => item.tags.includes(filter.key)).length,
  ]),
)

const pad2 = (value) => String(value).padStart(2, '0')

const formatRange = ([low, high]) => `¥${low}–${high}`

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function scrollToId(id) {
  if (typeof document === 'undefined') return
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
}

function clampReserve(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return RESERVE.default
  const stepped = Math.round(number / RESERVE.step) * RESERVE.step
  return Math.min(RESERVE.max, Math.max(RESERVE.min, stepped))
}

function readStoredState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return parsed
  } catch {
    return null
  }
}

function buildInitialState() {
  const stored = readStoredState() || {}
  const checked = {}
  PURCHASED.forEach((item) => {
    checked[item.id] =
      typeof stored.checked?.[item.id] === 'boolean' ? stored.checked[item.id] : true
  })
  const printDone = {}
  PRINTS.forEach((item) => {
    printDone[item.id] =
      typeof stored.printDone?.[item.id] === 'boolean' ? stored.printDone[item.id] : true
  })
  const printsOn = typeof stored.printsOn === 'boolean' ? stored.printsOn : true
  const reserve =
    stored.reserve != null && Number.isFinite(Number(stored.reserve))
      ? clampReserve(stored.reserve)
      : RESERVE.default
  return { checked, printDone, printsOn, reserve }
}

function initialTabFromQuery(query) {
  const tab = query?.get?.('tab')
  if (TAB_KEYS.includes(tab)) return tab
  const focus = query?.get?.('focus') || ''
  if (focus === 'hidden-costs' || focus === 'hidden') return 'hidden'
  if (focus === 'prints') return 'prints'
  return 'purchased'
}

function reserveHint(reserve) {
  if (reserve <= 0) return '没留缓冲：充电器、螺纹胶、工具、运费都要另算。'
  if (reserve < 150) return '缓冲偏紧：只够充电器、螺纹胶和一点运费；工具和补件容易超。'
  if (reserve < 300) return '基本够用：覆盖充电器、螺纹胶、基础工具和运费 / 补件；焊接工具可能还不够。'
  if (reserve <= 450) return '比较稳妥：覆盖充电器、螺纹胶、工具、运费 / 补件，或把焊接工具一起补上。'
  return '缓冲充足：连焊接工具或打印返工都能覆盖；用不完就留着买耗材。'
}

function CheckMark() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.2 8.4l3.1 3.1 6.5-7" />
    </svg>
  )
}

function WarnIcon() {
  return (
    <span className="notice__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 3l9 16H3L12 3z" strokeLinejoin="round" />
        <path d="M12 9v5M12 17v.5" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export default function BomPage({ query }) {
  const initial = useRef(null)
  if (initial.current === null) initial.current = buildInitialState()

  const [checked, setChecked] = useState(initial.current.checked)
  const [printDone, setPrintDone] = useState(initial.current.printDone)
  const [printsOn, setPrintsOn] = useState(initial.current.printsOn)
  const [reserve, setReserve] = useState(initial.current.reserve)
  const [tab, setTab] = useState(() => initialTabFromQuery(query))
  const [filter, setFilter] = useState('all')
  const tabRefs = useRef({})

  // 深链：?tab=prints / ?tab=hidden 或 ?focus=hidden-costs
  useEffect(() => {
    const nextTab = query?.get?.('tab')
    const focus = query?.get?.('focus') || ''
    if (TAB_KEYS.includes(nextTab)) {
      setTab(nextTab)
      setFilter('all')
    } else if (focus === 'hidden-costs' || focus === 'hidden') {
      setTab('hidden')
      setFilter('all')
    }
  }, [query])

  // 持久化：勾选、打印进度、整套开关、预留金。
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ v: 1, checked, printDone, printsOn, reserve }),
      )
    } catch {
      // localStorage 不可用（隐私模式 / 被禁用）时不影响页面使用，只是不持久化。
    }
  }, [checked, printDone, printsOn, reserve])

  // ---------- 金额与进度（全部由数据推导） ----------
  const checkedCount = PURCHASED.reduce((count, item) => count + (checked[item.id] ? 1 : 0), 0)
  const printDoneCount = PRINTS.reduce((count, item) => count + (printDone[item.id] ? 1 : 0), 0)
  const subtotalCents = computeSubtotalCents(checked, printsOn)
  const remainingCents = Math.max(0, ORIGINAL_TOTAL_CENTS - subtotalCents)
  const reserveCents = toCents(reserve)
  const realBudgetCents = subtotalCents + reserveCents
  const progressDone = checkedCount + (printsOn ? 1 : 0)
  const progressTotal = PURCHASED.length + 1
  const progressPct = (progressDone / progressTotal) * 100
  const reserveSuggestion = {
    low: Math.round((ORIGINAL_TOTAL * 0.05) / 10) * 10,
    high: Math.round((ORIGINAL_TOTAL * 0.15) / 10) * 10,
  }
  const allGood = DATA_OK && TOTALS_RECONCILE

  // ---------- 筛选与勾选范围 ----------
  const purchasedVisible =
    filter === 'all' ? PURCHASED : PURCHASED.filter((item) => item.group === filter)
  const printsVisible =
    filter === 'all' ? PRINTS : PRINTS.filter((item) => item.tags.includes(filter))

  const visiblePurchasedTotalCents = purchasedVisible.reduce((sum, item) => sum + item.totalCents, 0)
  const visiblePurchasedChecked = purchasedVisible.filter((item) => checked[item.id])
  const visiblePurchasedCheckedCents = visiblePurchasedChecked.reduce(
    (sum, item) => sum + item.totalCents,
    0,
  )
  const allVisiblePurchasedChecked =
    purchasedVisible.length > 0 && visiblePurchasedChecked.length === purchasedVisible.length
  const noneVisiblePurchasedChecked = visiblePurchasedChecked.length === 0

  const visiblePrintDoneCount = printsVisible.filter((item) => printDone[item.id]).length
  const allVisiblePrintDone =
    printsVisible.length > 0 && visiblePrintDoneCount === printsVisible.length
  const noneVisiblePrintDone = visiblePrintDoneCount === 0

  const setVisiblePurchased = (value) => {
    setChecked((prev) => {
      const next = { ...prev }
      purchasedVisible.forEach((item) => {
        next[item.id] = value
      })
      return next
    })
  }

  const setVisiblePrintDone = (value) => {
    setPrintDone((prev) => {
      const next = { ...prev }
      printsVisible.forEach((item) => {
        next[item.id] = value
      })
      return next
    })
  }

  const togglePurchased = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  const togglePrint = (id) => setPrintDone((prev) => ({ ...prev, [id]: !prev[id] }))

  const switchTab = (nextTab) => {
    setTab(nextTab)
    setFilter('all')
  }

  const focusTabAndScroll = (nextTab) => {
    requestAnimationFrame(() => {
      tabRefs.current[nextTab]?.focus({ preventScroll: true })
      scrollToId('bom-list')
    })
  }

  const jumpToGroup = (groupKey) => {
    if (groupKey === 'prints') {
      setTab('prints')
      setFilter('all')
      focusTabAndScroll('prints')
    } else {
      setTab('purchased')
      setFilter(groupKey)
      focusTabAndScroll('purchased')
    }
  }

  const goHidden = () => {
    setTab('hidden')
    setFilter('all')
    focusTabAndScroll('hidden')
  }

  const resetAll = () => {
    setChecked({ ...DEFAULT_CHECKED })
    setPrintDone({ ...DEFAULT_PRINT_DONE })
    setPrintsOn(true)
    setReserve(RESERVE.default)
  }

  const onTabKeyDown = (event, index) => {
    let nextIndex = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = TABS.length - 1
    if (nextIndex == null) return
    event.preventDefault()
    const next = TABS[nextIndex]
    switchTab(next.key)
    tabRefs.current[next.key]?.focus()
  }

  const purchasedFilterChips = [
    { key: 'all', label: '全部', count: PURCHASED.length, title: '全部外购件' },
    ...PURCHASED_GROUPS.map((group) => ({
      key: group.key,
      label: group.chip,
      count: GROUP_MAP[group.key].count,
      title: `${group.label} · ${group.count} 项 · ${formatYuan(GROUP_MAP[group.key].amountCents)}`,
    })),
  ]

  const stackAria = `原表合计 ${formatYuan(ORIGINAL_TOTAL_CENTS)} 的构成：${CHART_GROUPS.map(
    (group) => `${group.label} ${formatYuan(group.amountCents)}（${formatShare(group.share)}）`,
  ).join('，')}`

  const boughtWithoutServo = PURCHASED_TOTAL_CENTS - GROUP_MAP.servo.amountCents

  return (
    <div className="bom-page">
      {/* ================= PAGE HEAD ================= */}
      <header className="page-head bom-head">
        <div className="container">
          <nav className="crumbs" aria-label="面包屑">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">采购清单</span>
          </nav>
          <div className="bom-head__grid">
            <div className="bom-head__copy">
              <p className="eyebrow">
                <span className="eyebrow__num">03</span> BILL OF MATERIALS
              </p>
              <h1 className="page-title">
                采购清单
                <span className="bom-head__dot" aria-hidden="true">
                  。
                </span>
              </h1>
              <p className="page-lead">
                这是 {SOURCE.version} 飞特版装配 BOM 的逐行转录：
                <strong>
                  {PRINTS.length} 项打印件、{PURCHASED.length} 项外购件，原表合计{' '}
                  {formatYuan(ORIGINAL_TOTAL_CENTS)}
                </strong>
                。价格是原表保存的采购记录，不是实时报价；勾掉还没买的，再加一笔预留金，就是你开工时真正要准备的预算。
              </p>
              <div className="bom-head__meta">
                <span className="pill pill--yellow">飞特 HD-1910 版</span>
                <span className="pill">原表 {SOURCE.version}</span>
                <span className="pill">
                  {PURCHASED.length} 外购 + {PRINTS.length} 打印
                </span>
                <span className="pill pill--teal">核对 {SOURCE.verifiedAt}</span>
              </div>
              <div className="bom-head__actions">
                <a className="btn btn--dark" href={SOURCE.readme} target="_blank" rel="noreferrer noopener">
                  在线原表 <span aria-hidden="true">↗</span>
                </a>
                <a
                  className="btn btn--ghost"
                  href={encodeURI(SOURCE.excelUrl)}
                  target="_blank"
                  rel="noreferrer noopener"
                  download={SOURCE.excelName}
                >
                  下载 Excel <span aria-hidden="true">↓</span>
                </a>
                <button type="button" className="btn btn--primary" onClick={() => scrollToId('bom-list')}>
                  开始勾清单 <span aria-hidden="true">↓</span>
                </button>
              </div>
            </div>

            <aside className="bom-snapshot" aria-label="原表快照">
              <div className="bom-snapshot__top">
                <span className="bom-snapshot__k">原表快照</span>
                <span className="bom-snapshot__en mono">PRICE SNAPSHOT</span>
              </div>
              <dl className="bom-snapshot__list">
                <div>
                  <dt>原表版本</dt>
                  <dd>{SOURCE.version} · 飞特 HD-1910 版</dd>
                </div>
                <div>
                  <dt>外购件</dt>
                  <dd>
                    {PURCHASED.length} 项 · {formatYuan(PURCHASED_TOTAL_CENTS)}
                  </dd>
                </div>
                <div>
                  <dt>打印件</dt>
                  <dd>
                    {PRINTS.length} 项 · 整套 {formatYuan(PRINT_SET_CENTS)}
                  </dd>
                </div>
              </dl>
              <div className="bom-snapshot__total">
                <span>原表合计</span>
                <strong>{formatYuan(ORIGINAL_TOTAL_CENTS)}</strong>
              </div>
              <div className="bom-snapshot__foot">
                <span className={`bom-stamp${allGood ? '' : ' is-bad'}`}>
                  {allGood ? '逐行复算一致' : '核对未通过'}
                </span>
                <span className="bom-snapshot__date">
                  转写核对
                  <br />
                  {SOURCE.verifiedAt}
                </span>
              </div>
              <p className="bom-snapshot__disclaimer">
                价格是原表保存的采购记录，不是实时报价；原表链接可能失效。
              </p>
            </aside>
          </div>
        </div>
      </header>

      {/* ================= A. BUDGET BOARD ================= */}
      <section className="bom-budget" id="budget" aria-labelledby="bom-budget-title">
        <div className="container">
          <div className="bom-board">
            <div className="bom-board__head">
              <div>
                <p className="eyebrow eyebrow--on-dark">
                  <span className="eyebrow__num">A</span> BUDGET BOARD / 预算总览
                </p>
                <h2 className="bom-board__title" id="bom-budget-title">
                  先算总账，再点清单。
                </h2>
              </div>
              <p className="bom-board__hint">
                原表合计是起点；“已备齐小计”跟着勾选走；“现实预算”再留一笔缓冲。预留金不是原表数据，可以自己调。
              </p>
            </div>

            <div className="bom-board__grid">
              <div className="bom-stat bom-stat--base">
                <p className="bom-stat__k">
                  原表合计 <span className="bom-stat__tag">{SOURCE.version}</span>
                </p>
                <p className="bom-stat__v">
                  <span className="bom-stat__cur" aria-hidden="true">
                    ¥
                  </span>
                  {formatAmount(ORIGINAL_TOTAL_CENTS)}
                </p>
                <p className="bom-stat__note">
                  {PURCHASED.length} 项外购件 {formatYuan(PURCHASED_TOTAL_CENTS)} + 整套打印件{' '}
                  {formatYuan(PRINT_SET_CENTS)}。原表 {ORIGINAL_TOTAL_FORMULA}。
                </p>
              </div>

              <div className="bom-stat bom-stat--checked">
                <p className="bom-stat__k">
                  已备齐小计 <span className="bom-stat__tag bom-stat__tag--live">随勾选变化</span>
                </p>
                <p className="bom-stat__v">
                  <span className="bom-stat__cur" aria-hidden="true">
                    ¥
                  </span>
                  {formatAmount(subtotalCents)}
                </p>
                <div
                  className="bom-progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={progressTotal}
                  aria-valuenow={progressDone}
                  aria-valuetext={`已备齐 ${checkedCount} / ${PURCHASED.length} 项外购件；整套打印件${
                    printsOn ? '已计入' : '未计入'
                  }`}
                  aria-label="已备齐进度"
                >
                  <span style={{ width: `${progressPct}%` }} />
                </div>
                <p className="bom-stat__note">
                  已勾选 <strong>{checkedCount}</strong> / {PURCHASED.length} 项外购件 · 整套打印件
                  {printsOn ? '已计入' : '未计入'} ·{' '}
                  {remainingCents === 0 ? '已覆盖原表全部条目' : <>未备齐 {formatYuan(remainingCents)}</>}
                </p>
              </div>

              <div className="bom-stat bom-stat--real">
                <p className="bom-stat__k">
                  现实预算 <span className="bom-stat__tag bom-stat__tag--orange">= 已备齐 + 预留金</span>
                </p>
                <p className="bom-stat__v">
                  <span className="bom-stat__cur" aria-hidden="true">
                    ¥
                  </span>
                  {formatAmount(realBudgetCents)}
                </p>
                <p className="bom-stat__formula">
                  = 已备齐 {formatYuan(subtotalCents)} + 预留金 {formatYuanCompact(reserveCents)}
                </p>

                <div className="bom-reserve">
                  <div className="bom-reserve__head">
                    <label className="bom-reserve__label" htmlFor="bom-reserve-range">
                      预留金（可调）
                    </label>
                    <output className="bom-reserve__out" htmlFor="bom-reserve-range">
                      {formatYuanCompact(reserveCents)}
                    </output>
                  </div>
                  <input
                    id="bom-reserve-range"
                    className="bom-range"
                    type="range"
                    min={RESERVE.min}
                    max={RESERVE.max}
                    step={RESERVE.step}
                    value={reserve}
                    onChange={(event) => setReserve(clampReserve(event.target.value))}
                    aria-valuetext={`预留金 ${reserve} 元`}
                    aria-describedby="bom-reserve-help"
                    style={{
                      '--bom-fill': `${((reserve - RESERVE.min) / (RESERVE.max - RESERVE.min)) * 100}%`,
                    }}
                  />
                  <div className="bom-reserve__presets" role="group" aria-label="预留金快捷档位">
                    {RESERVE.presets.map((value) => (
                      <button
                        key={value}
                        type="button"
                        className="bom-reserve__preset"
                        aria-pressed={reserve === value}
                        onClick={() => setReserve(value)}
                      >
                        {value === 0 ? '¥0' : `¥${value}`}
                      </button>
                    ))}
                  </div>
                  <p className="bom-reserve__hint" id="bom-reserve-help">
                    {reserveHint(reserve)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bom-board__foot">
              <p>
                <strong>预留金不是原表数据。</strong>它覆盖原表没列的充电器、螺纹胶、工具、运费与补件；按经验区间估算，建议留原表合计的
                5%–15%（约 {formatYuanCompact(toCents(reserveSuggestion.low))}–
                {formatYuanCompact(toCents(reserveSuggestion.high))}）。
              </p>
              <div className="bom-board__foot-actions">
                <button type="button" className="bom-textbtn" onClick={goHidden}>
                  看隐藏成本与易漏项 <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  className="bom-textbtn bom-textbtn--quiet"
                  onClick={resetAll}
                  title="恢复全部勾选、整套打印件计入预算、预留金 ¥300"
                >
                  恢复默认
                </button>
              </div>
            </div>
            <p className="bom-sr" role="status" aria-live="polite">
              已备齐小计 {formatYuan(subtotalCents)}；已勾选 {checkedCount} / {PURCHASED.length} 项外购件；整套打印件
              {printsOn ? '已计入' : '未计入'}；现实预算 {formatYuan(realBudgetCents)}。
            </p>
          </div>
        </div>
      </section>

      {/* ================= B. COST COMPOSITION ================= */}
      <section className="bom-comp" aria-labelledby="bom-comp-title">
        <div className="container">
          <div className="bom-sechead">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__num">B</span> COST BREAKDOWN / 成本构成
              </p>
              <h2 className="display display--md" id="bom-comp-title">
                舵机拿走了六成预算。
              </h2>
            </div>
            <p className="bom-sechead__side">
              按原表合计 {formatYuan(ORIGINAL_TOTAL_CENTS)} 拆分，从大到小排列。点任意分类，直接筛出清单里对应的条目。
            </p>
          </div>

          <div className="bom-compcard">
            <div className="bom-compcard__barhead">
              <span className="mono bom-compcard__k">
                原表合计构成 · {formatYuan(ORIGINAL_TOTAL_CENTS)}
              </span>
              <span className="bom-compcard__hint">点下方图例筛选清单 ↓</span>
            </div>
            <div className="bom-stack" role="img" aria-label={stackAria}>
              {CHART_GROUPS.map((group) => (
                <span
                  key={group.key}
                  className={`bom-seg bom-seg--${group.key}`}
                  style={{ flexGrow: group.amountCents }}
                  title={`${group.label}：${formatYuan(group.amountCents)} · ${formatShare(group.share)}`}
                >
                  {group.share >= 0.1 ? (
                    <span
                      className={`bom-seg__label${
                        group.key === 'servo' ? ' bom-seg__label--main' : ' bom-seg__label--minor'
                      }`}
                      aria-hidden="true"
                    >
                      {group.key === 'servo'
                        ? `15 颗舵机 · ${formatYuanCompact(group.amountCents)}`
                        : `${group.short} ${formatYuanCompact(group.amountCents)}`}
                    </span>
                  ) : null}
                </span>
              ))}
            </div>

            <div className="bom-compcard__insight">
              <span className="bom-compcard__big">{formatShare(GROUP_MAP.servo.share)}</span>
              <p>
                <strong>
                  15 颗飞特 HD-1910M 舵机 {formatYuan(GROUP_MAP.servo.amountCents)}
                </strong>
                ，是整机成本的最大头；其余 {PURCHASED.length - 1} 项外购件合计{' '}
                {formatYuan(boughtWithoutServo)}，整套打印件 {formatYuan(PRINT_SET_CENTS)}
                。舵机也是拼团 / 渠道价差最敏感的一项。
              </p>
            </div>

            <div className="bom-legend" role="group" aria-label="按预算分类筛选清单">
              {CHART_GROUPS.map((group) => (
                <button
                  key={group.key}
                  type="button"
                  className="bom-legend__item"
                  onClick={() => jumpToGroup(group.key)}
                  title={`筛选清单：${group.label}（${group.count} 项，${formatYuan(group.amountCents)}）`}
                >
                  <span className="bom-legend__name">
                    <i className={`bom-swatch bom-swatch--${group.key}`} aria-hidden="true" />
                    {group.label}
                  </span>
                  <span className="bom-legend__nums">
                    <strong>{formatYuan(group.amountCents)}</strong>
                    <span>{formatShare(group.share)}</span>
                  </span>
                  <span className="bom-legend__meta">{group.legendMeta}</span>
                </button>
              ))}
            </div>
            <p className="bom-compcard__note">
              百分比四舍五入到 0.1%，合计可能不等于 100%。整套打印件按 {formatYuan(PRINT_SET_CENTS)}{' '}
              计；原表未按件拆分。
            </p>
          </div>
        </div>
      </section>

      {/* ================= C. LINE ITEMS ================= */}
      <section className="bom-list" id="bom-list" aria-labelledby="bom-list-title">
        <div className="container">
          <div className="bom-sechead">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__num">C</span> LINE ITEMS / 逐项清单
              </p>
              <h2 className="display display--md" id="bom-list-title">
                逐项勾，别凭记忆买。
              </h2>
            </div>
            <p className="bom-sechead__side">
              默认全部勾选，已备齐小计 = 原表合计。勾选、整套打印件开关和预留金存在本机浏览器（
              <code>localStorage</code>：<code>{STORAGE_KEY}</code>），不会上传；清浏览器数据会重置。
            </p>
          </div>

          <div className="bom-tabs" role="tablist" aria-label="采购清单分类">
            {TABS.map((item, index) => (
              <button
                key={item.key}
                ref={(el) => {
                  tabRefs.current[item.key] = el
                }}
                type="button"
                role="tab"
                id={`bom-tab-${item.key}`}
                aria-selected={tab === item.key}
                aria-controls={`bom-panel-${item.key}`}
                tabIndex={tab === item.key ? 0 : -1}
                className={`bom-tab${tab === item.key ? ' is-active' : ''}`}
                onClick={() => switchTab(item.key)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <span className="bom-tab__label">{item.label}</span>
                {item.count != null ? <span className="bom-tab__count">{item.count}</span> : null}
              </button>
            ))}
          </div>

          {/* ---------- TAB 1: PURCHASED ---------- */}
          <div
            className="bom-panel"
            role="tabpanel"
            id="bom-panel-purchased"
            aria-labelledby="bom-tab-purchased"
            hidden={tab !== 'purchased'}
          >
              <p className="bom-panel__lead">
                按原表顺序排列，价格单位人民币元。规格为空处不显示、备注为空显示“—”；原表未填的类别 / 数量标注“原表未填”，没有替原表补值。
              </p>

              <div className="bom-toolbar">
                <div className="bom-filters" role="group" aria-label="按预算分组筛选外购件">
                  {purchasedFilterChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      className={`bom-chip${filter === chip.key ? ' is-active' : ''}`}
                      aria-pressed={filter === chip.key}
                      title={chip.title}
                      onClick={() => setFilter(chip.key)}
                    >
                      {chip.label}
                      <span className="bom-chip__n">{chip.count}</span>
                    </button>
                  ))}
                </div>
                <div className="bom-actions">
                  <span className="bom-actions__count">
                    已备齐 <strong>{checkedCount}</strong> / {PURCHASED.length}
                  </span>
                  <button
                    type="button"
                    className="bom-minibtn"
                    onClick={() => setVisiblePurchased(true)}
                    disabled={allVisiblePurchasedChecked}
                    aria-label={
                      filter === 'all'
                        ? `勾选全部 ${PURCHASED.length} 项外购件`
                        : `勾选当前筛选的 ${purchasedVisible.length} 项外购件`
                    }
                    title="只作用于外购件；整套打印件由“打印件”页的开关控制"
                  >
                    {filter === 'all' ? '全部勾选' : `勾选本组 (${purchasedVisible.length})`}
                  </button>
                  <button
                    type="button"
                    className="bom-minibtn"
                    onClick={() => setVisiblePurchased(false)}
                    disabled={noneVisiblePurchasedChecked}
                    aria-label={
                      filter === 'all'
                        ? `取消全部 ${PURCHASED.length} 项外购件的勾选`
                        : `取消当前筛选的 ${purchasedVisible.length} 项外购件的勾选`
                    }
                    title="只作用于外购件；整套打印件由“打印件”页的开关控制"
                  >
                    {filter === 'all' ? '全部取消' : `取消本组 (${purchasedVisible.length})`}
                  </button>
                </div>
              </div>

              <div className="bom-result">
                <span>
                  显示 <strong>{purchasedVisible.length}</strong> / {PURCHASED.length} 项 · 合计{' '}
                  <strong>{formatYuan(visiblePurchasedTotalCents)}</strong>
                </span>
                <span>
                  其中已备齐 <strong>{visiblePurchasedChecked.length}</strong> 项 ·{' '}
                  <strong>{formatYuan(visiblePurchasedCheckedCents)}</strong>
                </span>
              </div>

              <div className="bom-tablecard">
                <table className="bom-table bom-table--buy">
                  <caption className="bom-sr">
                    飞特版外购件清单，共 {PURCHASED.length} 项；可勾选已备齐并按预算分组筛选。
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="bom-th--no">序号</th>
                      <th scope="col" className="bom-th--check">已备齐</th>
                      <th scope="col">名称 / 规格</th>
                      <th scope="col" className="bom-th--num bom-th--qty">数量</th>
                      <th scope="col" className="bom-th--num bom-th--unit">单价</th>
                      <th scope="col" className="bom-th--num bom-th--total">总价</th>
                      <th scope="col" className="bom-th--note">备注</th>
                      <th scope="col" className="bom-th--link">采购入口</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchasedVisible.map((item) => {
                      const done = Boolean(checked[item.id])
                      const shared = SHARED_LINK_BY_NO[item.no]
                      const platform = platformOf(item.url)
                      return (
                        <tr key={item.id} className={`bom-row ${done ? 'is-done' : 'is-todo'}`}>
                          <td className="bom-cell bom-cell--no">
                            <span className="bom-no mono">{pad2(item.no)}</span>
                          </td>
                          <td className="bom-cell bom-cell--check">
                            <label className="bom-check">
                              <input
                                type="checkbox"
                                checked={done}
                                onChange={() => togglePurchased(item.id)}
                                aria-label={`${item.name}：${done ? '取消已备齐' : '标记为已备齐'}`}
                              />
                              <span className="bom-check__box" aria-hidden="true">
                                <CheckMark />
                              </span>
                              <span className={`bom-check__state${done ? ' is-on' : ''}`}>
                                {done ? '已备齐' : '未备齐'}
                              </span>
                            </label>
                          </td>
                          <td className="bom-cell bom-cell--name">
                            <div className="bom-item__title">{item.name}</div>
                            <div className="bom-item__meta">
                              {item.spec ? <span className="bom-item__spec">{item.spec}</span> : null}
                              <span
                                className={`bom-cat${
                                  item.category === '原表未填' ? ' bom-cat--missing' : ''
                                }`}
                              >
                                {item.category === '原表未填'
                                  ? '原表类别未填'
                                  : `原表类别 · ${item.category}`}
                              </span>
                            </div>
                            {item.editorNote ? (
                              <p className="bom-editornote">
                                <span className="bom-editornote__tag">编注</span>
                                {item.editorNote}
                              </p>
                            ) : null}
                          </td>
                          <td className="bom-cell bom-cell--qty">
                            <span className="bom-cell__label">数量</span>
                            <span className="bom-cell__val">
                              {item.qty == null ? (
                                <span className="bom-missing">原表未填</span>
                              ) : (
                                <span className="bom-qty">{item.qtyLabel || item.qty}</span>
                              )}
                            </span>
                          </td>
                          <td className="bom-cell bom-cell--unit">
                            <span className="bom-cell__label">单价</span>
                            <span className="bom-cell__val bom-money">{formatYuan(item.unitCents)}</span>
                          </td>
                          <td className="bom-cell bom-cell--total">
                            <span className="bom-cell__label">总价</span>
                            <span className="bom-cell__val">
                              <strong className="bom-money bom-money--total">
                                {formatYuan(item.totalCents)}
                              </strong>
                            </span>
                          </td>
                          <td className="bom-cell bom-cell--note">
                            <span className="bom-cell__label">备注</span>
                            <span className="bom-cell__val">
                              {item.note ? (
                                <span className="bom-notetag">{item.note}</span>
                              ) : (
                                <span className="bom-empty" title="原表备注为空">
                                  —
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="bom-cell bom-cell--link">
                            <span className="bom-cell__label">采购入口</span>
                            <span className="bom-cell__val bom-linkcell">
                              {item.url ? (
                                <>
                                  <a
                                    className="bom-buy"
                                    href={item.url}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    title="原表链接，可能失效"
                                    aria-label={`原表采购入口：${item.name}（${platform}，新窗口打开；原表链接，可能失效）`}
                                  >
                                    <span>{platform}采购</span>
                                    <span className="bom-buy__arrow" aria-hidden="true">
                                      ↗
                                    </span>
                                  </a>
                                  {shared ? (
                                    <span
                                      className="bom-buy__shared"
                                      title={`与第 ${shared.nos.join('、')} 项共用同一商品 / 链接；下单时按规格选`}
                                    >
                                      同链接 ×{shared.count}
                                    </span>
                                  ) : null}
                                </>
                              ) : (
                                <span className="bom-missing">原表未填</span>
                              )}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="bom-notes">
                <h3 className="bom-notes__title">
                  <span className="mono">NOTES</span> 外购件口径与脚注
                </h3>
                <ul className="bom-notes__list">
                  {EXTERNAL_NOTES.map((note) => (
                    <li key={note.id}>
                      <strong>{note.title}</strong>
                      <p>{note.body}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bom-nextrow">
                <p>
                  还有一笔“打印件整套 {formatYuan(PRINT_SET_CENTS)}”没在这一页；充电器、螺纹胶、工具和运费也不在原表里。
                </p>
                <div className="bom-nextrow__actions">
                  <button
                    type="button"
                    className="bom-minibtn"
                    onClick={() => {
                      switchTab('prints')
                      focusTabAndScroll('prints')
                    }}
                  >
                    看打印件 {PRINTS.length} 项 <span aria-hidden="true">→</span>
                  </button>
                  <button type="button" className="bom-minibtn" onClick={goHidden}>
                    看隐藏成本与易漏项 <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
          </div>

          {/* ---------- TAB 2: PRINTS ---------- */}
          <div
            className="bom-panel"
            role="tabpanel"
            id="bom-panel-prints"
            aria-labelledby="bom-tab-prints"
            hidden={tab !== 'prints'}
          >
              <p className="bom-panel__lead">
                整套价只记录一次，逐项清单用于核对型号、打印进度和特殊工艺；材料、轮滑件与铝合金说明见页脚。
              </p>

              <div className={`bom-setcard${printsOn ? '' : ' is-off'}`}>
                <div className="bom-setcard__main">
                  <p className="bom-setcard__k">
                    <span className="mono">PRINT SET</span> 整套打印件 · 原表 I3:I35
                  </p>
                  <h3 className="bom-setcard__title">
                    {PRINTS.length} 项打印件，整套 <strong>{formatYuan(PRINT_SET_CENTS)}</strong>
                  </h3>
                  <p className="bom-setcard__desc" id="bom-set-hint">
                    原表没有按件拆分价格，也没有提供整套打印件的采购入口；¥139 是整套价格记录。逐项勾选只记录“已打印”进度，金额只由这个开关决定。
                  </p>
                </div>
                <div className="bom-setcard__side">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={printsOn}
                    aria-label="整套打印件 ¥139 计入预算"
                    aria-describedby="bom-set-hint"
                    className={`bom-switch${printsOn ? ' is-on' : ''}`}
                    onClick={() => setPrintsOn((on) => !on)}
                  >
                    <span className="bom-switch__track" aria-hidden="true">
                      <span className="bom-switch__thumb" />
                    </span>
                    <span className="bom-switch__text" aria-hidden="true">
                      {printsOn ? '已计入预算' : '未计入预算'}
                    </span>
                  </button>
                  <p className="bom-setcard__state">
                    {printsOn
                      ? `已备齐小计含 ${formatYuan(PRINT_SET_CENTS)}`
                      : `已备齐小计不含 ${formatYuan(PRINT_SET_CENTS)}`}{' '}
                    · 已打印 {printDoneCount}/{PRINTS.length}
                  </p>
                  <div
                    className="bom-setcard__progress"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={PRINTS.length}
                    aria-valuenow={printDoneCount}
                    aria-label={`打印进度：已打印 ${printDoneCount} / ${PRINTS.length} 项`}
                  >
                    <span style={{ width: `${(printDoneCount / PRINTS.length) * 100}%` }} />
                  </div>
                </div>
              </div>

              <div className="bom-toolbar">
                <div className="bom-filters" role="group" aria-label="按打印标记筛选打印件">
                  {PRINT_FILTERS.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`bom-chip${filter === item.key ? ' is-active' : ''}`}
                      aria-pressed={filter === item.key}
                      onClick={() => setFilter(item.key)}
                    >
                      {item.label}
                      <span className="bom-chip__n">{PRINT_FILTER_COUNTS[item.key]}</span>
                    </button>
                  ))}
                </div>
                <div className="bom-actions">
                  <span className="bom-actions__count">
                    已打印 <strong>{printDoneCount}</strong> / {PRINTS.length}
                  </span>
                  <button
                    type="button"
                    className="bom-minibtn"
                    onClick={() => setVisiblePrintDone(true)}
                    disabled={allVisiblePrintDone}
                    aria-label={
                      filter === 'all'
                        ? `把全部 ${PRINTS.length} 项打印件标记为已打印`
                        : `把当前筛选的 ${printsVisible.length} 项打印件标记为已打印`
                    }
                    title="只记录打印进度，不改变金额；金额由整套开关决定"
                  >
                    {filter === 'all' ? '全部勾选' : `勾选本组 (${printsVisible.length})`}
                  </button>
                  <button
                    type="button"
                    className="bom-minibtn"
                    onClick={() => setVisiblePrintDone(false)}
                    disabled={noneVisiblePrintDone}
                    aria-label={
                      filter === 'all'
                        ? `取消全部 ${PRINTS.length} 项打印件的已打印标记`
                        : `取消当前筛选的 ${printsVisible.length} 项打印件的已打印标记`
                    }
                    title="只记录打印进度，不改变金额；金额由整套开关决定"
                  >
                    {filter === 'all' ? '全部取消' : `取消本组 (${printsVisible.length})`}
                  </button>
                </div>
              </div>

              <div className="bom-result">
                <span>
                  显示 <strong>{printsVisible.length}</strong> / {PRINTS.length} 项 · 其中已打印{' '}
                  <strong>{visiblePrintDoneCount}</strong> 项
                </span>
                <span>
                  整套打印件 <strong>{formatYuan(PRINT_SET_CENTS)}</strong>{' '}
                  {printsOn ? '已计入预算' : '未计入预算'}
                </span>
              </div>

              <div className="bom-tablecard">
                <table className="bom-table bom-table--prints">
                  <caption className="bom-sr">
                    飞特版打印件清单，共 {PRINTS.length} 项；勾选只记录打印进度，金额由整套 ¥139 开关决定。
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="bom-th--no">序号</th>
                      <th scope="col" className="bom-th--check">已打印</th>
                      <th scope="col">名称 / 原文件名 / 标记</th>
                      <th scope="col" className="bom-th--num bom-th--qty">数量</th>
                      <th scope="col" className="bom-th--material">材料（原表）</th>
                      <th scope="col">备注 / 说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printsVisible.map((item) => {
                      const done = Boolean(printDone[item.id])
                      return (
                        <tr key={item.id} className={`bom-row ${done ? 'is-done' : 'is-todo'}`}>
                          <td className="bom-cell bom-cell--no">
                            <span className="bom-no mono">{pad2(item.no)}</span>
                          </td>
                          <td className="bom-cell bom-cell--check">
                            <label className="bom-check">
                              <input
                                type="checkbox"
                                checked={done}
                                onChange={() => togglePrint(item.id)}
                                aria-label={`${item.name}：${done ? '取消已打印' : '标记为已打印'}`}
                              />
                              <span className="bom-check__box" aria-hidden="true">
                                <CheckMark />
                              </span>
                              <span className={`bom-check__state${done ? ' is-on' : ''}`}>
                                {done ? '已打印' : '未打印'}
                              </span>
                            </label>
                          </td>
                          <td className="bom-cell bom-cell--name">
                            <div className="bom-item__title">{item.name}</div>
                            <div className="bom-item__file mono">{item.file}</div>
                            {item.tags.length ? (
                              <div className="bom-tagrow">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className={`bom-tag bom-tag--${tag}`}
                                    title={PRINT_TAGS[tag].hint}
                                  >
                                    {PRINT_TAGS[tag].label}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </td>
                          <td className="bom-cell bom-cell--qty">
                            <span className="bom-cell__label">数量</span>
                            <span className="bom-cell__val bom-qty">{item.qty}</span>
                          </td>
                          <td className="bom-cell bom-cell--material">
                            <span className="bom-cell__label">材料（原表）</span>
                            <span className="bom-cell__val">
                              <span className="bom-material">{item.material}</span>
                            </span>
                          </td>
                          <td className="bom-cell bom-cell--note">
                            <span className="bom-cell__label">备注 / 说明</span>
                            <span className="bom-cell__val">
                              {item.remark ? item.remark : (
                                <span className="bom-empty" title="原表备注为空">
                                  —
                                </span>
                              )}
                              {item.editorNote ? (
                                <span className="bom-editornote">
                                  <span className="bom-editornote__tag">编注</span>
                                  {item.editorNote}
                                </span>
                              ) : null}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="bom-notes">
                <h3 className="bom-notes__title">
                  <span className="mono">NOTES</span> 打印件口径与脚注
                </h3>
                <ul className="bom-notes__list">
                  {PRINT_NOTES.map((note) => (
                    <li key={note.id}>
                      <strong>{note.title}</strong>
                      <p>{note.body}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bom-nextrow">
                <p>
                  打印件之外，还有 {PURCHASED.length} 项外购件、充电器、螺纹胶、工具与运费要一起算。
                </p>
                <div className="bom-nextrow__actions">
                  <button
                    type="button"
                    className="bom-minibtn"
                    onClick={() => {
                      switchTab('purchased')
                      focusTabAndScroll('purchased')
                    }}
                  >
                    回到外购件 {PURCHASED.length} 项 <span aria-hidden="true">→</span>
                  </button>
                  <button type="button" className="bom-minibtn" onClick={goHidden}>
                    看隐藏成本与易漏项 <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
          </div>

          {/* ---------- TAB 3: HIDDEN COSTS & CHECKLIST ---------- */}
          <div
            className="bom-panel"
            role="tabpanel"
            id="bom-panel-hidden"
            aria-labelledby="bom-tab-hidden"
            hidden={tab !== 'hidden'}
          >
              <div id="hidden-costs" className="bom-hidden">
                <div className="bom-hidden__top">
                  <div>
                    <h3 className="bom-h3">原表合计之外，还要准备这些</h3>
                    <p className="bom-panel__lead">
                      下面这些都不在原表 {formatYuan(ORIGINAL_TOTAL_CENTS)}{' '}
                      里。金额是编者给的经验区间，不是原表数据、也不是报价；用来看大概要留多少钱。
                    </p>
                  </div>
                  <aside className="bom-reservebox" aria-label="当前预留金">
                    <p className="bom-reservebox__k">当前预留金</p>
                    <p className="bom-reservebox__v">{formatYuanCompact(reserveCents)}</p>
                    <p className="bom-reservebox__note">现实预算 {formatYuan(realBudgetCents)}</p>
                    <button type="button" className="bom-minibtn" onClick={() => scrollToId('budget')}>
                      去上方调整
                    </button>
                  </aside>
                </div>

                <div className="bom-costgrid">
                  {HIDDEN_COSTS.map((cost, index) => (
                    <article className="bom-costcard" key={cost.id}>
                      <div className="bom-costcard__top">
                        <span className="bom-costcard__no mono">{pad2(index + 1)}</span>
                        <span className={`bom-tag bom-tag--tone-${cost.tone}`}>{cost.tag}</span>
                        <span className="bom-costcard__range">{cost.range}</span>
                      </div>
                      <h4 className="bom-costcard__title">{cost.title}</h4>
                      <p className="bom-costcard__body">{cost.body}</p>
                      <p className="bom-costcard__note">{cost.rangeNote}</p>
                    </article>
                  ))}
                </div>

                <div className="bom-reservecalc">
                  <div>
                    <p className="bom-reservecalc__k">
                      <span className="mono">RESERVE</span> 预留金怎么定？
                    </p>
                    <p>
                      把上面的经验区间粗加：充电器 + 螺纹胶 + 基础工具 + 运费 / 补件 ≈{' '}
                      <strong>{formatRange(RESERVE_GUIDE.withoutSoldering)}</strong>；连焊接工具一起补 ≈{' '}
                      <strong>{formatRange(RESERVE_GUIDE.withSoldering)}</strong>。自打耗材另计。默认预留{' '}
                      <strong>{formatYuanCompact(toCents(RESERVE.default))}</strong>（约合原表 10%），可在 ¥0–¥600
                      之间调。
                    </p>
                  </div>
                  <div className="bom-reservecalc__presets" role="group" aria-label="快速设置预留金">
                    {RESERVE.hiddenPresets.map((value) => (
                      <button
                        key={value}
                        type="button"
                        className="bom-reservecalc__btn"
                        aria-pressed={reserve === value}
                        onClick={() => setReserve(value)}
                      >
                        {value === RESERVE.default ? `¥${value}（默认）` : `¥${value}`}
                      </button>
                    ))}
                  </div>
                </div>

                <h3 className="bom-h3 bom-h3--spaced">原表没写清的地方，下单前对一遍</h3>
                <ol className="bom-checklist">
                  {CHECKLIST.map((item, index) => (
                    <li className="bom-checkitem" key={item.id}>
                      <span className="bom-checkitem__no mono" aria-hidden="true">
                        {pad2(index + 1)}
                      </span>
                      <div className="bom-checkitem__body">
                        <div className="bom-checkitem__head">
                          <span className={`bom-tag bom-tag--tone-${item.tone}`}>{item.tag}</span>
                          <h4>{item.title}</h4>
                        </div>
                        <p>{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="bom-accounted">
                  <div className="bom-accounted__col bom-accounted__col--in">
                    <h4>
                      <span className="bom-accounted__mark" aria-hidden="true">
                        ✓
                      </span>{' '}
                      已经算进原表合计
                    </h4>
                    <ul>
                      {ACCOUNTED.included.map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bom-accounted__col bom-accounted__col--out">
                    <h4>
                      <span className="bom-accounted__mark" aria-hidden="true">
                        ＋
                      </span>{' '}
                      可能还要另掏钱
                    </h4>
                    <ul>
                      {ACCOUNTED.likelyExtra.map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bom-hidden__foot">
                  <p>都核对完了？回到清单，把已经备齐的勾上。</p>
                  <div className="bom-hidden__actions">
                    <button
                      type="button"
                      className="btn btn--dark btn--sm"
                      onClick={() => {
                        switchTab('purchased')
                        focusTabAndScroll('purchased')
                      }}
                    >
                      回到外购件清单 <span aria-hidden="true">→</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => {
                        switchTab('prints')
                        focusTabAndScroll('prints')
                      }}
                    >
                      看打印件清单
                    </button>
                  </div>
                </div>
              </div>
          </div>
        </div>
      </section>

      {/* ================= D. FEETECH vs XL330 ================= */}
      <section className="bom-route" aria-labelledby="bom-route-title">
        <div className="container">
          <div className="bom-sechead">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__num">D</span> ROUTE CHECK / 版本核对
              </p>
              <h2 className="display display--md" id="bom-route-title">
                这份清单只适用于飞特版。
              </h2>
            </div>
            <p className="bom-sechead__side">
              付款前先确认你买的是哪套硬件：本页是飞特 HD-1910M 方案（社区复刻）；官方原版是 Dynamixel XL330
              路线，舵机、电控和打印件都不是同一套，不能照单采购。
            </p>
          </div>

          <div className="bom-routes">
            <article className="bom-routecard bom-routecard--fit">
              <div className="bom-routecard__head">
                <div>
                  <p className="mono bom-routecard__en">{ROUTE_COMPARE.feitech.en}</p>
                  <h3>{ROUTE_COMPARE.feitech.title}</h3>
                </div>
                <span className="pill pill--yellow">{ROUTE_COMPARE.feitech.badge}</span>
              </div>
              <dl className="bom-routecard__facts">
                {ROUTE_COMPARE.feitech.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </article>

            <article className="bom-routecard bom-routecard--xl">
              <div className="bom-routecard__head">
                <div>
                  <p className="mono bom-routecard__en">{ROUTE_COMPARE.xl330.en}</p>
                  <h3>{ROUTE_COMPARE.xl330.title}</h3>
                </div>
                <span className="pill pill--orange">{ROUTE_COMPARE.xl330.badge}</span>
              </div>
              <dl className="bom-routecard__facts">
                {ROUTE_COMPARE.xl330.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </div>

          <div className="bom-route__foot">
            <p>
              <strong>别混着买：</strong>XL330 不能用这份飞特版 BOM 采购。{ROUTE_COMPARE.s288Note}{' '}
              还没决定？先看三条路线对比，或去资料库核对原始仓库。
            </p>
            <div className="bom-route__actions">
              <a className="btn btn--dark btn--sm" href="#/routes">
                对比三条路线 <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--ghost btn--sm" href="#/resources">
                资料库
              </a>
            </div>
          </div>
          <p className="bom-route__src">
            XL330 信息来自公开资料与社区复刻（如{' '}
            <a className="text-link" href={SOURCE.fanduck} target="_blank" rel="noreferrer noopener">
              Fanduck ↗
            </a>
            ）；官方未发布整机 BOM。官方仓库：
            <a
              className="text-link"
              href={SOURCE.officialRepo}
              target="_blank"
              rel="noreferrer noopener"
            >
              pollen-robotics/microduck ↗
            </a>
          </p>
        </div>
      </section>

      {/* ================= E. SOURCE & RECONCILIATION ================= */}
      <section className="bom-source" aria-labelledby="bom-source-title">
        <div className="container">
          <div className="bom-sechead">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__num">E</span> SOURCE &amp; METHOD / 来源与口径
              </p>
              <h2 className="display display--md" id="bom-source-title">
                数字是怎么对出来的。
              </h2>
            </div>
            <p className="bom-sechead__side">
              原表、Excel、逐行复算与页面自检都摊在这里。价格会变，口径不变：所有金额都能回到原表的具体行。
            </p>
          </div>

          <div className="bom-sourcegrid">
            <div className="bom-sourcecard">
              <h3 className="bom-h3">数据来源</h3>
              <ul className="bom-srclist">
                <li>
                  <a className="bom-srclink" href={SOURCE.readme} target="_blank" rel="noreferrer noopener">
                    <span className="bom-srclink__k">在线原表</span>
                    <span className="bom-srclink__v">
                      BOM/README.md · {SOURCE.version} 版（README 标注 {SOURCE.syncedAt} 同步）
                      <span aria-hidden="true"> ↗</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    className="bom-srclink"
                    href={encodeURI(SOURCE.excelUrl)}
                    target="_blank"
                    rel="noreferrer noopener"
                    download={SOURCE.excelName}
                  >
                    <span className="bom-srclink__k">原表 Excel</span>
                    <span className="bom-srclink__v">
                      {SOURCE.excelName}
                      <span aria-hidden="true"> ↓</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a className="bom-srclink" href={SOURCE.cadRepo} target="_blank" rel="noreferrer noopener">
                    <span className="bom-srclink__k">CAD / 打印</span>
                    <span className="bom-srclink__v">
                      fanhao375/microduck-replica-cad
                      <span aria-hidden="true"> ↗</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a className="bom-srclink" href={SOURCE.repo} target="_blank" rel="noreferrer noopener">
                    <span className="bom-srclink__k">复刻主仓库</span>
                    <span className="bom-srclink__v">
                      fanhao375/microduck-replica
                      <span aria-hidden="true"> ↗</span>
                    </span>
                  </a>
                </li>
              </ul>
              <p className="bom-sourcecard__note">
                核对日期 {SOURCE.verifiedAt}。原表由机械行者Robo整理；本页逐行转录 README 与 {SOURCE.version}{' '}
                版 Excel。BOM 目录另有一份 2026-10-23 旧版 Excel，本页未采用。逐行核对记录与采购链接的清理对照，见项目内{' '}
                <code>research/bom-notes.md</code>。
              </p>
            </div>

            <div className="bom-sourcecard bom-sourcecard--check">
              <h3 className="bom-h3">
                复算校验{' '}
                <span className={`bom-verdict${allGood ? ' is-ok' : ' is-bad'}`}>
                  {allGood ? '全部通过' : '有项目未通过'}
                </span>
              </h3>
              <div className="bom-recon">
                <div className="bom-recon__row">
                  <span>外购件 {PURCHASED.length} 项</span>
                  <strong>{formatYuan(PURCHASED_TOTAL_CENTS)}</strong>
                </div>
                <div className="bom-recon__row">
                  <span>整套打印件（{PRINTS.length} 项）</span>
                  <strong>{formatYuan(PRINT_SET_CENTS)}</strong>
                </div>
                <div className="bom-recon__row bom-recon__row--sum">
                  <span>逐项合计</span>
                  <strong>{formatYuan(ORIGINAL_TOTAL_CENTS)}</strong>
                </div>
                <div className="bom-recon__row">
                  <span>原表 I60 记录值（{ORIGINAL_TOTAL_FORMULA}）</span>
                  <strong>{formatYuan(ORIGINAL_TOTAL_STATED_CENTS)}</strong>
                </div>
              </div>
              <ul className="bom-selfcheck">
                {SELF_CHECK_LABELS.map((item) => {
                  const ok = Boolean(DATA_CHECKS[item.key])
                  return (
                    <li key={item.key} className={ok ? 'is-ok' : 'is-bad'}>
                      <span className="bom-selfcheck__mark" aria-hidden="true">
                        {ok ? '✓' : '✗'}
                      </span>
                      <span>{item.label}</span>
                      <span className="bom-sr">{ok ? '通过' : '未通过'}</span>
                    </li>
                  )
                })}
              </ul>
              <p className="bom-sourcecard__note">
                全部金额由 <code>src/data/bom.js</code>{' '}
                的逐项数据以「分」为单位计算；原表合计只作为对账基准。页面上的已备齐小计、现实预算、分类堆叠条与筛选小计都由同一份数据推导。
              </p>
            </div>
          </div>

          <div className="notice notice--warn bom-disclaimer">
            <WarnIcon />
            <div>
              <strong>价格快照，不是报价单。</strong>本页价格是 {SOURCE.version}{' '}
              原表保存的采购记录（{SOURCE.verifiedAt} 转录核对），会随店铺、批次、优惠和拼团变化；原表未注明是否含运费。链接为原表采购入口，已清理跟踪参数；
              <strong>原表链接，可能失效</strong>，也可能改价、改规格或下架。下单前请以店家页面和原表为准。本手册是独立整理的指南，不是官方文档，与
              Pollen Robotics 及复刻作者无隶属关系；若有出入，以原始资料为准。
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
