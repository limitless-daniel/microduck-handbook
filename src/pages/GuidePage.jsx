import { useEffect, useMemo, useRef, useState } from 'react'
import { guidePhases } from '../data/guide.js'
import { useProgress } from '../lib/progress.jsx'
import '../styles/guide.css'

const DONE_STAMP = '本阶段已完成'

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.2 8.4l3.1 3.1 6.5-7.1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function GuidePage({ query }) {
  const { completed, total, percent, isDone, toggle, reset, phaseProgress, nextPhase } = useProgress()
  const [activePhase, setActivePhase] = useState(guidePhases[0].id)
  const [confirmReset, setConfirmReset] = useState(false)
  const focusHandled = useRef(false)

  const nextPhaseData = useMemo(
    () => guidePhases.find((phase) => phase.id === nextPhase()) || null,
    [nextPhase],
  )

  const focusPhase = query?.get?.('focus') || ''

  // Scroll to a phase by id without touching the hash router.
  const scrollToPhase = (phaseId, smooth = true) => {
    const el = document.getElementById(`phase-${phaseId}`)
    if (el) {
      el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
      setActivePhase(phaseId)
    }
  }

  // Deep-link support: #/guide?focus=phase-p3
  useEffect(() => {
    if (focusHandled.current) return
    const match = focusPhase.match(/^phase-(p\d+)$/)
    if (!match) return
    focusHandled.current = true
    const id = match[1]
    const timer = window.setTimeout(() => scrollToPhase(id, false), 180)
    return () => window.clearTimeout(timer)
  }, [focusPhase])

  // Track which phase is currently in view for the sticky rail.
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let current = guidePhases[0].id
      const line = window.innerHeight * 0.28
      for (const phase of guidePhases) {
        const el = document.getElementById(`phase-${phase.id}`)
        if (el && el.getBoundingClientRect().top <= line) current = phase.id
      }
      setActivePhase(current)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const handleReset = () => {
    reset()
    setConfirmReset(false)
  }

  const markPhaseComplete = (phase) => {
    for (const step of phase.steps) {
      const key = `${phase.id}:${step.id}`
      if (!isDone(key)) toggle(key)
    }
  }

  const goNext = () => {
    if (nextPhaseData) scrollToPhase(nextPhaseData.id)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const dashNote =
    completed === 0
      ? '先做第 00 阶段：看演示、选路线、立安全规则。别急着下单。'
      : completed === total
        ? `全部 ${total} 步都完成了。接下来：去动作库玩一玩，或者开始录你自己的动作。`
        : nextPhaseData
          ? `当前进度 ${percent}%。下一站：第 ${nextPhaseData.num} 阶段 · ${nextPhaseData.title}。`
          : `当前进度 ${percent}%。`

  return (
    <div className="guide-page">
      {/* ---------- page head + dashboard ---------- */}
      <header className="page-head guide-head">
        <div className="container">
          <nav className="crumbs" aria-label="面包屑">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <span>手搓步骤</span>
          </nav>
          <div className="guide-head__grid">
            <div className="guide-head__copy">
              <p className="eyebrow">
                <span className="eyebrow__num">02</span> THE BUILD · 00 → 08
              </p>
              <h1 className="page-title">
                一步一步，
                <br />
                把它装出来。
              </h1>
              <p className="page-lead">
                九个阶段，从“先看懂”到“从走到活”。每个阶段都给了时间、花费、完成标志和最容易翻车的地方；
                勾选进度会保存在你这台浏览器里。卡住了，先看阶段末尾的“容易翻车”，再去翻车急救按症状查。
              </p>
              <div className="guide-head__facts">
                <span className="pill pill--yellow">9 个阶段</span>
                <span className="pill pill--soft">{total} 个可勾选步骤</span>
                <span className="pill pill--soft">首次约 3–5 个周末</span>
                <span className="pill pill--soft">主线：飞特 HD-1910 复刻</span>
              </div>
            </div>

            <aside className="guide-dash" aria-label="搭建进度">
              <div className="guide-dash__top">
                <span className="mono">YOUR BUILD</span>
                <span className="guide-dash__saved">保存在本机</span>
              </div>
              <div className="guide-dash__count">
                <strong>{completed}</strong>
                <span>
                  / {total} 步 <small>· {percent}%</small>
                </span>
              </div>
              <div
                className="guide-dash__bar"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={percent}
                aria-label="搭建进度"
              >
                <span style={{ width: `${percent}%` }} />
              </div>
              <p className="guide-dash__note" aria-live="polite">
                {dashNote}
              </p>
              <div className="guide-dash__actions">
                <button type="button" className="btn btn--dark" onClick={goNext}>
                  {nextPhaseData ? '继续下一步' : '回看步骤'} <span className="btn__arrow" aria-hidden="true">→</span>
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>
                  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M6 7V3h8v4M6 14H4a1 1 0 01-1-1V8a1 1 0 011-1h12a1 1 0 011 1v5a1 1 0 01-1 1h-2M6 11h8v6H6z" strokeLinejoin="round" />
                  </svg>
                  打印 / 存 PDF
                </button>
              </div>
              {completed > 0 && (
                <div className="guide-dash__reset-wrap">
                  {!confirmReset ? (
                    <button type="button" className="guide-dash__reset" onClick={() => setConfirmReset(true)}>
                      重置进度
                    </button>
                  ) : (
                    <div className="guide-dash__confirm" role="group" aria-label="确认重置进度">
                      <span>会清空全部 {completed} 个勾选，确定？</span>
                      <button type="button" className="guide-dash__confirm-yes" onClick={handleReset}>
                        清空
                      </button>
                      <button type="button" className="guide-dash__confirm-no" onClick={() => setConfirmReset(false)}>
                        取消
                      </button>
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        </div>
      </header>

      {/* ---------- mobile phase nav ---------- */}
      <div className="guide-mobilenav" aria-label="阶段快速导航">
        <div className="guide-mobilenav__track">
          {guidePhases.map((phase) => {
            const state = phaseProgress(phase.id)
            return (
              <button
                key={phase.id}
                type="button"
                className={`guide-chip${activePhase === phase.id ? ' is-active' : ''}${state.complete ? ' is-done' : ''}`}
                onClick={() => scrollToPhase(phase.id)}
                aria-current={activePhase === phase.id ? 'true' : undefined}
              >
                <span className="guide-chip__num mono">{phase.num}</span>
                <span className="guide-chip__title">{phase.title}</span>
                <span className="guide-chip__state mono">
                  {state.complete ? '✓' : `${state.done}/${state.total}`}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ---------- body ---------- */}
      <div className="container guide-layout">
        <aside className="guide-rail" aria-label="阶段导航">
          <div className="guide-rail__inner">
            <p className="guide-rail__kicker mono">STAGE INDEX</p>
            <ol className="guide-rail__list">
              {guidePhases.map((phase) => {
                const state = phaseProgress(phase.id)
                const pct = state.total ? (state.done / state.total) * 100 : 0
                return (
                  <li key={phase.id}>
                    <button
                      type="button"
                      className={`guide-rail__item${activePhase === phase.id ? ' is-active' : ''}${state.complete ? ' is-done' : ''}`}
                      onClick={() => scrollToPhase(phase.id)}
                      aria-current={activePhase === phase.id ? 'true' : undefined}
                    >
                      <span className="guide-rail__num">{phase.num}</span>
                      <span className="guide-rail__text">
                        <span className="guide-rail__title">{phase.title}</span>
                        <span className="guide-rail__meta">
                          {phase.time} · {state.complete ? '已完成' : `${state.done}/${state.total}`}
                        </span>
                        <span className="guide-rail__bar" aria-hidden="true">
                          <span style={{ width: `${pct}%` }} />
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <div className="guide-rail__foot">
              <button type="button" className="guide-rail__top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                ↑ 回到顶部
              </button>
              <p>进度只存在本机浏览器，不会上传。</p>
            </div>
          </div>
        </aside>

        <div className="guide-main">
          {guidePhases.map((phase, phaseIndex) => {
            const state = phaseProgress(phase.id)
            const complete = state.complete
            const next = guidePhases[phaseIndex + 1]
            return (
              <section
                className={`phase-card${complete ? ' is-complete' : ''}`}
                id={`phase-${phase.id}`}
                key={phase.id}
                aria-labelledby={`phase-${phase.id}-title`}
              >
                <div className="phase-card__head">
                  <div className="phase-card__number" aria-hidden="true">
                    {phase.num}
                  </div>
                  <div className="phase-card__heading">
                    <p className="eyebrow phase-card__kicker">
                      <span className="eyebrow__num">STAGE {phase.num}</span>
                      {phase.en}
                    </p>
                    <h2 className="phase-card__title" id={`phase-${phase.id}-title`}>
                      {phase.title}
                    </h2>
                    <p className="phase-card__summary">{phase.summary}</p>
                    <div className="phase-card__meta">
                      <span className="meta-chip">
                        <span className="meta-chip__k mono">TIME</span>
                        {phase.time}
                      </span>
                      <span className="meta-chip">
                        <span className="meta-chip__k mono">COST</span>
                        {phase.cost}
                      </span>
                      <span className="meta-chip">
                        <span className="meta-chip__k mono">LEVEL</span>
                        {phase.difficulty}
                      </span>
                      <span className="meta-chip">
                        <span className="meta-chip__k mono">STEPS</span>
                        {state.done}/{state.total} 完成
                      </span>
                    </div>
                  </div>
                  <div className="phase-card__status">
                    {complete ? (
                      <span className="phase-stamp" aria-label={DONE_STAMP}>
                        <CheckIcon /> DONE
                      </span>
                    ) : (
                      <span className="phase-card__count">
                        <strong>{state.done}</strong>
                        <span>/ {state.total}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="phase-card__outcome">
                  <span className="mono">OUTCOME</span>
                  <p>{phase.outcome}</p>
                </div>

                <ol className="step-list">
                  {phase.steps.map((step, index) => {
                    const key = `${phase.id}:${step.id}`
                    const checked = isDone(key)
                    const paragraphs = String(step.body || '')
                      .split(/\n\n+/)
                      .filter(Boolean)
                    return (
                      <li className={`step-item${checked ? ' is-done' : ''}`} key={key}>
                        <label className="step" htmlFor={`check-${phase.id}-${step.id}`}>
                          <input
                            className="step__input"
                            id={`check-${phase.id}-${step.id}`}
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggle(key)}
                          />
                          <span className="step__box" aria-hidden="true">
                            <CheckIcon />
                          </span>
                          <span className="step__content">
                            <span className="step__title">
                              <span className="step__idx mono">{String(index + 1).padStart(2, '0')}</span>
                              {step.title}
                            </span>
                            {paragraphs.map((paragraph, pIndex) => (
                              <span className="step__text" key={pIndex}>
                                {paragraph}
                              </span>
                            ))}
                            {step.tip && (
                              <span className="step__note step__note--tip">
                                <span className="step__note-k mono">小提示</span>
                                {step.tip}
                              </span>
                            )}
                            {step.warn && (
                              <span className="step__note step__note--warn">
                                <span className="step__note-k mono">注意</span>
                                {step.warn}
                              </span>
                            )}
                          </span>
                        </label>
                        {step.links && step.links.length > 0 && (
                          <div className="step__links">
                            {step.links.map((link) => {
                              const internal = link.internal || link.url.startsWith('#/')
                              return (
                                <a
                                  key={link.url}
                                  href={link.url}
                                  className="chip-link"
                                  target={internal ? undefined : '_blank'}
                                  rel={internal ? undefined : 'noreferrer noopener'}
                                >
                                  {link.label}
                                  <span aria-hidden="true">{internal ? ' →' : ' ↗'}</span>
                                </a>
                              )
                            })}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ol>

                <div className="phase-card__grid">
                  <div className="phase-check">
                    <h3>
                      <span className="mono">EXIT CRITERIA</span> 完成标志
                    </h3>
                    <ul>
                      {phase.checkpoint.map((item) => (
                        <li key={item}>
                          <span className="phase-check__icon" aria-hidden="true">
                            <CheckIcon />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="phase-pitfalls">
                    <h3>
                      <span className="mono">WATCH OUT</span> 容易翻车
                    </h3>
                    <ul>
                      {phase.pitfalls.map((pitfall) => (
                        <li key={pitfall.title}>
                          <strong>{pitfall.title}</strong>
                          <span>{pitfall.body}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="phase-card__foot">
                  <div className="phase-card__links">
                    {phase.links?.map((link) => {
                      const internal = link.internal || link.url.startsWith('#/')
                      return (
                        <a
                          key={link.url}
                          className="chip-link"
                          href={link.url}
                          target={internal ? undefined : '_blank'}
                          rel={internal ? undefined : 'noreferrer noopener'}
                        >
                          {link.label}
                          <span aria-hidden="true">{internal ? ' →' : ' ↗'}</span>
                        </a>
                      )
                    })}
                  </div>
                  <div className="phase-card__actions">
                    {!complete ? (
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => markPhaseComplete(phase)}>
                        标记本阶段全部完成
                      </button>
                    ) : (
                      <span className="phase-card__done-tag">
                        <CheckIcon /> 本阶段已完成
                      </span>
                    )}
                    {next ? (
                      <button type="button" className="btn btn--primary btn--sm" onClick={() => scrollToPhase(next.id)}>
                        下一阶段：{next.title} <span className="btn__arrow" aria-hidden="true">→</span>
                      </button>
                    ) : (
                      <a className="btn btn--primary btn--sm" href="#/resources">
                        去资料库看看 <span className="btn__arrow" aria-hidden="true">→</span>
                      </a>
                    )}
                  </div>
                </div>
              </section>
            )
          })}

          <div className="guide-end">
            <div>
              <p className="eyebrow eyebrow--plain">END OF THE BUILD</p>
              <h2 className="display display--md">装完了，然后呢？</h2>
              <p>
                去动作库挑一个动作，或者打开 Studio 的动作录制，教它一个只属于你的小动作。
                遇到问题，翻车急救和资料库会一直在这里。
              </p>
            </div>
            <div className="guide-end__actions">
              <a className="btn btn--primary" href="#/pitfalls">
                翻车急救 <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
              <a className="btn btn--ghost" href="#/resources">
                资料库
              </a>
              <a className="btn btn--ghost" href="#/wiring">
                回看接线图
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
