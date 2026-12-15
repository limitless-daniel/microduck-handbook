import { useCallback, useEffect, useRef, useState } from 'react'
import '../styles/software.css'
import {
  swLinks,
  swSections,
  swPreflight,
  swScope,
  swImuOptions,
  swShaCommands,
  swBootSteps,
  swAccessNote,
  swAccessPaths,
  swProxy,
  swWifiAlt,
  swHotspotSecurity,
  swStudioUi,
  swServoId,
  swStudioSteps,
  swQuickKeys,
  swGamepadKeys,
  swGamepadNotes,
  swEstop,
  swMantra,
  swDefaultBehaviors,
  swSafetyRules,
  swTriage,
  swTroubles,
  swHelp,
  swUpdates,
  swLicense,
  swAdvanced,
  swSource,
} from '../data/software.js'

const CHECK_KEY = 'microduck.software.preflight.v1'

/* ---------- small helpers ---------- */

function ExtLink({ href, children, className = 'text-link' }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="7" y="7" width="9" height="10" rx="2" />
      <path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  )
}

function WarnIcon() {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 3l7.5 13h-15L10 3z" />
      <path d="M10 8v3.6M10 14.2v.2" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8l5 5 5-5" />
    </svg>
  )
}

function Keycap({ children, tone = 'plain' }) {
  return <span className={`sw-kc sw-kc--${tone}`}>{children}</span>
}

