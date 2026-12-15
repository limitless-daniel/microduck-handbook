import { useEffect, useMemo, useRef, useState } from 'react'
import '../styles/content-pages.css'
import {
  routes,
  otherOptions,
  quiz,
  comparison,
  honesty,
  budgetBreakdown,
  budgetBreakdownNotes,
  BUDGET_TOTAL,
  PRICES_AS_OF,
  CONTENT_AS_OF,
} from '../data/alternatives.js'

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

function IconArrowUpRight() {
  return (
    <svg {...iconBase}>
      <path d="M6 14 14 6M7.5 6H14v6.5" />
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

function IconArrowLeft() {
  return (
    <svg {...iconBase}>
      <path d="M16 10H4M9 5l-5 5 5 5" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg {...iconBase} width="14" height="14">
      <path d="m4 10.5 4 4 8-9" />
    </svg>
  )
}

function IconMinus() {
  return (
    <svg {...iconBase} width="14" height="14">
      <path d="M4.5 10h11" />
    </svg>
  )
}

function IconAlert() {
  return (
    <svg {...iconBase} width="14" height="14">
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

/* ------------------------------ shared bits ----------------------------- */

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

/* ------------------------------ quiz logic ------------------------------ */

// Scores every outcome from the three answers. Ties are broken by the
// tie-break order in the data (sim before official, so a 0-budget answer
// never gets pushed to "buy a $399 robot").
function scoreAnswers(answers) {
  const order = quiz.tieBreak
  const totals = {}
  order.forEach((id) => {
    totals[id] = 0
  })
  quiz.questions.forEach((question) => {
    const chosen = question.options.find((option) => option.id === answers[question.id])
    if (!chosen) return
    Object.entries(chosen.scores).forEach(([id, points]) => {
      totals[id] = (totals[id] || 0) + points
    })
  })
  return order
    .map((id) => ({ id, score: totals[id] || 0 }))
    .sort((a, b) => b.score - a.score || order.indexOf(a.id) - order.indexOf(b.id))
}

const RESULT_MARK = { feitech: 'A', xl330: 'B', s288: 'C', official: '★', sim: '▶' }

function RouteQuiz() {
  const total = quiz.questions.length
  const [answers, setAnswers] = useState({})
  const [step, setStep] = useState(0)
  const [override, setOverride] = useState(null)
  const interacted = useRef(false)
  const cardRef = useRef(null)
  const questionRef = useRef(null)
  const resultRef = useRef(null)

  const isResult = step >= total
  const currentQuestion = isResult ? null : quiz.questions[step]
  const ranked = useMemo(() => scoreAnswers(answers), [answers])
  const topId = ranked[0]?.id || quiz.tieBreak[0]
  const activeId = override || topId
  const result = quiz.results[activeId]
  const topResult = quiz.results[topId]
  const altEntry = override ? ranked[0] : ranked.find((entry) => entry.id !== topId && entry.score > 0)
  const altResult = altEntry ? quiz.results[altEntry.id] : null

  useEffect(() => {
    if (!interacted.current) return
    const target = isResult ? resultRef.current : questionRef.current
    if (target) target.focus({ preventScroll: true })
    if (cardRef.current) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      cardRef.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
  }, [step, isResult])

  const selectOption = (questionId, optionId) => {
    interacted.current = true
    const nextAnswers = { ...answers, [questionId]: optionId }
    setAnswers(nextAnswers)
    setOverride(null)
    const allAnswered = quiz.questions.every((question) => nextAnswers[question.id])
    if (allAnswered) {
      setStep(total)
    } else {
      setStep(Math.min(step + 1, total - 1))
    }
  }

  const goBack = () => {
    if (step === 0) return
    interacted.current = true
    setOverride(null)
    setStep(step - 1)
  }

  const restart = () => {
    interacted.current = true
    setAnswers({})
    setStep(0)
    setOverride(null)
  }

  const statusText = isResult
    ? `推荐结果：${result.name}${override ? '（备选）' : ''}`
    : `第 ${step + 1} 题，共 ${total} 题：${currentQuestion.question}`

  return (
    <div className="routes-quiz__card" ref={cardRef}>
      <div className="routes-quiz__bar">
        <span className="routes-quiz__count">{isResult ? '你的结果' : `第 ${step + 1} 题 / 共 ${total} 题`}</span>
        <div className="routes-quiz__progress" aria-hidden="true">
          {quiz.questions.map((question, index) => {
            const done = isResult ? Boolean(answers[question.id]) : index < step
            return (
              <span
                key={question.id}
                className={`routes-quiz__seg${done ? ' is-done' : ''}${!isResult && index === step ? ' is-current' : ''}`}
              >
                {done ? <IconCheck /> : null}
              </span>
            )
          })}
        </div>
        {step > 0 ? (
          <button type="button" className="routes-quiz__reset" onClick={restart}>
            <IconRefresh /> 重新测
          </button>
        ) : (
          <span className="routes-quiz__meta">约 30 秒 · 3 题</span>
        )}
      </div>

      <p className="cp-sr" role="status" aria-live="polite">
        {statusText}
      </p>

      {!isResult ? (
        <div className="routes-quiz__panel">
          <p className="routes-quiz__eyebrow">{currentQuestion.eyebrow}</p>
          <h3 className="routes-quiz__question" ref={questionRef} tabIndex={-1}>
            {currentQuestion.question}
          </h3>
          <p className="routes-quiz__helper">{currentQuestion.helper}</p>
          <div className="routes-quiz__options" role="group" aria-label={currentQuestion.question}>
            {currentQuestion.options.map((option, index) => {
              const selected = answers[currentQuestion.id] === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`routes-quiz__option${selected ? ' is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => selectOption(currentQuestion.id, option.id)}
                >
                  <span className="routes-quiz__option-key" aria-hidden="true">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="routes-quiz__option-text">
                    <span className="routes-quiz__option-label">{option.label}</span>
                    <span className="routes-quiz__option-hint">{option.hint}</span>
                  </span>
                  <span className="routes-quiz__option-mark" aria-hidden="true">
                    {selected ? '✓' : '→'}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="routes-quiz__foot">
            {step > 0 ? (
              <button type="button" className="btn btn--ghost btn--sm" onClick={goBack}>
                <IconArrowLeft /> 上一题
              </button>
            ) : (
              <span className="routes-quiz__hint">选一个答案，自动进入下一题。</span>
            )}
            <span className="routes-quiz__hint">答案只留在当前页面，刷新即清空。</span>
          </div>
        </div>
      ) : (
        <div className={`routes-quiz__panel routes-quiz__panel--result rt-acc--${result.accent}`} aria-labelledby="quiz-result-title">
          <div className="routes-result__top">
            <p className="routes-result__kicker">
              <span className="routes-result__spark" aria-hidden="true">
                ✦
              </span>
              {result.kicker}
              {override ? <span className="routes-result__alt-tag">备选查看中</span> : null}
            </p>
            <span className="routes-result__answers-label">你的答案</span>
          </div>
          <div className="routes-result__answers">
            {quiz.questions.map((question) => {
              const option = question.options.find((item) => item.id === answers[question.id])
              if (!option) return null
              return (
                <span key={question.id} className="routes-result__answer">
                  <b>{question.short}</b>
                  {option.label}
                </span>
              )
            })}
          </div>

          <div className="routes-result__title">
            <span className="routes-result__mark" aria-hidden="true">
              {RESULT_MARK[result.id]}
            </span>
            <div>
              <h3 className="routes-result__name" id="quiz-result-title" ref={resultRef} tabIndex={-1}>
                {result.name}
              </h3>
              <p className="routes-result__en">{result.en}</p>
            </div>
          </div>
          <p className="routes-result__verdict">{result.verdict}</p>

          <div className="routes-result__why">
            <p className="routes-result__label">为什么是它</p>
            <ol className="routes-result__reasons">
              {result.reasons.map((reason, index) => (
                <li key={reason}>
                  <span className="routes-result__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{reason}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="notice notice--warn routes-result__caveat">
            <span className="notice__icon" aria-hidden="true">
              <IconAlert />
            </span>
            <span>
              <strong>先泼一盆冷水：</strong>
              {result.caveat}
            </span>
          </div>

          <div className="routes-result__next">
            {result.next.map((item) =>
              item.external ? (
                <Ext
                  key={item.href}
                  href={item.href}
                  className={`btn ${item.primary ? 'btn--primary' : 'btn--ghost'}`}
                >
                  {item.label} <IconArrowUpRight />
                </Ext>
              ) : (
                <a key={item.href} href={item.href} className={`btn ${item.primary ? 'btn--primary' : 'btn--ghost'}`}>
                  {item.label} <IconArrowRight />
                </a>
              ),
            )}
          </div>

          <div className="routes-result__foot">
            <button type="button" className="btn btn--ghost btn--sm" onClick={goBack}>
              <IconArrowLeft /> 改答案
            </button>
            {altResult ? (
              <button
                type="button"
                className="routes-result__alt"
                onClick={() => setOverride(override ? null : altEntry.id)}
              >
                {override ? `回到首选：${topResult.name}` : `也看看备选：${altResult.name}`}
                <IconArrowRight />
              </button>
            ) : null}
            <button type="button" className="btn btn--ghost btn--sm" onClick={restart}>
              <IconRefresh /> 重新测一次
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------ budget strip ---------------------------- */

const money = (value) =>
  `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function BudgetStrip() {
  return (
    <div className="routes-budget">
      <div className="routes-budget__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__num">¥</span> WHERE THE MONEY GOES
          </p>
          <h3 className="routes-budget__title">¥2,969.23 大概花在哪？</h3>
        </div>
        <p className="routes-budget__note">
          飞特版 BOM 原表 · {PRICES_AS_OF} · 33 项打印件 + 23 项外购件。不含 NP-F550 充电器、螺纹胶、工具与运费。
        </p>
      </div>
      <div
        className="routes-budget__bar"
        role="img"
        aria-label={`飞特版预算构成：15 颗舵机 1800 元，主控与存储 369 元，电控 / 传感 / 电源 505.65 元，机械 / 打印 / 手柄 294.58 元，合计 2969.23 元`}
      >
        {budgetBreakdown.map((item) => (
          <span
            key={item.label}
            className="routes-budget__seg"
            style={{ width: `${(item.value / BUDGET_TOTAL) * 100}%`, background: item.color }}
          />
        ))}
      </div>
      <ul className="routes-budget__legend">
        {budgetBreakdown.map((item) => (
          <li key={item.label}>
            <span className="routes-budget__swatch" style={{ background: item.color }} aria-hidden="true" />
            <span className="routes-budget__legend-main">
              <strong>{item.label}</strong>
              <span>{budgetBreakdownNotes[item.label]}</span>
            </span>
            <span className="routes-budget__value">
              {money(item.value)}
              <em>{((item.value / BUDGET_TOTAL) * 100).toFixed(1)}%</em>
            </span>
          </li>
        ))}
      </ul>
      <p className="routes-budget__foot">
        合计 <strong>{money(BUDGET_TOTAL)}</strong> · 完整清单、勾选预算与隐藏成本见{' '}
        <a className="text-link text-link--arrow" href="#/bom">
          采购清单 <IconArrowRight />
        </a>
      </p>
    </div>
  )
}

/* ------------------------------ route detail ---------------------------- */

function RouteDetail({ route, index }) {
  const letter = String.fromCharCode(65 + index)
  const externalNext = Boolean(route.nextExternal)
  return (
    <article
      className={`rd-card rt-acc--${route.accent}${route.recommended ? ' is-recommended' : ''}`}
      id={`route-${route.id}`}
      aria-labelledby={`route-${route.id}-title`}
    >
      {route.recommended ? <span className="rd-card__ribbon">本手册主线推荐</span> : null}

      <header className="rd-card__head">
        <div className="rd-card__id">
          <span className="rd-card__letter" aria-hidden="true">
            {letter}
          </span>
          <div className="rd-card__title">
            <p className="rd-card__eyebrow">
              路线 {letter} <span aria-hidden="true">/</span> {route.en}
            </p>
            <h3 className="rd-card__name" id={`route-${route.id}-title`}>
              {route.name}
            </h3>
            <div className="rd-card__badges">
              <span className={`pill ${route.recommended ? 'pill--yellow' : `pill--${route.accent}`}`}>{route.badge}</span>
            </div>
          </div>
        </div>
        <div className="rd-card__price">
          <span className="rd-card__price-label">预算口径</span>
          <strong className="rd-card__cost">{route.cost}</strong>
          <span className="rd-card__cost-note">{route.costNote}</span>
        </div>
      </header>

      <p className="rd-card__summary">{route.summary}</p>

      <div className="rd-card__metrics">
        <div className="rd-card__metric">
          <span className="rd-card__metric-label">预计时间</span>
          <strong>{route.time}</strong>
          <span className="rd-card__metric-note">{route.timeNote}</span>
        </div>
        <div className="rd-card__metric">
          <span className="rd-card__metric-label">难度</span>
          <div
            className="rd-card__difficulty"
            role="img"
            aria-label={`难度 ${route.difficulty} / 5：${route.difficultyLabel}`}
          >
            <span className="rd-card__pips" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={`rd-card__pip${n <= route.difficulty ? ' is-on' : ''}`} />
              ))}
            </span>
            <strong>{route.difficultyLabel}</strong>
          </div>
          <span className="rd-card__metric-note">{route.difficulty}/5 · 主观评估，不是实测</span>
        </div>
        <div className="rd-card__metric rd-card__metric--wide">
          <span className="rd-card__metric-label">硬件一句话</span>
          <strong>{route.hardware}</strong>
        </div>
      </div>

      <div className="rd-card__body">
        <div className="rd-card__col">
          <div className="rd-card__block">
            <h4 className="rd-card__h">
              <span className="rd-card__h-mark rd-card__h-mark--pro" aria-hidden="true">
                +
              </span>
              值得做
            </h4>
            <ul className="rd-card__list rd-card__list--pros">
              {route.pros.map((item) => (
                <li key={item}>
                  <span className="rd-card__mark" aria-hidden="true">
                    <IconCheck />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rd-card__fit">
            <p className="rd-card__fit-row">
              <span className="rd-card__fit-tag rd-card__fit-tag--yes">适合</span>
              <span>{route.bestFor}</span>
            </p>
            <p className="rd-card__fit-row">
              <span className="rd-card__fit-tag rd-card__fit-tag--no">不适合</span>
              <span>{route.notFor}</span>
            </p>
          </div>
        </div>
        <div className="rd-card__col">
          <div className="rd-card__block">
            <h4 className="rd-card__h">
              <span className="rd-card__h-mark rd-card__h-mark--con" aria-hidden="true">
                −
              </span>
              先想清楚
            </h4>
            <ul className="rd-card__list rd-card__list--cons">
              {route.cons.map((item) => (
                <li key={item}>
                  <span className="rd-card__mark" aria-hidden="true">
                    <IconMinus />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <dl className="rd-card__facts">
            {route.keyFacts.map((fact) => (
              <div key={fact.label} className="rd-card__fact">
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="rd-card__notes">
        <p className="rd-card__note">
          <span className="rd-card__note-tag">
            <IconCheck /> 实机到哪一步
          </span>
          <span>{route.verified}</span>
        </p>
        <p className="rd-card__note rd-card__note--warn">
          <span className="rd-card__note-tag">
            <IconAlert /> 注意
          </span>
          <span>{route.watch}</span>
        </p>
      </div>

      <footer className="rd-card__foot">
        <div className="rd-card__links">
          <span className="rd-card__links-label">原始资料</span>
          <div className="rd-card__links-list">
            {route.links.map((link) => (
              <Ext key={link.url} href={link.url} className="rd-card__link">
                {link.label} <IconArrowUpRight />
              </Ext>
            ))}
          </div>
        </div>
        {externalNext ? (
          <Ext href={route.nextHref} className={`btn ${route.recommended ? 'btn--primary' : 'btn--dark'}`}>
            {route.nextLabel} <IconArrowUpRight />
          </Ext>
        ) : (
          <a href={route.nextHref} className={`btn ${route.recommended ? 'btn--primary' : 'btn--dark'}`}>
            {route.nextLabel} <span className="btn__arrow">→</span>
          </a>
        )}
      </footer>
    </article>
  )
}

/* ------------------------------ other options --------------------------- */

function OtherOptionCard({ option }) {
  const dark = option.accent === 'ink'
  return (
    <article
      className={`other-card rt-acc--${option.accent}${dark ? ' other-card--ink' : ''}`}
      aria-labelledby={`other-${option.id}-title`}
    >
      <div className="other-card__top">
        <span className={`other-card__badge${dark ? ' other-card__badge--dark' : ''}`}>{option.badge}</span>
        <span className="other-card__en">{option.en}</span>
      </div>
      <h3 className="other-card__name" id={`other-${option.id}-title`}>
        {option.name}
      </h3>
      <div className="other-card__price">
        <strong>{option.price}</strong>
        <span>{option.priceNote}</span>
      </div>
      <p className="other-card__summary">{option.summary}</p>
      <div className="other-card__rows">
        <p className="other-card__row">
          <span className="other-card__row-tag">适合</span>
          <span>{option.goodFor}</span>
        </p>
        <p className="other-card__row">
          <span className="other-card__row-tag">注意</span>
          <span>{option.caveat}</span>
        </p>
      </div>
      <div className="other-card__foot">
        <div className="other-card__links">
          {option.links.map((link) => (
            <Ext key={link.url} href={link.url} className="other-card__link">
              {link.label} <IconArrowUpRight />
            </Ext>
          ))}
        </div>
        <Ext href={option.action.href} className={`btn btn--sm ${dark ? 'btn--primary' : 'btn--dark'}`}>
          {option.action.label} <IconArrowUpRight />
        </Ext>
      </div>
    </article>
  )
}

/* --------------------------------- page --------------------------------- */

export default function RoutesPage({ query }) {
  const focus = query?.get('focus') || ''
  const jumpItems = [
    { id: 'quiz', label: '30 秒选路线' },
    { id: 'compare', label: '对比表' },
    { id: 'routes', label: '三条路线' },
    { id: 'other-options', label: '不手搓的选项' },
    { id: 'honesty', label: '诚实说明' },
  ]
  return (
    <div className="routes-page content-page">
      <header className="page-head routes-head">
        <div className="container routes-head__inner">
          <nav className="crumbs" aria-label="面包屑">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <span>选路线</span>
          </nav>
          <div className="routes-head__grid">
            <div className="routes-head__copy">
              <p className="eyebrow">
                <span className="eyebrow__num">01</span> ROUTES &amp; TRADEOFFS
              </p>
              <h1 className="page-title">
                先选路，
                <br />
                再<span className="hl">动手</span>。
              </h1>
              <p className="page-lead">
                同一只 MicroDuck，有三条完全不同的手搓路线：飞特 HD-1910 复刻、官方 XL330 原版、S288 免画板。价格、难度、资料完整度差得比你想的多——先花 30 秒，别让第一笔钱花错地方。
              </p>
              <div className="routes-head__meta">
                <span className="pill pill--soft">3 条手搓路线</span>
                <span className="pill pill--soft">2 个零动手选项</span>
                <span className="pill pill--soft">资料版 {CONTENT_AS_OF}</span>
                <span className="pill pill--yellow">首推飞特线</span>
              </div>
            </div>

            <aside className="routes-head__aside" aria-label="三句话结论">
              <div className="routes-head__card">
                <p className="routes-head__card-title">三句话结论</p>
                <ul className="routes-head__list">
                  <li className="rt-acc--yellow">
                    <span className="routes-head__tag" aria-hidden="true">
                      A
                    </span>
                    <div>
                      <strong>飞特 HD-1910 复刻</strong>
                      <span>¥2,969 · 中文资料最全 · 实机验证最多</span>
                    </div>
                  </li>
                  <li className="rt-acc--teal">
                    <span className="routes-head__tag" aria-hidden="true">
                      B
                    </span>
                    <div>
                      <strong>官方 XL330 路线</strong>
                      <span>$600–1,000+ · 硬核原版 · 要打板调试</span>
                    </div>
                  </li>
                  <li className="rt-acc--orange">
                    <span className="routes-head__tag" aria-hidden="true">
                      C
                    </span>
                    <div>
                      <strong>S288 免画板路线</strong>
                      <span>待补全 · 不画 PCB · 资料进行中</span>
                    </div>
                  </li>
                </ul>
                <a className="routes-head__card-link" href="#/routes?focus=quiz">
                  不确定？做 30 秒测试 <IconArrowRight />
                </a>
              </div>
              <div className="routes-head__seal" aria-hidden="true">
                <span>先别下单</span>
                <small>READ FIRST</small>
              </div>
            </aside>
          </div>
        </div>
      </header>

      <nav className="cp-jump" aria-label="本页导航">
        <div className="container cp-jump__inner">
          <span className="cp-jump__label">本页</span>
          {jumpItems.map((item) => (
            <a
              key={item.id}
              href={`#/routes?focus=${item.id}`}
              className={focus === item.id ? 'is-active' : ''}
              aria-current={focus === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* 01 — quiz */}
      <section className="routes-quiz" id="quiz" aria-labelledby="quiz-title">
        <div className="container">
          <div className="routes-quiz__head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__num">Q</span> {quiz.kicker}
              </p>
              <h2 className="display display--md" id="quiz-title">
                30 秒选路线<span className="routes-quiz__qmark">？</span>
              </h2>
              <p className="routes-quiz__intro">{quiz.intro}</p>
            </div>
            <p className="routes-quiz__promise">
              只问三件事：<strong>目标、预算、动手意愿</strong>。
              <br />
              不注册、不保存、不收集答案。
            </p>
          </div>

          <div className="routes-quiz__grid">
            <RouteQuiz />
            <aside className="routes-quiz__side" aria-label="懒人结论">
              <p className="routes-quiz__side-title">懒得测？直接对号入座</p>
              <ul className="routes-quiz__shortcuts">
                <li>
                  <a href="#/routes?focus=route-feitech">
                    <span className="routes-quiz__shortcut-main">
                      <b>想按中文教程装一只</b>
                      <span>飞特 HD-1910 复刻 · ¥2,969</span>
                    </span>
                    <IconArrowRight />
                  </a>
                </li>
                <li>
                  <a href="#/routes?focus=route-xl330">
                    <span className="routes-quiz__shortcut-main">
                      <b>想玩官方固件与策略</b>
                      <span>官方 XL330 路线 · $600–1,000+</span>
                    </span>
                    <IconArrowRight />
                  </a>
                </li>
                <li>
                  <a href="#/routes?focus=route-s288">
                    <span className="routes-quiz__shortcut-main">
                      <b>不想画 PCB，但愿意折腾</b>
                      <span>S288 免画板路线 · 待补全</span>
                    </span>
                    <IconArrowRight />
                  </a>
                </li>
                <li>
                  <a href="#/routes?focus=other-options">
                    <span className="routes-quiz__shortcut-main">
                      <b>还没想好要不要入坑</b>
                      <span>浏览器仿真 ¥0 · 官方成品 $399</span>
                    </span>
                    <IconArrowRight />
                  </a>
                </li>
              </ul>
              <p className="routes-quiz__side-note">
                测试只是帮你缩小范围，不是评测排名。真正的取舍，看下面的对比表和每条路线的“先想清楚”。
              </p>
            </aside>
          </div>
        </div>
      </section>

      {/* 02 — comparison */}
      <section className="section routes-compare" id="compare" aria-labelledby="compare-title">
        <div className="container">
          <SectionHead
            num="02"
            en="SIDE BY SIDE"
            title="一张表，看到底"
            lead="三条路线的真实差距，不在“哪个更好”，而在“哪个更适合你现在的经验、预算和耐心”。"
            note="横向表格在手机上可左右滑动；第一列固定。价格为 2026-12-15 核对口径。"
            titleId="compare-title"
          />
          <div
            className="cp-table-scroll routes-table-wrap"
            role="region"
            aria-label="三条手搓路线对比表，可横向滚动"
            tabIndex={0}
          >
            <table className="routes-table">
              <caption className="cp-sr">
                飞特 HD-1910 复刻、官方 XL330 路线、S288 免画板路线在价格、硬件、打印、软件、验证与风险上的对比
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="routes-table__corner">
                    对比项
                  </th>
                  {comparison.columns.map((column) => (
                    <th
                      key={column.id}
                      scope="col"
                      className={`routes-table__col rt-acc--${column.accent}${column.recommended ? ' is-recommended' : ''}`}
                    >
                      <span className="routes-table__col-top">
                        <span className="routes-table__col-dot" aria-hidden="true" />
                        {column.en}
                      </span>
                      <a className="routes-table__col-name" href={`#/routes?focus=route-${column.id}`}>
                        {column.label}
                      </a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.rows.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">{row.label}</th>
                    {comparison.columns.map((column) => (
                      <td key={column.id} className={`routes-table__cell rt-acc--${column.accent}`}>
                        {row.values[column.id]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <BudgetStrip />
        </div>
      </section>

      {/* 03 — route details */}
      <section className="section routes-list" id="routes" aria-labelledby="routes-title">
        <div className="container">
          <SectionHead
            num="03"
            en="THE THREE ROUTES"
            title="三条路，逐个拆开看"
            lead="先看 A（首推），再对照 B、C。每条路线都写了“值得做”“先想清楚”“适合 / 不适合”和实机验证范围。"
            note="所有外部链接均在新窗口打开；版本与链接以原始仓库为准。"
            titleId="routes-title"
          />
          <div className="routes-detail-list">
            {routes.map((route, index) => (
              <RouteDetail key={route.id} route={route} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* 04 — non-DIY options */}
      <section className="section routes-other" id="other-options" aria-labelledby="other-title">
        <div className="container">
          <SectionHead
            num="04"
            en="NOT DIY"
            title="不想手搓？也有三个选项"
            lead="手搓不是唯一答案，也不该是“入坑”的第一笔钱。你可以先玩仿真、直接买成品，或者先读别人的 XL330 资料包。"
            note="这三项不是手搓路线：一个是成品，一个是免费仿真，一个是 XL330 参考资料包。"
            titleId="other-title"
          />
          <div className="other-grid">
            {otherOptions.map((option) => (
              <OtherOptionCard key={option.id} option={option} />
            ))}
          </div>
        </div>
      </section>

      {/* 05 — fine print */}
      <section className="routes-honesty" id="honesty" aria-labelledby="honesty-title">
        <div className="container">
          <div className="routes-honesty__head">
            <div>
              <p className="eyebrow eyebrow--on-dark">
                <span className="eyebrow__num">05</span> {honesty.kicker}
              </p>
              <h2 className="display display--md routes-honesty__title" id="honesty-title">
                {honesty.title}
              </h2>
              <p className="routes-honesty__lead">{honesty.lead}</p>
            </div>
            <div className="routes-honesty__stamp" aria-hidden="true">
              <span>非官方</span>
              <small>UNOFFICIAL · 2026-12-15</small>
            </div>
          </div>

          <div className="routes-honesty__grid">
            {honesty.items.map((item) => (
              <article key={item.id} className="routes-honesty__item" aria-labelledby={`honesty-${item.id}`}>
                <div className="routes-honesty__item-top">
                  <span className="routes-honesty__num" aria-hidden="true">
                    {item.num}
                  </span>
                  <span className="routes-honesty__label">{item.label}</span>
                </div>
                <h3 className="routes-honesty__item-title" id={`honesty-${item.id}`}>
                  {item.title}
                </h3>
                <p className="routes-honesty__item-body">{item.body}</p>
                {item.links ? (
                  <div className="routes-honesty__links">
                    {item.links.map((link) => (
                      <Ext key={link.url} href={link.url} className="routes-honesty__link">
                        {link.label} <IconArrowUpRight />
                      </Ext>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>

          <div className="routes-honesty__foot">
            <p>
              资料版 {CONTENT_AS_OF} · 价格口径 {PRICES_AS_OF} · 独立整理，非官方文档 · 不接推广，不带返利链接。原始资料才是事实来源。
            </p>
            <div className="routes-honesty__foot-actions">
              <a className="btn btn--primary btn--sm" href="#/pitfalls">
                先看翻车急救 <span className="btn__arrow">→</span>
              </a>
              <a className="btn btn--ghost btn--sm routes-honesty__ghost" href="#/resources">
                去资料库核对原始资料 <span className="btn__arrow">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* next steps */}
      <section className="section section--tight routes-next" aria-labelledby="next-title">
        <div className="container">
          <div className="routes-next__head">
            <p className="eyebrow">
              <span className="eyebrow__num">→</span> NEXT THREE MOVES
            </p>
            <h2 className="display display--md" id="next-title">
              选好了？下一步只有三件事
            </h2>
          </div>
          <div className="routes-next__grid">
            <a className="routes-next__card" href="#/guide">
              <span className="routes-next__num">01</span>
              <div>
                <h3>看九个阶段</h3>
                <p>00–08 先过一遍：每阶段做什么、要多久、什么时候该停。</p>
              </div>
              <span className="routes-next__go">
                手搓步骤 <IconArrowRight />
              </span>
            </a>
            <a className="routes-next__card" href="#/bom">
              <span className="routes-next__num">02</span>
              <div>
                <h3>核对 BOM 原表</h3>
                <p>56 项清单、勾选预算与隐藏成本；下单前再对一次价格。</p>
              </div>
              <span className="routes-next__go">
                采购清单 <IconArrowRight />
              </span>
            </a>
            <a className="routes-next__card" href="#/pitfalls?focus=safety">
              <span className="routes-next__num">03</span>
              <div>
                <h3>先读安全红线</h3>
                <p>断电、极性、锂电、急停——这四条比任何省钱技巧都重要。</p>
              </div>
              <span className="routes-next__go">
                安全红线 <IconArrowRight />
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
