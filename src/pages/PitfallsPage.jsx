import { useEffect, useMemo, useRef, useState } from 'react'
import '../styles/content-pages.css'
import {
  pitfalls,
  pitfallCategories,
  severityMeta,
  safetyRules,
  VERIFIED_AT,
} from '../data/pitfalls.js'

/* ------------------------------ tiny icons ------------------------------ */

const iconBase = {
  width: 15,
  height: 15,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
}

function IconSearch() {
  return (
    <svg {...iconBase}>
      <circle cx="8.6" cy="8.6" r="5.1" />
      <path d="m12.6 12.6 4 4" />
    </svg>
  )
}

function IconClose() {
  return (
    <svg {...iconBase} width="13" height="13">
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  )
}

function IconArrowRight() {
  return (
    <svg {...iconBase}>
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  )
}

function IconArrowDown() {
  return (
    <svg {...iconBase} width="14" height="14">
      <path d="M10 4v12M5 11l5 5 5-5" />
    </svg>
  )
}

function IconArrowUpRight() {
  return (
    <svg {...iconBase} width="13" height="13">
      <path d="M6 14 14 6M7.5 6H14v6.5" />
    </svg>
  )
}

function IconAlert() {
  return (
    <svg {...iconBase} width="16" height="16">
      <path d="M10 3.2 17 16H3L10 3.2Z" />
      <path d="M10 8v3.6M10 13.7v.2" />
    </svg>
  )
}

function IconRefresh() {
  return (
    <svg {...iconBase} width="14" height="14">
      <path d="M16.2 8.2A6.4 6.4 0 1 0 16 12" />
      <path d="M16.4 4v4.4H12" />
    </svg>
  )
}

function Ext({ href, className = '', children }) {
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer noopener">
      {children}
      <span className="cp-sr">（在新窗口打开）</span>
    </a>
  )
}

/* ------------------------------ helpers -------------------------------- */

const CATEGORY_META = {
  sourcing: {
    accent: 'yellow',
    desc: '买错型号、漏算钱，是最容易在开工前就翻的车。',
  },
  printing: {
    accent: 'orange',
    desc: '版本、材料与切片预设：打印前多花 5 分钟，省一盘料。',
  },
  assembly: {
    accent: 'teal',
    desc: '舵机 ID、归中、左右与走线：装的时候多检查一次。',
  },
  wiring: {
    accent: 'blue',
    desc: 'ToF、摄像头、总线与 IMU：接错往往不是“没接好”，而是顺序或极性错了。',
  },
  software: {
    accent: 'ink',
    desc: '镜像、烧卡、配网与手柄：先确认版本和板子，再怀疑手。',
  },
  firstrun: {
    accent: 'teal',
    desc: '标定、IMU、供电与第一次开机：慢一点，先让它站稳。',
  },
  safety: {
    accent: 'red',
    desc: '急停、锂电、带电插拔：这一类代价最高，先看红线。',
  },
}

