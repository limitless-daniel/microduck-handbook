import { useEffect, useRef, useState } from 'react'
import DuckMark from './art/DuckMark.jsx'
import { useProgress } from '../lib/progress.jsx'

const NAV_ITEMS = [
  { label: '路线', path: '/routes', en: 'ROUTES' },
  { label: '手搓步骤', path: '/guide', en: 'GUIDE' },
  { label: '采购清单', path: '/bom', en: 'BOM' },
  { label: '接线图', path: '/wiring', en: 'WIRING' },
  { label: '首跑操控', path: '/software', en: 'FIRST RUN' },
  { label: '翻车急救', path: '/pitfalls', en: 'TROUBLESHOOT' },
  { label: '资料库', path: '/resources', en: 'LIBRARY' },
]

function ProgressRing({ percent }) {
  const radius = 10
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference
  return (
    <span className="ring" aria-hidden="true">
      <svg viewBox="0 0 26 26" aria-hidden="true" focusable="false">
        <circle className="ring__bg" cx="13" cy="13" r={radius} />
        <circle
          className="ring__fg"
          cx="13"
          cy="13"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
    </span>
  )
}

export default function Header({ currentPath, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { completed, total } = useProgress()
  const menuRef = useRef(null)

  useEffect(() => {
    setMenuOpen(false)
  }, [currentPath])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  const go = (event, path) => {
    event.preventDefault()
    setMenuOpen(false)
    onNavigate(path)
  }

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <a className="brand" href="#/" onClick={(event) => go(event, '/')} aria-label="MicroDuck 手搓手册 · 返回首页">
            <DuckMark className="brand__mark" />
            <span className="brand__text">
              <span className="brand__name">微鸭手搓手册</span>
              <span className="brand__sub">MicroDuck Field Manual</span>
            </span>
          </a>

          <nav className="nav" aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.path}
                href={`#${item.path}`}
                className={`nav__link${currentPath === item.path ? ' is-active' : ''}`}
                aria-current={currentPath === item.path ? 'page' : undefined}
                onClick={(event) => go(event, item.path)}
              >
                {item.label}
                <span className="nav__dot" aria-hidden="true" />
              </a>
            ))}
          </nav>

          <div className="nav__actions">
            <a
              className="nav__progress"
              href="#/guide"
              onClick={(event) => go(event, '/guide')}
              aria-label={`搭建进度：已完成 ${completed} / ${total} 步，前往手搓步骤`}
            >
              <ProgressRing percent={(completed / total) * 100} />
              <span>
                {completed}/{total}
              </span>
            </a>
            <button
              type="button"
              className="nav__menu-btn"
              aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M4 7h16M4 12h16M4 17h10" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu" ref={menuRef} role="dialog" aria-modal="true" aria-label="站点导航">
          <a
            className={`mobile-menu__link${currentPath === '/' ? ' is-active' : ''}`}
            href="#/"
            onClick={(event) => go(event, '/')}
          >
            总览 <span>HOME</span>
          </a>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.path}
              className={`mobile-menu__link${currentPath === item.path ? ' is-active' : ''}`}
              href={`#${item.path}`}
              aria-current={currentPath === item.path ? 'page' : undefined}
              onClick={(event) => go(event, item.path)}
            >
              {item.label} <span>{item.en}</span>
            </a>
          ))}
          <div className="mobile-menu__footer">
            <a className="btn btn--primary" href="#/guide" onClick={(event) => go(event, '/guide')}>
              从第 0 阶段开始 <span className="btn__arrow">→</span>
            </a>
            <span className="pill pill--soft">
              进度 {completed}/{total}
            </span>
          </div>
        </div>
      )}
    </>
  )
}