function legacyCopy(value) {
  try {
    const area = document.createElement('textarea')
    area.value = value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.top = '-1000px'
    area.style.left = '-1000px'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    area.setSelectionRange(0, value.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

async function copyText(value) {
  // navigator.clipboard 只在安全上下文可用；局域网 http 打开时退回 execCommand。
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      return legacyCopy(value)
    }
  }
  return legacyCopy(value)
}

function CopyButton({ value, label = '复制', ariaLabel }) {
  const [state, setState] = useState('idle')
  const timerRef = useRef(null)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const handleCopy = async () => {
    window.clearTimeout(timerRef.current)
    const ok = await copyText(value)
    setState(ok ? 'copied' : 'failed')
    timerRef.current = window.setTimeout(() => setState('idle'), ok ? 1800 : 3200)
  }

  const visible =
    state === 'copied' ? '已复制' : state === 'failed' ? '复制失败，请手动复制' : label

  return (
    <span className="sw-copy-wrap">
      <button
        type="button"
        className={`sw-copy${state === 'copied' ? ' is-copied' : ''}${state === 'failed' ? ' is-failed' : ''}`}
        onClick={handleCopy}
        aria-label={ariaLabel || `复制：${value}`}
      >
        {state === 'copied' ? <CheckIcon /> : state === 'failed' ? <WarnIcon /> : <CopyIcon />}
        <span>{visible}</span>
      </button>
      <span className="sw-sr" role="status" aria-live="polite">
        {state === 'copied' ? '已复制到剪贴板' : state === 'failed' ? '复制失败，请手动选中文本复制' : ''}
      </span>
    </span>
  )
}

function CopyCode({ value, label, hint, tone = 'light' }) {
  return (
    <div className={`sw-copyline sw-copyline--${tone}`}>
      <code className="sw-copyline__code">{value}</code>
      <div className="sw-copyline__meta">
        {label ? <span className="sw-copyline__label">{label}</span> : <span className="sw-copyline__spacer" aria-hidden="true" />}
        <CopyButton value={value} ariaLabel={`复制${label || '内容'}：${value}`} />
      </div>
      {hint && <p className="sw-copyline__hint">{hint}</p>}
    </div>
  )
}

function SectionHead({ num, kicker, title, lead, dark = false }) {
  return (
    <header className={`sw-sechead${dark ? ' sw-sechead--dark' : ''}`}>
      <p className="sw-sechead__meta">
        <span className="sw-sechead__num">{num}</span>
        <span className="sw-sechead__kicker">{kicker}</span>
      </p>
      <h2 className="sw-sechead__title">{title}</h2>
      {lead && <p className="sw-sechead__lead">{lead}</p>}
    </header>
  )
}

/* ---------- original gamepad illustration (SVG) ---------- */

function GamepadArt() {
  return (
    <svg className="sw-pad__svg" viewBox="0 0 760 470" fill="#17191e" role="img" aria-labelledby="sw-pad-title sw-pad-desc">
      <title id="sw-pad-title">MicroDuck 手柄键位示意图</title>
      <desc id="sw-pad-desc">
        按 Xbox 手柄位置绘制：顶部是 LT、RT 扳机和 LB、RB 肩键；左上左摇杆、左下十字键；右上 ABXY 动作键、右下右摇杆；中间是 Select 和 Start。Select 短按为急停，Start 用于站起和走停。
      </desc>

      {/* triggers */}
      <rect x="206" y="16" width="92" height="44" rx="12" fill="#ffe3d7" stroke="#17191e" strokeWidth="4" />
      <text x="252" y="44" textAnchor="middle" fontSize="14" fontWeight="700">LT 扳机</text>
      <rect x="462" y="16" width="92" height="44" rx="12" fill="#ffe3d7" stroke="#17191e" strokeWidth="4" />
      <text x="508" y="44" textAnchor="middle" fontSize="14" fontWeight="700">RT 扳机</text>

      {/* body */}
      <path
        d="M 380 92 C 348 72 300 62 258 70 C 212 79 182 110 162 158 C 138 216 126 290 130 356 C 134 412 166 452 214 452 C 258 452 292 420 316 382 C 334 353 352 334 380 334 C 408 334 426 353 444 382 C 468 420 502 452 546 452 C 594 452 626 412 630 356 C 634 290 622 216 598 158 C 578 110 548 79 502 70 C 460 62 412 72 380 92 Z"
        fill="#fffdf7"
        stroke="#17191e"
        strokeWidth="5"
        strokeLinejoin="round"
      />

      {/* shoulder buttons */}
      <rect x="176" y="58" width="98" height="34" rx="14" fill="#ffd43b" stroke="#17191e" strokeWidth="4" />
      <text x="225" y="81" textAnchor="middle" fontSize="17" fontWeight="800">LB</text>
      <rect x="486" y="58" width="98" height="34" rx="14" fill="#ffd43b" stroke="#17191e" strokeWidth="4" />
      <text x="535" y="81" textAnchor="middle" fontSize="17" fontWeight="800">RB</text>

      {/* guide / center mark */}
      <circle cx="380" cy="134" r="18" fill="#17191e" stroke="#ffd43b" strokeWidth="3" />
      <text x="380" y="139" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffd43b" letterSpacing="0.5">MD</text>

      {/* left stick */}
      <circle cx="252" cy="196" r="42" fill="#f0e9d9" stroke="#17191e" strokeWidth="4" />
      <circle cx="252" cy="196" r="27" fill="#2a2d33" stroke="#17191e" strokeWidth="4" />
      <circle cx="252" cy="196" r="17" fill="none" stroke="#fffdf7" strokeWidth="2.5" opacity="0.5" />
      <circle cx="252" cy="196" r="7" fill="#ffd43b" />
      <text x="252" y="136" textAnchor="middle" fontSize="15.5" fontWeight="800">左摇杆 · 走</text>

      {/* d-pad */}
      <g fill="#2a2d33" stroke="#17191e" strokeWidth="3.5">
        <rect x="260" y="297" width="64" height="18" rx="6" />
        <rect x="283" y="274" width="18" height="64" rx="6" />
      </g>
      <text x="288" y="376" textAnchor="middle" fontSize="15.5" fontWeight="800">十字键</text>

      {/* ABXY */}
      <circle cx="528" cy="146" r="20" fill="#ffd43b" stroke="#17191e" strokeWidth="3.5" />
      <text x="528" y="152" textAnchor="middle" fontSize="19" fontWeight="800">Y</text>
      <circle cx="486" cy="188" r="20" fill="#2757e8" stroke="#17191e" strokeWidth="3.5" />
      <text x="486" y="194" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fffdf7">X</text>
      <circle cx="570" cy="188" r="20" fill="#ff6b3d" stroke="#17191e" strokeWidth="3.5" />
      <text x="570" y="194" textAnchor="middle" fontSize="19" fontWeight="800">B</text>
      <circle cx="528" cy="230" r="20" fill="#0e8a77" stroke="#17191e" strokeWidth="3.5" />
      <text x="528" y="236" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fffdf7">A</text>
      <text x="496" y="112" textAnchor="middle" fontSize="13.5" fontWeight="800">ABXY · 动作</text>

      {/* right stick */}
      <circle cx="538" cy="306" r="38" fill="#f0e9d9" stroke="#17191e" strokeWidth="4" />
      <circle cx="538" cy="306" r="25" fill="#2a2d33" stroke="#17191e" strokeWidth="4" />
      <circle cx="538" cy="306" r="15.5" fill="none" stroke="#fffdf7" strokeWidth="2.5" opacity="0.5" />
      <circle cx="538" cy="306" r="6.5" fill="#ffd43b" />
      <text x="538" y="378" textAnchor="middle" fontSize="15.5" fontWeight="800">右摇杆 · 转</text>

      {/* Select: e-stop */}
      <rect x="302" y="156" width="54" height="22" rx="11" fill="#cf3f2d" />
      <path d="M 323 177 L 335 177 L 329 184 Z" fill="#cf3f2d" />
      <text x="329" y="172" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffdf7">急停</text>
      <rect x="308" y="185" width="42" height="24" rx="12" fill="#cf3f2d" stroke="#17191e" strokeWidth="3" />
      <text x="329" y="233" textAnchor="middle" fontSize="16" fontWeight="800" fill="#cf3f2d">Select</text>

      {/* Start */}
      <rect x="402" y="156" width="54" height="22" rx="11" fill="#ffd43b" stroke="#17191e" strokeWidth="2.5" />
      <path d="M 423 177 L 435 177 L 429 184 Z" fill="#ffd43b" stroke="#17191e" strokeWidth="2" strokeLinejoin="round" />
      <text x="429" y="172" textAnchor="middle" fontSize="12.5" fontWeight="800">站 / 走</text>
      <rect x="408" y="185" width="42" height="24" rx="12" fill="#ffd43b" stroke="#17191e" strokeWidth="3" />
      <text x="429" y="233" textAnchor="middle" fontSize="16" fontWeight="800">Start</text>
    </svg>
  )
}

/* ---------- page ---------- */

export default function SoftwarePage({ onNavigate }) {
  const [active, setActive] = useState('preflight')
  const tocScrollRef = useRef(null)
  const [checked, setChecked] = useState(() => {
    try {
      const raw = window.localStorage.getItem(CHECK_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      if (!Array.isArray(parsed)) return []
      return parsed.filter((id) => swPreflight.some((item) => item.id === id))
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECK_KEY, JSON.stringify(checked))
    } catch {
      /* 隐私模式 / 配额不足：进度只留在内存里 */
    }
  }, [checked])

  const toggleCheck = (id) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const jump = useCallback((id) => {
    const el = document.getElementById(id)
    if (!el) return
    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    setActive(id)
  }, [])

  // Highlight the section currently in view in the sticky table of contents.
  useEffect(() => {
    const ids = swSections.map((section) => section.id)
    let raf = 0
    const update = () => {
      raf = 0
      const offset = (window.innerWidth <= 980 ? 136 : 110)
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= offset) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Keep the current chapter chip visible inside the mobile horizontal toc.
  useEffect(() => {
    const bar = tocScrollRef.current
    if (!bar || bar.clientWidth === 0) return
    const chip = bar.querySelector('.sw-tocbar__link.is-active')
    if (!chip) return
    const barRect = bar.getBoundingClientRect()
    const chipRect = chip.getBoundingClientRect()
    const target = bar.scrollLeft + (chipRect.left - barRect.left) - (bar.clientWidth - chipRect.width) / 2
    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    bar.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' })
  }, [active])

  const doneCount = checked.length
  const allDone = doneCount === swPreflight.length

  return (
    <div className="sw-page">
      {/* ============ hero ============ */}
      <header className="page-head sw-hero">
        <div className="container sw-hero__grid">
          <div className="sw-hero__main">
            <nav className="crumbs" aria-label="面包屑">
              <a href="#/">首页</a>
              <span aria-hidden="true">/</span>
              <span>首跑与操控</span>
            </nav>
            <p className="eyebrow">
              <span className="eyebrow__num">05</span> FIRST RUN &amp; CONTROL
            </p>
            <h1 className="page-title">
              首跑与<span className="hl">操控</span>
            </h1>
            <p className="page-lead">
              新卡从烧卡到第一次走起来，按这一页的顺序做就行。正常流程全程用浏览器，不用 SSH、不敲命令；只有 IMU
              第一次开机没认到，才需要 SSH 跑一条命令（见故障速查）。
            </p>
            <ul className="sw-hero__chips" aria-label="适用信息">
              <li className="pill pill--yellow">飞特 HD-1910 + ZERO 3W</li>
              <li className="pill">镜像 20261104</li>
              <li className="pill">软件 2026.12.9</li>
              <li className="pill pill--soft">资料版 2026-12-15</li>
            </ul>
          </div>

          <aside className="sw-pass" aria-label="首跑通行证速览">
            <div className="sw-pass__top">
              <span className="sw-pass__brand">FIRST RUN PASS</span>
              <span className="sw-pass__no">NO. 05</span>
            </div>
            <p className="sw-pass__title">首跑通行证</p>
            <dl className="sw-pass__rows">
              <div>
                <dt>主板</dt>
                <dd>Radxa ZERO 3W</dd>
              </div>
              <div>
                <dt>镜像</dt>
                <dd>20261104</dd>
              </div>
              <div>
                <dt>热点</dt>
                <dd>Microduck-xxxx</dd>
              </div>
              <div>
                <dt>急停</dt>
                <dd className="is-danger">Select 短按</dd>
              </div>
            </dl>
            <div className="sw-pass__foot">
              <span>烧卡 → 配网 → 标定 → 站走</span>
              <span className="sw-pass__bars" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
          </aside>
        </div>
      </header>

      {/* ============ safety alert bar ============ */}
      <div className="sw-alertbar" role="note" aria-label="急停提醒">
        <div className="container sw-alertbar__inner">
          <span className="sw-alertbar__badge">
            <span className="sw-alertbar__dot" aria-hidden="true" />
            先记急停
          </span>
          <p>
            任何时候想让鸭子马上软下来：点 Studio 右上角红色「卸力」或按 <kbd>空格</kbd>；手柄{' '}
            <strong>Select 短按</strong>。按住 2 秒是坐下 + 卸力 + 关机，测急停时别按住。
          </p>
          <button type="button" className="sw-alertbar__link" onClick={() => jump('safety')}>
            安全与急停 <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>

      {/* ============ body ============ */}
      <div className="container sw-body">
        <aside className="sw-toc" aria-label="本页目录">
          <p className="sw-toc__label">
            本页目录 <span>CONTENTS</span>
          </p>
          <nav className="sw-toc__nav" aria-label="章节导航">
            {swSections.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`sw-toc__link${active === section.id ? ' is-active' : ''}${section.id === 'safety' ? ' sw-toc__link--danger' : ''}`}
                onClick={() => jump(section.id)}
                aria-current={active === section.id ? 'true' : undefined}
              >
                <span className="sw-toc__num">{section.num}</span>
                <span>{section.toc}</span>
              </button>
            ))}
          </nav>
          <div className="sw-toc__card">
            <p className="sw-toc__card-title">
              <span className="sw-toc__card-dot" aria-hidden="true" />
              急停
            </p>
            <p className="sw-toc__card-body">
              Studio 红色「卸力」/ 空格
              <br />
              手柄 <strong>Select 短按</strong>
            </p>
            <button type="button" className="sw-toc__card-link" onClick={() => jump('safety')}>
              安全与急停 <span aria-hidden="true">↓</span>
            </button>
          </div>
        </aside>

        {/* mobile / tablet toc */}
        <nav className="sw-tocbar" aria-label="本页目录（手机版）">
          <div className="sw-tocbar__scroll" ref={tocScrollRef}>
            {swSections.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`sw-tocbar__link${active === section.id ? ' is-active' : ''}${section.id === 'safety' ? ' sw-tocbar__link--danger' : ''}`}
                onClick={() => jump(section.id)}
                aria-current={active === section.id ? 'true' : undefined}
              >
                <span>{section.num}</span>
                {section.toc}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="sw-tocbar__panic"
            onClick={() => jump('safety')}
            aria-label="跳到安全与急停"
          >
            <span className="sw-tocbar__panic-dot" aria-hidden="true" />
            急停
          </button>
        </nav>

        <div className="sw-main">
          {/* ================= 01 preflight ================= */}
          <section id="preflight" className="sw-sec" aria-label="开跑前检查">
            <SectionHead
              num="01"
              kicker="PRE-FLIGHT CHECK"
              title="开跑前，先核对这几件事"
              lead="别急着烧卡。先把下面 6 项对一遍——尤其是 IMU，它必须在第一次开机之前接好。"
            />

            <div className="sw-check card card--shadow">
              <div className="sw-check__head">
                <div>
                  <p className="sw-check__title">开跑前检查清单</p>
                  <p className="sw-check__sub">点一下打勾；进度只存在这台设备的浏览器里。</p>
                </div>
                <div className="sw-check__meter" role="status" aria-live="polite">
                  <strong>
                    {doneCount}/{swPreflight.length}
                  </strong>
                  <span>已勾选</span>
                </div>
              </div>
              <ul className="sw-check__list">
                {swPreflight.map((item) => {
                  const isChecked = checked.includes(item.id)
                  return (
                    <li key={item.id}>
                      <label className={`sw-check__item${isChecked ? ' is-checked' : ''}`}>
                        <input type="checkbox" checked={isChecked} onChange={() => toggleCheck(item.id)} />
                        <span className="sw-check__box" aria-hidden="true">
                          <CheckIcon />
                        </span>
                        <span className="sw-check__text">
                          <span className="sw-check__label">
                            <span className="sw-check__tag">{item.tag}</span>
                            {item.title}
                            {item.highlight && <em className="sw-chip sw-chip--red">{item.highlight}</em>}
                          </span>
                          <span className="sw-check__body">{item.body}</span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              <div className="sw-check__foot">
                {allDone ? (
                  <p className="sw-check__ready">都备齐了，可以往下烧卡。</p>
                ) : (
                  <p className="sw-check__hint">没备齐也能先看后面的步骤；缺什么先补上再开机。</p>
                )}
                {doneCount > 0 && (
                  <button type="button" className="sw-textbtn" onClick={() => setChecked([])}>
                    清空勾选
                  </button>
                )}
              </div>
            </div>

            <div className="sw-scope">
              <div className="sw-scope__head">
                <p className="sw-kicker">先对号</p>
                <h3 className="sw-h3">这张卡只认一个组合：飞特 HD-1910 + Radxa ZERO 3W</h3>
              </div>
              <ul className="sw-scope__grid">
                {swScope.map((item) => (
                  <li key={item.label} className={`sw-scope__item${item.ok ? ' is-ok' : ' is-no'}`}>
                    <span className="sw-scope__mark" aria-hidden="true">
                      {item.ok ? '✓' : '×'}
                    </span>
                    <div>
                      <p className="sw-scope__label">{item.label}</p>
                      <p className="sw-scope__body">
                        {item.body}{' '}
                        {item.href &&
                          (item.href.startsWith('#') ? (
                            <a className="text-link" href={item.href}>
                              {item.linkLabel} →
                            </a>
                          ) : (
                            <ExtLink href={item.href}>{item.linkLabel} →</ExtLink>
                          ))}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sw-imu">
              <span id="imu" className="sw-anchor" aria-hidden="true" />
              <div className="sw-imu__head">
                <p className="sw-kicker">最容易漏的一步</p>
                <h3 className="sw-h3">IMU：二选一，而且要在第一次开机前接好</h3>
                <p className="sw-imu__lead">
                  第一次开机时鸭子会自己去认 IMU；两种方案不要混着接、同时接。具体接法见{' '}
                  <a className="text-link" href="#/wiring">
                    接线图
                  </a>
                  。
                </p>
              </div>
              <div className="sw-imu__grid">
                {swImuOptions.map((option) => (
                  <article key={option.key} className={`sw-imu__card sw-imu__card--${option.key}`}>
                    <div className="sw-imu__top">
                      <span className="pill pill--teal">{option.tag}</span>
                      <span className="pill pill--soft">{option.models}</span>
                    </div>
                    <h4 className="sw-imu__title">{option.title}</h4>
                    <ul className="sw-imu__list">
                      {option.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="notice notice--warn sw-imu__notice">
                <WarnIcon />
                <div>
                  <strong>先接 IMU，再第一次开机。</strong>
                  第一次开机没认到，后面「IMU 方向」那一步会卡住；按「故障速查」里的 SSH 命令可以重新检测。装好后再想换
                  IMU 或改安装方向，要重新做方向校准。
                </div>
              </div>
            </div>
          </section>

          {/* ================= 02 flash ================= */}
          <section id="flash" className="sw-sec" aria-label="下载、校验、烧卡">
            <div className="sw-band sw-band--ink">
              <SectionHead
                num="02"
                kicker="DOWNLOAD · VERIFY · FLASH"
                title="下载、核对、烧卡"
                lead="新卡用 1104 正式镜像。下载两个文件、核对哈希、烧进 SD 卡——只有 4 件事。"
                dark
              />

              <ol className="sw-flash">
                <li className="sw-flash__step">
                  <div className="sw-flash__head">
                    <span className="sw-flash__num" aria-hidden="true">
                      01
                    </span>
                    <h3>下载整卡镜像和校验文件</h3>
                  </div>
                  <p>
                    在 <ExtLink href={swLinks.imageRelease}>1104 整卡镜像发布页</ExtLink>{' '}
                    下载 <code>microduck-replica-20261104.img.xz</code> 和同名的 <code>.sha256</code>
                    （GitHub Releases 或网盘）。发布页会标明预装软件版本和 SHA256。
                  </p>
                  <div className="sw-assets">
                    <ExtLink className="btn btn--primary btn--sm" href={swLinks.imageRelease}>
                      1104 发布页 <span className="btn__arrow">→</span>
                    </ExtLink>
                    <ExtLink className="btn btn--sm" href={swLinks.imageFile}>
                      镜像 .img.xz（约 756 MB）
                    </ExtLink>
                    <ExtLink className="btn btn--sm" href={swLinks.imageSha}>
                      校验文件 .sha256
                    </ExtLink>
                  </div>
                  <div className="sw-hash">
                    <div className="sw-hash__head">
                      <span>发布页当前 SHA-256（2026-12-15 核对）</span>
                      <CopyButton value={swLinks.imageSha256} label="复制哈希" ariaLabel="复制镜像 SHA-256" />
                    </div>
                    <code className="sw-hash__val">{swLinks.imageSha256}</code>
                    <p className="sw-hash__note">
                      镜像若被重建，哈希会变；烧卡前以发布页和 <code>.sha256</code> 文件为准。发布页同时提醒：新卡启动、热点切换和实际运动仍需实机验收，第一次跑按本页顺序来。
                    </p>
                  </div>
                </li>

                <li className="sw-flash__step">
                  <div className="sw-flash__head">
                    <span className="sw-flash__num" aria-hidden="true">
                      02
                    </span>
                    <h3>核对 SHA-256（可以跳过，但出了怪问题先查这个）</h3>
                  </div>
                  <div className="sw-cmdgrid">
                    {swShaCommands.map((item) => (
                      <div key={item.os} className="sw-cmd">
                        <p className="sw-cmd__os">
                          {item.os} <span>{item.where}</span>
                        </p>
                        <CopyCode value={item.cmd} label="命令" hint={item.note} tone="dark" />
                      </div>
                    ))}
                  </div>
                </li>

                <li className="sw-flash__step">
                  <div className="sw-flash__head">
                    <span className="sw-flash__num" aria-hidden="true">
                      03
                    </span>
                    <h3>写进 SD 卡</h3>
                  </div>
                  <p>
                    用 <ExtLink href={swLinks.etcher}>balenaEtcher</ExtLink>：选镜像文件（
                    <code>.img.xz</code> 不用解压）→ 选 SD 卡 → Flash。用树莓派官方的{' '}
                    <ExtLink href={swLinks.rpiImager}>Raspberry Pi Imager</ExtLink>{' '}
                    也行：「操作系统」选最下面的「使用自定义镜像」。Rufus 等工具同样能写卡，按工具当前版本的支持情况操作。
                  </p>
                  <p className="sw-flash__small">
                    烧卡会清空整张卡，先确认卡里没有要留的东西；写卡时别拔卡、别断电。
                  </p>
                </li>

                <li className="sw-flash__step sw-flash__step--warn">
                  <div className="sw-flash__head">
                    <span className="sw-flash__num" aria-hidden="true">
                      04
                    </span>
                    <h3>Windows 弹「需要格式化」？点取消</h3>
                  </div>
                  <p>
                    烧完 Windows 可能弹「需要格式化」，点 <strong>取消</strong>，<strong>别格式化</strong>
                    。卡是给鸭子用的，格式化了就白烧了。
                  </p>
                </li>
              </ol>

              <div className="sw-flash__foot">
                <span className="sw-flash__foot-label">20261104 镜像只适用于</span>
                <span className="pill pill--yellow">飞特 HD-1910 + Radxa ZERO 3W</span>
                <span className="pill pill--red">XL330 不适用</span>
                <span className="pill pill--red">Cubie A7Z 不适用</span>
                <span className="pill pill--red">Orange Pi 不适用</span>
              </div>
            </div>
          </section>

          {/* ================= 03 first boot & wifi ================= */}
          <section id="first-boot" className="sw-sec" aria-label="首次开机与配网">
            <span id="firstboot" className="sw-anchor" aria-hidden="true" />
            <SectionHead
              num="03"
              kicker="FIRST BOOT &amp; WIFI"
              title="第一次开机：3 分钟、一个热点、一次配网"
              lead="第一次开机会比以后慢：它要扩空间、给自己起名、认 IMU。这段时间别断电。"
            />

            <ol className="sw-timeline">
              {swBootSteps.map((step) => (
                <li key={step.num} className="sw-tl">
                  <div className="sw-tl__num" aria-hidden="true">
                    {step.num}
                  </div>
                  <div className="sw-tl__body">
                    <h3 className="sw-tl__title">
                      {step.title}
                      {step.chips && step.chips.map((chip) => <span key={chip} className="sw-chip sw-chip--teal">{chip}</span>)}
                    </h3>
                    <p>{step.body}</p>
                    {step.copy && (
                      <div className="sw-copycards">
                        {step.copy.map((item) => (
                          <CopyCode key={item.id} value={item.value} label={item.label} hint={item.hint} />
                        ))}
                      </div>
                    )}
                    {step.url && <CopyCode value={step.url} label="Studio 地址（连着热点时）" hint={step.urlHint} />}
                    {step.list && (
                      <ul className="sw-tl__list">
                        {step.list.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="sw-address">
              <span id="wifi" className="sw-anchor" aria-hidden="true" />
              <div className="sw-address__head">
                <p className="sw-kicker">配网完成之后</p>
                <h3 className="sw-h3">连着家里 WiFi，用哪个地址打开 Studio？</h3>
                <p className="sw-address__lead">{swAccessNote}</p>
              </div>
              <div className="sw-address__grid">
                {swAccessPaths.map((path) => (
                  <article key={path.id} className={`sw-addr sw-addr--${path.accent}`}>
                    <div className="sw-addr__top">
                      <span className="sw-addr__tag">{path.tag}</span>
                      <h4>{path.label}</h4>
                    </div>
                    {path.copyable ? (
                      <CopyCode value={path.copy} label="地址" />
                    ) : (
                      <div className="sw-addr__example">
                        <code>{path.example}</code>
                        <span className="sw-addr__example-tag">示例</span>
                      </div>
                    )}
                    <p className="sw-addr__hint">{path.hint}</p>
                  </article>
                ))}
              </div>

              <div className="sw-proxy">
                <div className="sw-proxy__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l8 4v5c0 4.4-3.2 7.7-8 9-4.8-1.3-8-4.6-8-9V7l8-4z" />
                    <path d="M12 8v4M12 15.5v.2" />
                  </svg>
                </div>
                <div>
                  <h4>{swProxy.title}</h4>
                  <ul>
                    {swProxy.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="sw-address__alt">{swWifiAlt}</p>
            </div>

            <div className="notice notice--warn sw-security">
              <span className="sw-security__badge" aria-hidden="true">
                !
              </span>
              <div>
                <strong>热点密码是公开的，Studio 默认又没有登录密码。</strong>
                <p>{swHotspotSecurity}</p>
              </div>
            </div>
          </section>

          {/* ================= 04 studio checklist ================= */}
          <section id="studio" className="sw-sec" aria-label="Studio 上手清单">
            <SectionHead
              num="04"
              kicker="STUDIO ONBOARDING"
              title="Studio 上手清单：6 步，从零位到走路"
              lead="烧好卡、配好网，打开 Studio 的总览页。清单从上往下做，每一步都有人带着；第一次做，别跳步。"
            />

            <div className="sw-ui-explain card">
              <p className="sw-ui-explain__intro">{swStudioUi.intro}</p>
              <ul className="sw-ui-btns">
                {swStudioUi.buttons.map((button) => (
                  <li key={button.label}>
                    <span className={`sw-fauxbtn sw-fauxbtn--${button.tone}`} aria-hidden="true">
                      {button.label}
                    </span>
                    <span>{button.desc}</span>
                  </li>
                ))}
              </ul>
              <p className="sw-ui-estop">
                <span className="sw-ui-estop__dot" aria-hidden="true" />
                {swStudioUi.estop}
              </p>
            </div>

            <details className="sw-details">
              <summary>
                <span className="sw-details__plus" aria-hidden="true">
                  +
                </span>
                <span className="sw-details__text">
                  <strong>{swServoId.title}</strong>
                  <span>{swServoId.meta}</span>
                </span>
                <span className="sw-details__hint" aria-hidden="true">
                  <ChevronIcon />
                </span>
              </summary>
              <div className="sw-details__body">
                <p>{swServoId.intro}</p>
                <ol className="sw-details__steps">
                  {swServoId.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <CopyCode value={swServoId.serial} label="串口" hint="在 Studio 舵机页选这个串口，再点「开始调舵机」。" />
                <p className="sw-details__more">{swServoId.more}</p>
              </div>
            </details>

            <ol className="sw-steps">
              {swStudioSteps.map((step) => (
                <li key={step.id} className={`sw-step sw-step--${step.id}`}>
                  <div className="sw-step__rail" aria-hidden="true">
                    <span className="sw-step__num">{step.num}</span>
                  </div>
                  <div className="sw-step__card">
                    <div className="sw-step__top">
                      <h3 className="sw-step__title">{step.title}</h3>
                      <div className="sw-step__where">
                        <span className="sw-where">{step.where}</span>
                        {step.chip && <span className="sw-chip sw-chip--teal">{step.chip}</span>}
                      </div>
                    </div>
                    <p className="sw-step__body">{step.body}</p>

                    {step.keyNumber && (
                      <div className="sw-keynum">
                        <span className="sw-keynum__big">{step.keyNumber.value}</span>
                        <span className="sw-keynum__label">{step.keyNumber.label}</span>
                        <span className="sw-keynum__hint">{step.keyNumber.hint}</span>
                      </div>
                    )}

                    {step.extra && (
                      <div className="sw-mini">
                        <p className="sw-mini__title">
                          <span aria-hidden="true">＋</span>
                          {step.extra.title}
                        </p>
                        <ul className="sw-mini__list">
                          {step.extra.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {step.skip && (
                      <p className="sw-step__skip">
                        <strong>以前校过 / 想先跳过？</strong>
                        {step.skip}
                      </p>
                    )}

                    {step.before && (
                      <div className="sw-callout sw-callout--warn">
                        <span className="sw-callout__icon" aria-hidden="true">
                          !
                        </span>
                        <p>
                          <strong>写之前：</strong>
                          {step.before}
                        </p>
                      </div>
                    )}

                    {step.danger && (
                      <div className="sw-callout sw-callout--danger">
                        <span className="sw-callout__icon" aria-hidden="true">
                          !
                        </span>
                        <p>{step.danger}</p>
                      </div>
                    )}

                    {step.after && (
                      <ul className="sw-step__after">
                        {step.after.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    )}

                    {step.warn && (
                      <div className="sw-callout sw-callout--warn">
                        <span className="sw-callout__icon" aria-hidden="true">
                          !
                        </span>
                        <p>{step.warn}</p>
                      </div>
                    )}

                    {step.tip && <p className="sw-step__tip">{step.tip}</p>}

                    {step.link && (
                      <button type="button" className="sw-jump" onClick={() => jump(step.link.id)}>
                        {step.link.label} <span aria-hidden="true">↓</span>
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* ================= 05 gamepad ================= */}
          <section id="gamepad" className="sw-sec" aria-label="手柄键位">
            <SectionHead
              num="05"
              kicker="GAMEPAD"
              title="手柄：先记三个键，其余慢慢来"
              lead="按 Xbox 手柄的位置说。第一次上手，只要记住 Start、Select 和两个摇杆；其余键等试动作时再查表。"
            />

            <div className="sw-quick">
              {swQuickKeys.map((key) => (
                <article key={key.id} className={`sw-quick__card sw-quick__card--${key.tone}`}>
                  <div className="sw-quick__key">
                    <Keycap tone={key.tone === 'danger' ? 'danger' : 'yellow'}>{key.key}</Keycap>
                  </div>
                  <h3>{key.title}</h3>
                  <p>{key.body}</p>
                </article>
              ))}
            </div>

            <div className="sw-padrow">
              <div className="sw-pad">
                <GamepadArt />
                <div className="sw-padb" aria-label="手柄键位速查（手机版）">
                  <div className="sw-padb__group">
                    <p className="sw-padb__label">中间</p>
                    <p className="sw-padb__row">
                      <Keycap tone="danger">Select</Keycap> 短按急停 · 按住 2 秒坐下 + 卸力 + 关机
                    </p>
                    <p className="sw-padb__row">
                      <Keycap tone="yellow">Start</Keycap> 第一次按站起 · 再按走 / 停
                    </p>
                  </div>
                  <div className="sw-padb__group">
                    <p className="sw-padb__label">左手</p>
                    <p className="sw-padb__row">
                      <Keycap>左摇杆</Keycap> 走
                    </p>
                    <p className="sw-padb__row">
                      <Keycap>十字键</Keycap> 下 坐/站 · 右 重启舵机 · 上按住 3 秒 轮滑切换
                    </p>
                  </div>
                  <div className="sw-padb__group">
                    <p className="sw-padb__label">右手</p>
                    <p className="sw-padb__row">
                      <Keycap>右摇杆</Keycap> 转
                    </p>
                    <p className="sw-padb__row">
                      <Keycap>A</Keycap> 捡物 · <Keycap>X</Keycap> 前滚翻 · <Keycap>Y</Keycap> 头部 · <Keycap>B</Keycap> 姿态
                    </p>
                    <p className="sw-padb__row">
                      <Keycap>LB</Keycap> 左脚踢 · <Keycap>RB</Keycap> 右脚踢 · <Keycap>扳机</Keycap> 张嘴
                    </p>
                  </div>
                </div>
                <p className="sw-pad__caption">
                  原创示意图，按 Xbox 手柄位置画。示意图只标位置与默认功能；键值以下表和 Studio 实际设置为准。
                </p>
              </div>

              <aside className="sw-padnotes" aria-label="手柄使用提示">
                {swGamepadNotes.map((note) => (
                  <div key={note.title} className={`sw-padnote sw-padnote--${note.tone}`}>
                    <p className="sw-padnote__title">{note.title}</p>
                    <p className="sw-padnote__body">{note.body}</p>
                  </div>
                ))}
                <p className="sw-padnotes__models">
                  每个动作对应哪个模型，见镜像里的{' '}
                  <ExtLink href={swLinks.modelsDoc}>/usr/share/doc/microduck/模型说明.txt</ExtLink>。
                </p>
              </aside>
            </div>

            <div className="sw-keytable-wrap">
              <div className="sw-keytable__head">
                <p className="sw-kicker">默认键位 · 按 Xbox 手柄位置</p>
                <p className="sw-keytable__sub">2026.12.9 起可在「手柄 → 按键设置」里逐键改（需装配套驱动）；Start、Select 锁定。以你卡上实际设置为准。</p>
              </div>
              <table className="sw-keytable">
                <caption className="sw-sr">MicroDuck 手柄默认键位表</caption>
                <thead>
                  <tr>
                    <th scope="col">按键</th>
                    <th scope="col">做什么</th>
                    <th scope="col">备注</th>
                  </tr>
                </thead>
                <tbody>
                  {swGamepadKeys.map((row) => (
                    <tr key={row.action} className={row.tone ? `is-${row.tone}` : undefined}>
                      <th scope="row">
                        <span className="sw-keycaps">
                          {row.keys.map((key) => (
                            <Keycap key={key} tone={row.tone === 'danger' ? 'danger' : row.tone === 'yellow' ? 'yellow' : 'plain'}>
                              {key}
                            </Keycap>
                          ))}
                        </span>
                      </th>
                      <td className="sw-keytable__action">{row.action}</td>
                      <td className={`sw-keytable__note${row.note ? '' : ' is-empty'}`}>{row.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ================= 06 safety ================= */}
          <section id="safety" className="sw-sec" aria-label="安全与急停">
            <span id="estop" className="sw-anchor" aria-hidden="true" />
            <div className="sw-band sw-band--danger">
              <div className="sw-safety__head">
                <div className="sw-stop" aria-hidden="true">
                  <svg viewBox="0 0 100 100">
                    <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="#cf3f2d" stroke="#17191e" strokeWidth="4" />
                    <text x="50" y="58" textAnchor="middle" fontFamily="'Bahnschrift', 'Arial Narrow', sans-serif" fontWeight="800" fontSize="21" fill="#fffdf7" letterSpacing="1">
                      STOP
                    </text>
                  </svg>
                </div>
                <div>
                  <p className="sw-sechead__meta">
                    <span className="sw-sechead__num">06</span>
                    <span className="sw-sechead__kicker">SAFETY &amp; E-STOP</span>
                  </p>
                  <h2 className="sw-sechead__title">安全与急停：先学会让它软下来</h2>
                  <p className="sw-sechead__lead">
                    鸭子力气不小，也可能突然倒。记住三件事：怎么卸力、摔倒后不会自动卸力、低电量不会自动关机。
                  </p>
                </div>
              </div>

              <div className="sw-estop">
                {swEstop.map((item) => (
                  <article key={item.id} className={`sw-estop__card sw-estop__card--${item.tone}`}>
                    <div className="sw-estop__tagline">
                      <span className="sw-estop__tag">{item.tag}</span>
                      {item.big && <span className="sw-estop__big">{item.big}</span>}
                    </div>
                    {item.id === 'studio' && (
                      <div className="sw-studiomock" aria-hidden="true">
                        <span className="sw-studiomock__dots">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="sw-studiomock__name">Microduck Studio</span>
                        <span className="sw-studiomock__right">
                          <span className="sw-studiomock__btn">卸力</span>
                          <span className="sw-studiomock__key">空格</span>
                        </span>
                      </div>
                    )}
                    {item.id !== 'studio' && (
                      <div className="sw-estop__keymock" aria-hidden="true">
                        <span className="sw-estop__keypill">Select</span>
                        {item.id === 'select-hold' ? (
                          <span className="sw-estop__hold">
                            <i />
                            <i />
                            <i />
                            <span>2s</span>
                          </span>
                        ) : (
                          <span className="sw-estop__tap">短按</span>
                        )}
                      </div>
                    )}
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>

              <ul className="sw-mantra" aria-label="急停口诀">
                {swMantra.map((line, index) => (
                  <li key={line}>
                    <span className="sw-mantra__num" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {line}
                  </li>
                ))}
              </ul>

              <div className="sw-defaults">
                {swDefaultBehaviors.map((item) => (
                  <article key={item.id} className={`sw-default sw-default--${item.tone}`}>
                    <div className="sw-default__num" aria-hidden="true">
                      {item.num}
                    </div>
                    <div>
                      <p className="sw-default__kicker">{item.kicker}</p>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </div>
                  </article>
                ))}
              </div>

              <ul className="sw-safetygrid">
                {swSafetyRules.map((rule) => (
                  <li key={rule.id} className={`sw-safetyrule sw-safetyrule--${rule.tone}`}>
                    <span className="sw-safetyrule__dot" aria-hidden="true" />
                    <div>
                      <h4>{rule.title}</h4>
                      <p>{rule.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ================= 07 troubleshoot ================= */}
          <section id="troubleshoot" className="sw-sec" aria-label="首跑故障速查">
            <span id="faq" className="sw-anchor" aria-hidden="true" />
            <SectionHead
              num="07"
              kicker="TROUBLESHOOTING"
              title="首跑故障速查：按症状找"
              lead="第一次跑最容易卡在热点、地址、代理和 IMU 这四件事上。先按症状对号，再动手。"
            />

            <div className="sw-triage">
              <span className="sw-triage__label">先问自己三句</span>
              <ol>
                {swTriage.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
            </div>

            <div className="sw-troubles">
              {swTroubles.map((item) => (
                <article key={item.id} className={`sw-trouble${item.id === 'imu-missing' || item.id === 'proxy' ? ' sw-trouble--wide' : ''}`}>
                  <div className="sw-trouble__top">
                    <span className="sw-trouble__tag">{item.tag}</span>
                    <h3>{item.q}</h3>
                  </div>
                  <ul className="sw-trouble__list">
                    {item.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                  {item.cmd && <CopyCode value={item.cmd} label="SSH 里运行" hint={item.cmdNote} />}
                </article>
              ))}
            </div>

            <div className="sw-help">
              <div className="sw-help__badge" aria-hidden="true">
                ?
              </div>
              <div className="sw-help__body">
                <h3>{swHelp.title}</h3>
                <ol className="sw-help__steps">
                  {swHelp.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <p className="sw-help__note">{swHelp.note}</p>
              </div>
              <a className="btn btn--dark btn--sm sw-help__link" href="#/pitfalls">
                更多翻车现场 <span className="btn__arrow">→</span>
              </a>
            </div>
          </section>

          {/* ================= 08 updates & license ================= */}
          <section id="updates" className="sw-sec" aria-label="更新与许可">
            <SectionHead
              num="08"
              kicker="UPDATES · LICENSE"
              title="更新、许可与跑通之后"
              lead="第一次跑通以后，软件更新走 Studio；镜像和模型有使用边界，别踩线。"
            />

            <div className="sw-updategrid">
              <article className="sw-update card card--shadow">
                <span id="update" className="sw-anchor" aria-hidden="true" />
                <div className="sw-update__top">
                  <span className="pill pill--yellow">软件更新</span>
                  <span className="mono sw-update__path">Studio → 设置 → 软件更新</span>
                </div>
                <h3 className="sw-h3">最新正式软件：{swUpdates.latest.version}</h3>
                <p className="sw-update__lead">
                  更新入口只有一个：<strong>Studio → 设置 → 软件更新</strong>，按页面提示检查更新、确认安装。下面两个版本按 2026-12-15
                  的发布页记录，以更新页和 Releases 实际显示为准。
                </p>
                <div className="sw-versions">
                  <div className="sw-version sw-version--latest">
                    <div className="sw-version__head">
                      <span className="sw-version__tag">最新</span>
                      <strong>{swUpdates.latest.version}</strong>
                    </div>
                    <p>
                      {swUpdates.latest.date} 发布 · {swUpdates.latest.note}
                    </p>
                  </div>
                  <div className="sw-version">
                    <div className="sw-version__head">
                      <span className="sw-version__tag">12 月初</span>
                      <strong>{swUpdates.early.version}</strong>
                    </div>
                    <p>
                      {swUpdates.early.date} 发布 · {swUpdates.early.note}
                    </p>
                  </div>
                </div>
                <ul className="sw-update__list">
                  {swUpdates.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div className="sw-update__links">
                  <ExtLink href={swLinks.softwareLatest}>{swUpdates.latest.version} 发布说明 →</ExtLink>
                  <ExtLink href={swLinks.software1203}>{swUpdates.early.version} 发布说明 →</ExtLink>
                  <ExtLink href={swLinks.stock1104}>原版 1104 原卡准备说明 →</ExtLink>
                </div>
                <div className="notice notice--info sw-update__caution">
                  <WarnIcon />
                  <div>{swUpdates.caution}</div>
                </div>
              </article>

              <article className="sw-license card card--shadow">
                <span id="license" className="sw-anchor" aria-hidden="true" />
                <div className="sw-license__top">
                  <span className="pill pill--ink">许可边界</span>
                  <span className="sw-license__stamp" aria-hidden="true">
                    NON-COMMERCIAL
                  </span>
                </div>
                <h3 className="sw-h3">{swLicense.lead}</h3>
                <div className="sw-license__bans">
                  <span>✕ 不卖烧好的卡</span>
                  <span>✕ 不随 HAT / 整机 / 套件预装或分发</span>
                  <span>✕ 不用于收费服务</span>
                </div>
                <ul className="sw-license__list">
                  {swLicense.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div className="sw-license__docs">
                  {swLicense.docs.map((doc) => (
                    <ExtLink key={doc.url} href={doc.url}>
                      {doc.label} →
                    </ExtLink>
                  ))}
                </div>
                <p className="sw-license__aside">
                  模型是作者的个人非商业许可，不是开源许可；发布页和镜像里的三份 txt 是最终依据。
                </p>
              </article>
            </div>

            <details className="sw-details sw-details--adv">
              <summary>
                <span className="sw-details__plus" aria-hidden="true">
                  +
                </span>
                <span className="sw-details__text">
                  <strong>进阶：不需要也能用</strong>
                  <span>SSH、没有 WiFi 的户外用法、本机登录、摄像头 / ToF、登录密码</span>
                </span>
                <span className="sw-details__hint" aria-hidden="true">
                  <ChevronIcon />
                </span>
              </summary>
              <div className="sw-details__body">
                <div className="sw-advgrid">
                  {swAdvanced.map((item) => (
                    <article key={item.id} className="sw-adv">
                      <h4>{item.title}</h4>
                      <p>{item.body}</p>
                      {item.cmd && <CopyCode value={item.cmd} label="命令 / 地址" />}
                      {item.link && (
                        <ExtLink href={item.link.href}>{item.link.label} →</ExtLink>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </details>

            <div className="sw-source">
              <div className="sw-source__main">
                <p className="sw-kicker">{swSource.title}</p>
                {swSource.lines.map((line) => (
                  <p key={line} className="sw-source__line">
                    {line}
                  </p>
                ))}
              </div>
              <ul className="sw-source__links">
                {swSource.links.map((link) => (
                  <li key={link.url}>
                    <ExtLink href={link.url}>{link.label} ↗</ExtLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