const CATEGORY_LABEL = Object.fromEntries(pitfallCategories.map((cat) => [cat.id, cat.label]))
const GROUP_ORDER = pitfallCategories.filter((cat) => cat.id !== 'all')
const ORDER_INDEX = Object.fromEntries(pitfalls.map((item, index) => [item.id, index + 1]))
const FEATURED = pitfalls.filter((item) => item.featured)
const CATEGORY_COUNTS = pitfallCategories.reduce((acc, cat) => {
  acc[cat.id] = cat.id === 'all' ? pitfalls.length : pitfalls.filter((item) => item.category === cat.id).length
  return acc
}, {})

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function Highlight({ text, query }) {
  const terms = query.trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return text
  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi')
  const parts = text.split(pattern)
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <mark key={`${part}-${index}`} className="pit-mark">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

function matchesTerms(item, terms) {
  if (!terms.length) return true
  const haystack = [
    item.title,
    item.symptom,
    item.cause,
    item.fix,
    ...(item.tags || []),
    CATEGORY_LABEL[item.category] || '',
    severityMeta[item.severity]?.label || '',
  ]
    .join(' ')
    .toLowerCase()
  return terms.every((term) => haystack.includes(term))
}

/* ------------------------------ components ------------------------------ */

function SectionHead({ num, en, title, lead, note, titleId }) {
  return (
    <div className="cp-sec-head">
      <div className="cp-sec-head__main">
        <p className="eyebrow">
          <span className="eyebrow__num">{num}</span> {en}
        </p>
        <h2 className="display display--md" id={titleId}>
          {title}
        </h2>
        {lead ? <p className="cp-sec-head__lead">{lead}</p> : null}
      </div>
      {note ? <p className="cp-sec-head__note">{note}</p> : null}
    </div>
  )
}

function PitfallCard({ item, query, highlight, onTag }) {
  const severity = severityMeta[item.severity] || severityMeta.medium
  return (
    <article
      className={`pit-card pit-card--${item.severity}${highlight ? ' is-focus' : ''}`}
      id={`pf-${item.id}`}
      tabIndex={-1}
      aria-labelledby={`pf-${item.id}-title`}
    >
      <div className="pit-card__top">
        <span className={`pit-card__sev pit-card__sev--${item.severity}`}>
          <span className="pit-card__sev-dot" aria-hidden="true" />
          {severity.label}
        </span>
        <span className="pit-card__cat">{CATEGORY_LABEL[item.category]}</span>
        {item.featured ? <span className="pit-card__star">高频</span> : null}
        <span className="pit-card__idx" aria-hidden="true">
          #{String(ORDER_INDEX[item.id]).padStart(2, '0')}
        </span>
      </div>

      <h3 className="pit-card__title" id={`pf-${item.id}-title`}>
        <Highlight text={item.title} query={query} />
      </h3>

      <dl className="pit-card__steps">
        <div className="pit-card__step">
          <dt>
            <span className="pit-card__step-key">现象</span>
          </dt>
          <dd>
            <Highlight text={item.symptom} query={query} />
          </dd>
        </div>
        <div className="pit-card__step">
          <dt>
            <span className="pit-card__step-key">原因</span>
          </dt>
          <dd>
            <Highlight text={item.cause} query={query} />
          </dd>
        </div>
        <div className="pit-card__step pit-card__step--fix">
          <dt>
            <span className="pit-card__step-key pit-card__step-key--fix">怎么办</span>
          </dt>
          <dd>
            <Highlight text={item.fix} query={query} />
          </dd>
        </div>
      </dl>

      <div className="pit-card__foot">
        <div className="pit-card__tags">
          {(item.tags || []).map((tag) => (
            <button
              key={tag}
              type="button"
              className="pit-card__tag"
              onClick={() => onTag(tag)}
              aria-label={`用标签「${tag}」搜索`}
            >
              #{tag}
            </button>
          ))}
        </div>
        {item.source ? (
          <Ext href={item.source.url} className="pit-card__source">
            {item.source.label} <IconArrowUpRight />
          </Ext>
        ) : null}
      </div>
    </article>
  )
}

function EmptyState({ query, category, onReset, onSuggestion }) {
  const suggestions = ['电池', 'ToF', '急停', '镜像', '手柄']
  return (
    <div className="pit-empty" role="region" aria-label="没有找到匹配的踩坑">
      <div className="pit-empty__art" aria-hidden="true">
        <span className="pit-empty__zero">0</span>
        <span className="pit-empty__duck">🦆</span>
      </div>
      <div className="pit-empty__body">
        <p className="eyebrow eyebrow--plain">
          <span className="eyebrow__num">?</span> NO MATCH
        </p>
        <h3 className="pit-empty__title">这个坑，暂时没收录</h3>
        <p className="pit-empty__text">
          {query.trim() ? (
            <>
              没有找到同时匹配「<strong>{query.trim()}</strong>」
              {category !== 'all' ? `和「${CATEGORY_LABEL[category]}」分类` : ''}的条目。换个更短的词试试，或者清除筛选看全部 {pitfalls.length} 条。
            </>
          ) : (
            <>「{CATEGORY_LABEL[category]}」分类下暂时没有条目。清除筛选，看全部 {pitfalls.length} 条。</>
          )}
        </p>
        <div className="pit-empty__suggest">
          <span className="pit-empty__suggest-label">试试搜：</span>
          {suggestions.map((term) => (
            <button key={term} type="button" className="pit-empty__chip" onClick={() => onSuggestion(term)}>
              {term}
            </button>
          ))}
        </div>
        <div className="pit-empty__actions">
          <button type="button" className="btn btn--dark btn--sm" onClick={onReset}>
            <IconRefresh /> 清除筛选，看全部 {pitfalls.length} 条
          </button>
          <a className="btn btn--ghost btn--sm" href="#/pitfalls?focus=safety">
            看安全红线 <IconArrowRight />
          </a>
        </div>
        <p className="pit-empty__note">
          上游《踩坑记录》还有更多硬核条目；如果确认是新坑，欢迎去复刻主仓开 issue 补充。
        </p>
      </div>
    </div>
  )
}

/* --------------------------------- page --------------------------------- */

export default function PitfallsPage({ query }) {
  const focus = query?.get('focus') || ''
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [jumpTarget, setJumpTarget] = useState(null)
  const searchRef = useRef(null)

  const terms = useMemo(() => search.trim().toLowerCase().split(/\s+/).filter(Boolean), [search])
  const hasFilters = search.trim() !== '' || category !== 'all'

  const filtered = useMemo(
    () => pitfalls.filter((item) => (category === 'all' || item.category === category) && matchesTerms(item, terms)),
    [category, terms],
  )

  const grouped = useMemo(
    () =>
      GROUP_ORDER.map((cat) => ({
        ...cat,
        accent: CATEGORY_META[cat.id]?.accent || 'yellow',
        desc: CATEGORY_META[cat.id]?.desc || '',
        items: filtered.filter((item) => item.category === cat.id),
      })).filter((group) => group.items.length > 0),
    [filtered],
  )

  // "/" focuses the search box; Esc clears it (handled on the input).
  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = (event.target?.tagName || '').toLowerCase()
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable
      if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Featured cards jump to the full card after clearing any active filters.
  useEffect(() => {
    if (!jumpTarget) return
    const element = document.getElementById(`pf-${jumpTarget}`)
    if (element) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      element.focus({ preventScroll: true })
    }
    setJumpTarget(null)
  }, [jumpTarget])

  const jumpToPitfall = (id) => {
    setSearch('')
    setCategory('all')
    setJumpTarget(id)
  }

  const clearAll = () => {
    setSearch('')
    setCategory('all')
  }

  const pickCategory = (id) => {
    setCategory(id)
    setJumpTarget(null)
  }

  const applySuggestion = (term) => {
    setCategory('all')
    setSearch(term)
    searchRef.current?.focus()
  }

  const countText = hasFilters
    ? `找到 ${filtered.length} 条` +
      (search.trim() ? ` · 关键词「${search.trim()}」` : '') +
      (category !== 'all' ? ` · ${CATEGORY_LABEL[category]}` : '')
    : `共 ${pitfalls.length} 条 · 按 7 个阶段分组`

  return (
    <div className="pit-page content-page">
      <header className="page-head pit-head">
        <div className="container pit-head__inner">
          <nav className="crumbs" aria-label="面包屑">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <span>翻车急救</span>
          </nav>
          <div className="pit-head__grid">
            <div className="pit-head__copy">
              <p className="eyebrow">
                <span className="eyebrow__num">06</span> TROUBLESHOOTING
              </p>
              <h1 className="page-title">
                翻车了？
                <br />
                先别<span className="hl hl--orange">拆</span>。
              </h1>
              <p className="page-lead">
                {pitfalls.length} 条真实踩过的坑，按“现象 → 原因 → 怎么办”整理。先搜关键词，或按阶段找；如果涉及冒烟、发烫、鼓包、失控，直接看安全红线。
              </p>
              <div className="pit-head__meta">
                <span className="pill pill--soft">{pitfalls.length} 条真实踩坑</span>
                <span className="pill pill--soft">7 个阶段</span>
                <span className="pill pill--red">{FEATURED.length} 条高频</span>
                <span className="pill pill--soft">资料版 {VERIFIED_AT}</span>
              </div>
            </div>

            <aside className="pit-head__aside" aria-label="翻车急救三步">
              <p className="pit-head__aside-title">
                <span className="pit-head__aside-mark" aria-hidden="true">
                  !
                </span>
                翻车急救三步
              </p>
              <ol className="pit-head__steps">
                <li>
                  <b>先停</b>
                  <span>断电、卸力；别硬扶、别反复上电“看看还能不能用”。</span>
                </li>
                <li>
                  <b>查现象</b>
                  <span>用下面的搜索或分类，找到对应条目。</span>
                </li>
                <li>
                  <b>对原因</b>
                  <span>按“怎么办”逐条排除；一次只改一个变量。</span>
                </li>
              </ol>
              <a className="pit-head__aside-link" href="#/pitfalls?focus=safety">
                直接看安全红线 <IconArrowRight />
              </a>
            </aside>
          </div>
        </div>
      </header>

      <nav className="cp-jump" aria-label="本页导航">
        <div className="container cp-jump__inner">
          <span className="cp-jump__label">本页</span>
          <a
            href="#/pitfalls?focus=featured"
            className={focus === 'featured' ? 'is-active' : ''}
            aria-current={focus === 'featured' ? 'location' : undefined}
          >
            高频 {FEATURED.length} 条
          </a>
          <a
            href="#/pitfalls?focus=all"
            className={focus === 'all' ? 'is-active' : ''}
            aria-current={focus === 'all' ? 'location' : undefined}
          >
            搜索全部
          </a>
          <a
            href="#/pitfalls?focus=safety"
            className={focus === 'safety' ? 'is-active' : ''}
            aria-current={focus === 'safety' ? 'location' : undefined}
          >
            安全红线
          </a>
        </div>
      </nav>

      {/* 01 — featured */}
      <section className="section pit-featured" id="featured" aria-labelledby="featured-title">
        <div className="container">
          <SectionHead
            num="01"
            en="READ THESE FIRST"
            title={`先看这 ${FEATURED.length} 条：新手最容易翻的车`}
            lead="它们要么会让你在开工前就买错东西，要么会在第一次通电 / 首跑时直接把你送进“翻车现场”。点一张卡片，跳到下面的完整排查。"
            note="按“高频 + 高风险 + 新手最容易遇到”挑选；不是按严重程度排名。"
            titleId="featured-title"
          />
          <div className="pit-featured__grid">
            {FEATURED.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pit-feature rt-acc--${CATEGORY_META[item.category]?.accent || 'yellow'}`}
                onClick={() => jumpToPitfall(item.id)}
              >
                <span className="pit-feature__top">
                  <span className={`pit-feature__sev pit-feature__sev--${item.severity}`}>{severityMeta[item.severity].label}</span>
                  <span className="pit-feature__cat">{CATEGORY_LABEL[item.category]}</span>
                  <span className="pit-feature__num" aria-hidden="true">
                    {String(ORDER_INDEX[item.id]).padStart(2, '0')}
                  </span>
                </span>
                <span className="pit-feature__title">{item.title}</span>
                <span className="pit-feature__symptom">{item.symptom}</span>
                <span className="pit-feature__go">
                  看怎么修 <IconArrowDown />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 02 — search + all pitfalls */}
      <section className="section pit-library" id="all" aria-labelledby="all-title">
        <div className="container">
          <SectionHead
            num="02"
            en="SEARCH THE PILE"
            title="按现象搜，或按阶段筛"
            lead="不用先猜是哪一类：直接搜你看到的现象、零件名或报错关键词。多个关键词用空格分开，会按“同时包含”匹配。"
            note={`搜索匹配标题、现象、原因、怎么办与标签。所有条目均于 ${VERIFIED_AT} 对照原始资料核对。`}
            titleId="all-title"
          />

          <div className="pit-toolbar">
            <div className="pit-search">
              <label className="pit-search__label" htmlFor="pit-search-input">
                <IconSearch /> 搜一下
              </label>
              <div className="pit-search__box">
                <span className="pit-search__icon" aria-hidden="true">
                  <IconSearch />
                </span>
                <input
                  ref={searchRef}
                  id="pit-search-input"
                  className="pit-search__input"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape' && search) {
                      event.preventDefault()
                      setSearch('')
                    }
                  }}
                  placeholder="例如：电池、ToF、急停、镜像、手柄…"
                  autoComplete="off"
                  spellCheck="false"
                  aria-describedby="pit-search-hint"
                />
                {search ? (
                  <button
                    type="button"
                    className="pit-search__clear"
                    onClick={() => {
                      setSearch('')
                      searchRef.current?.focus()
                    }}
                    aria-label="清空搜索词"
                  >
                    <IconClose />
                  </button>
                ) : (
                  <kbd className="pit-search__kbd" aria-hidden="true">
                    /
                  </kbd>
                )}
              </div>
              <p id="pit-search-hint" className="pit-search__hint">
                按 <kbd>/</kbd> 聚焦搜索，按 <kbd>Esc</kbd> 清空。搜不到就换个更短的词，比如把“电池装不进去”换成“电池”。
              </p>
            </div>

            <div className="pit-cats" role="group" aria-label="按阶段筛选踩坑">
              {pitfallCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`pit-cat${category === cat.id ? ' is-active' : ''}`}
                  aria-pressed={category === cat.id}
                  onClick={() => pickCategory(cat.id)}
                >
                  <span className="pit-cat__label">{cat.label}</span>
                  <span className="pit-cat__count">{CATEGORY_COUNTS[cat.id] || 0}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pit-results__bar">
            <p className="pit-results__count" role="status" aria-live="polite">
              {countText}
            </p>
            {hasFilters ? (
              <button type="button" className="pit-results__reset" onClick={clearAll}>
                <IconRefresh /> 清除筛选，看全部 {pitfalls.length} 条
              </button>
            ) : (
              <span className="pit-results__tip">点卡片里的 #标签可快速搜索 →</span>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              query={search}
              category={category}
              onReset={clearAll}
              onSuggestion={applySuggestion}
            />
          ) : (
            <div className="pit-groups">
              {grouped.map((group, groupIndex) => (
                <section
                  key={group.id}
                  className={`pit-group rt-acc--${group.accent}`}
                  aria-labelledby={`pit-group-${group.id}`}
                >
                  <div className="pit-group__head">
                    <div className="pit-group__title-row">
                      <span className="pit-group__num" aria-hidden="true">
                        {String(groupIndex + 1).padStart(2, '0')}
                      </span>
                      <h3 className="pit-group__title" id={`pit-group-${group.id}`}>
                        {group.label}
                        <span className="pit-group__en">{group.en}</span>
                      </h3>
                      <span className="pit-group__count">{group.items.length} 条</span>
                    </div>
                    <p className="pit-group__desc">{group.desc}</p>
                  </div>
                  <div className="pit-grid">
                    {group.items.map((item) => (
                      <PitfallCard
                        key={item.id}
                        item={item}
                        query={search}
                        highlight={focus === `pf-${item.id}`}
                        onTag={applySuggestion}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* help */}
      <section className="section section--tight pit-help" aria-labelledby="pit-help-title">
        <div className="container">
          <div className="pit-help__card">
            <div className="pit-help__head">
              <p className="eyebrow">
                <span className="eyebrow__num">?</span> STILL STUCK
              </p>
              <h2 className="display display--sm" id="pit-help-title">
                还是没解决？别硬猜，先收集证据
              </h2>
              <p className="pit-help__lead">
                翻车最怕“一次改五个地方”。先把现象、日志和最近改动记下来，再找人问；下面的顺序比瞎试省时间。
              </p>
            </div>
            <div className="pit-help__grid">
              <div className="pit-help__item">
                <span className="pit-help__num">01</span>
                <h3>导出诊断包</h3>
                <p>
                  在 Studio 的「更多」页（电脑上也可以去「日志」页）点「导出诊断包」，发给群友或 issue，并说明卡在哪一步。诊断包里有序列号和局域网 IP，介意的话私发。
                </p>
                <a className="text-link text-link--arrow" href="#/software">
                  去首跑操控页 <IconArrowRight />
                </a>
              </div>
              <div className="pit-help__item">
                <span className="pit-help__num">02</span>
                <h3>翻上游《踩坑记录》</h3>
                <p>
                  本页是给新手筛过的版本；上游原文按阶段记录了更多电气、软件与训练条目，每条同样是“现象 / 原因 / 怎么办”。
                </p>
                <Ext
                  className="text-link text-link--arrow"
                  href="https://github.com/fanhao375/microduck-replica/blob/master/%E8%B8%A9%E5%9D%91%E8%AE%B0%E5%BD%95.md"
                >
                  上游《踩坑记录》 <IconArrowUpRight />
                </Ext>
              </div>
              <div className="pit-help__item">
                <span className="pit-help__num">03</span>
                <h3>带着证据去问</h3>
                <p>
                  写清：哪一步、看到什么现象、最近改了什么、供电电压 / 温度 / 是否亮灯。确认是新坑，就去原始仓库开 issue，别只发一句“不动了”。
                </p>
                <Ext className="text-link text-link--arrow" href="https://github.com/fanhao375/microduck-replica/issues">
                  复刻主仓 Issues <IconArrowUpRight />
                </Ext>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* safety */}
      <section className="pit-safety" id="safety" aria-labelledby="safety-title">
        <div className="container">
          <div className="pit-safety__head">
            <div>
              <p className="eyebrow eyebrow--on-dark">
                <span className="eyebrow__num">!</span> SAFETY RED LINES
              </p>
              <h2 className="display display--md pit-safety__title" id="safety-title">
                安全红线：比“装出来”更重要
              </h2>
              <p className="pit-safety__lead">
                这一页可以慢慢看，这几条必须现在记住。锂电池、焊接、通电和急停，出错的代价不是“重装一次”。
              </p>
            </div>
            <div className="pit-safety__stamp" aria-hidden="true">
              <IconAlert />
              <span>
                先断电
                <br />
                再动手
              </span>
            </div>
          </div>

          <ol className="pit-safety__rules">
            {safetyRules.map((rule) => (
              <li key={rule.id} className={`pit-rule pit-rule--${rule.level}`}>
                <span className="pit-rule__num" aria-hidden="true">
                  {rule.num}
                </span>
                <div className="pit-rule__body">
                  <h3 className="pit-rule__title">{rule.title}</h3>
                  <p>{rule.body}</p>
                </div>
                <span className="pit-rule__tag">{rule.level === 'red' ? '红线' : '注意'}</span>
              </li>
            ))}
          </ol>

          <div className="pit-safety__stop">
            <p className="pit-safety__stop-title">
              <IconAlert /> 出现这些情况，立刻停机：
            </p>
            <ul className="pit-safety__stop-list">
              <li>冒烟、焦味、线皮发烫或熔化</li>
              <li>电池鼓包、异常发烫</li>
              <li>舵机持续异响、卡死或堵转</li>
              <li>鸭子失控、持续朝一个方向冲</li>
            </ul>
            <p className="pit-safety__stop-note">
              先断电 / 卸力，把电池移到安全处，再检查；别反复上电“看看还能不能用”。拿不准就停下来问，别硬撑。
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
