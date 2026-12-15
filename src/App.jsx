import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import { ProgressProvider } from './lib/progress.jsx'
import HomePage from './pages/HomePage.jsx'
import RoutesPage from './pages/RoutesPage.jsx'
import GuidePage from './pages/GuidePage.jsx'
import BomPage from './pages/BomPage.jsx'
import WiringPage from './pages/WiringPage.jsx'
import SoftwarePage from './pages/SoftwarePage.jsx'
import PitfallsPage from './pages/PitfallsPage.jsx'
import ResourcesPage from './pages/ResourcesPage.jsx'

const PAGE_META = {
  '/': { title: 'MicroDuck 手搓手册 · 从零装出一只机器鸭', component: HomePage },
  '/routes': { title: '选路线 · MicroDuck 手搓手册', component: RoutesPage },
  '/guide': { title: '手搓步骤 · MicroDuck 手搓手册', component: GuidePage },
  '/bom': { title: '采购清单 · MicroDuck 手搓手册', component: BomPage },
  '/wiring': { title: '接线图 · MicroDuck 手搓手册', component: WiringPage },
  '/software': { title: '首跑与操控 · MicroDuck 手搓手册', component: SoftwarePage },
  '/pitfalls': { title: '翻车急救 · MicroDuck 手搓手册', component: PitfallsPage },
  '/resources': { title: '资料库 · MicroDuck 手搓手册', component: ResourcesPage },
}

function readRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  // Ignore plain in-page anchors such as #main-content; they are not routes.
  if (!raw.startsWith('/')) return null
  const [pathPart, queryPart = ''] = raw.split('?')
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`
  return {
    path: PAGE_META[path] ? path : '/',
    query: new URLSearchParams(queryPart),
    unknown: !PAGE_META[path],
  }
}

export default function App() {
  const [route, setRoute] = useState(() => readRoute() || { path: '/', query: new URLSearchParams(), unknown: false })

  useEffect(() => {
    const onHash = () => {
      const next = readRoute()
      if (next) setRoute(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const { path, query } = route
  const meta = PAGE_META[path]

  useEffect(() => {
    document.title = meta.title
    const focus = query.get('focus')
    if (focus) {
      // Wait for the page to paint, then scroll to the requested block.
      const timer = window.setTimeout(() => {
        const el = document.getElementById(focus)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
      return () => window.clearTimeout(timer)
    }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [path, query, meta.title])

  const navigate = useCallback((to) => {
    window.location.hash = to
  }, [])

  const skipToContent = useCallback((event) => {
    // A normal #main-content jump would fool the hash router; handle it in JS.
    event.preventDefault()
    const main = document.getElementById('main-content')
    if (!main) return
    main.focus({ preventScroll: true })
    main.scrollIntoView({ block: 'start' })
  }, [])

  const Page = meta.component

  return (
    <ProgressProvider>
      <div className="app">
        <a className="skip-link" href="#main-content" onClick={skipToContent}>
          跳到正文
        </a>
        <Header currentPath={path} onNavigate={navigate} />
        <main id="main-content" key={path} tabIndex={-1}>
          <Page query={query} onNavigate={navigate} />
        </main>
        <Footer onNavigate={navigate} />
      </div>
    </ProgressProvider>
  )
}
