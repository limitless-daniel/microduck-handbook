#!/usr/bin/env node
// Interaction + a11y QA for the wiring page.
// Usage: node qa/wiring-qa.mjs
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { WIRING_STEPS, WIRING_CHECKLIST, WIRING_OVERVIEW } from '../src/data/wiring.js'

const URL = 'http://127.0.0.1:4173/#/wiring'
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)
const executablePath = chromeCandidates.find((p) => existsSync(p))
if (!executablePath) {
  console.error('No Chrome/Edge executable found.')
  process.exit(1)
}

const failures = []
const fail = (msg) => {
  failures.push(msg)
  console.log(`  FAIL  ${msg}`)
}
const ok = (msg) => console.log(`  ok    ${msg}`)
const expect = (cond, msg) => (cond ? ok(msg) : fail(msg))

const browser = await chromium.launch({ executablePath, headless: true })
const errors = []

async function newPage(viewport) {
  const page = await browser.newPage({ viewport })
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return page
}

/* ---------------- Desktop: 10 steps + overview ---------------- */
console.log('\n== Desktop: steps ==')
const page = await newPage({ width: 1440, height: 1000 })
await page.goto(URL, { waitUntil: 'networkidle' })
await page.waitForTimeout(500)

const readState = () =>
  page.evaluate(() => {
    const q = (s) => [...document.querySelectorAll(s)]
    const activeStep = q('.wiring-steps [data-step]')
      .filter((b) => b.getAttribute('aria-current') === 'step')
      .map((b) => b.dataset.step)
    return {
      title: document.querySelector('.wiring-info__title')?.textContent?.trim(),
      kicker: document.querySelector('.wiring-info__kicker')?.textContent?.trim(),
      liveText: document.querySelector('.wiring-info__live')?.textContent || '',
      activeStep,
      nodes: Object.fromEntries(q('[data-node]').map((el) => [el.dataset.node, el.classList.contains('is-active') ? 'active' : el.classList.contains('is-dim') ? 'dim' : 'idle'])),
      wires: Object.fromEntries(q('[data-wire]').map((el) => [el.dataset.wire, el.classList.contains('is-active') ? 'active' : el.classList.contains('is-dim') ? 'dim' : 'idle'])),
      ports: Object.fromEntries(q('[data-port]').map((el) => [el.dataset.port, el.classList.contains('is-active') ? 'active' : el.classList.contains('is-soft') ? 'soft' : 'idle'])),
      railNow: document.querySelector('.wiring-rail__now')?.textContent?.trim(),
      scroll0: q('.wiring-canvas-scroll').map((el) => el.scrollLeft),
    }
  })

// Sanity: structure / a11y basics
const basics = await page.evaluate(() => {
  const stepButtons = [...document.querySelectorAll('.wiring-steps [data-step]')]
  const svg = document.querySelector('.wiring-svg')
  const live = document.querySelectorAll('[aria-live="polite"]')
  const checks = document.querySelectorAll('.wiring-check input[type="checkbox"]')
  const links = [...document.querySelectorAll('a[target="_blank"]')].map((a) => ({
    href: a.getAttribute('href'),
    rel: a.getAttribute('rel') || '',
  }))
  const tableRows = document.querySelectorAll('.wiring-table tbody tr:not(.wiring-table__group)').length
  const progress = document.querySelector('[role="progressbar"]')
  return {
    stepCount: stepButtons.length,
    stepNames: stepButtons.map((b) => b.textContent.replace(/\s+/g, ' ').trim()),
    svgRole: svg?.getAttribute('role'),
    svgLabelledby: svg?.getAttribute('aria-labelledby'),
    liveCount: live.length,
    checkCount: checks.length,
    tableRows,
    links,
    progress: progress ? { min: progress.getAttribute('aria-valuemin'), max: progress.getAttribute('aria-valuemax') } : null,
    canvasTabIndex: document.querySelector('.wiring-canvas-scroll')?.getAttribute('tabindex'),
    title: document.title,
  }
})
expect(basics.stepCount === 11, `11 step buttons (overview + 10) — got ${basics.stepCount}`)
expect(basics.svgRole === 'img' && basics.svgLabelledby, 'SVG has role=img + aria-labelledby')
expect(basics.liveCount >= 1, `aria-live region present (${basics.liveCount})`)
expect(basics.checkCount === WIRING_CHECKLIST.length, `checklist inputs = ${WIRING_CHECKLIST.length} — got ${basics.checkCount}`)
expect(basics.tableRows >= 11, `text wiring table rows = ${basics.tableRows}`)
expect(basics.progress?.max === String(WIRING_CHECKLIST.length), 'checklist progressbar max matches')
expect(basics.canvasTabIndex === '0', 'blueprint scroll container is focusable')
expect(
  basics.links.length > 0 && basics.links.every((l) => /noreferrer/.test(l.rel) && /noopener/.test(l.rel)),
  `external links (${basics.links.length}) all target=_blank + rel noreferrer noopener`,
)

// Overview state
let st = await readState()
expect(st.activeStep.join(',') === '0', 'overview: ALL is aria-current=step')
expect(st.title === WIRING_OVERVIEW.title, `overview title = ${WIRING_OVERVIEW.title}`)
expect(Object.values(st.nodes).every((v) => v === 'idle'), 'overview: every node idle (nothing dimmed)')
expect(Object.values(st.wires).every((v) => v === 'idle'), 'overview: every wire idle')
expect(st.liveText.includes(WIRING_OVERVIEW.title), 'overview: aria-live text includes title')

// Each of the 10 steps
for (const step of WIRING_STEPS) {
  await page.click(`.wiring-steps [data-step="${step.n}"]`)
  await page.waitForTimeout(140)
  st = await readState()
  const label = `step ${String(step.n).padStart(2, '0')}`
  expect(st.activeStep.join(',') === String(step.n), `${label}: aria-current=step on button ${step.n}`)
  expect(st.title === step.title, `${label}: info title "${step.title}"`)
  expect(st.kicker.includes(`STEP ${String(step.n).padStart(2, '0')}`), `${label}: kicker shows STEP ${String(step.n).padStart(2, '0')}`)
  const liveHasWarn = !step.warn || st.liveText.includes('注意')
  expect(st.liveText.includes(step.title) && liveHasWarn, `${label}: aria-live has title${step.warn ? ' + warning' : ''}`)
  const nodeOk = Object.entries(st.nodes).every(([id, v]) => v === (step.nodes.includes(id) ? 'active' : 'dim'))
  expect(nodeOk, `${label}: ${step.nodes.length} nodes active, ${Object.keys(st.nodes).length - step.nodes.length} dimmed`)
  if (!nodeOk) {
    const bad = Object.entries(st.nodes).filter(([id, v]) => v !== (step.nodes.includes(id) ? 'active' : 'dim'))
    console.log('        mismatched nodes:', JSON.stringify(bad))
  }
  const wireOk = Object.entries(st.wires).every(([id, v]) => v === (step.wires.includes(id) ? 'active' : 'dim'))
  expect(wireOk, `${label}: ${step.wires.length} wires active, ${Object.keys(st.wires).length - step.wires.length} dimmed`)
  if (!wireOk) {
    const bad = Object.entries(st.wires).filter(([id, v]) => v !== (step.wires.includes(id) ? 'active' : 'dim'))
    console.log('        mismatched wires:', JSON.stringify(bad))
  }
  const portOk = Object.entries(st.ports).every(([key, v]) => {
    const tokens = key.split(' ')
    const focused = tokens.some((t) => step.ports.includes(t))
    if (focused) return v === 'active'
    const board = key === 'CSI' ? 'radxa' : 'hat'
    return step.nodes.includes(board) ? v === 'soft' : v === 'idle'
  })
  expect(portOk, `${label}: ports focus = [${step.ports.join(', ')}]`)
  if (!portOk) console.log('        port states:', JSON.stringify(st.ports))

  if ([3, 7, 8, 10].includes(step.n)) {
    await page.locator('.wiring-canvas-card').screenshot({ path: resolve(`qa/wiring-step${step.n}-canvas.png`) })
  }
}

// Back to overview via next/prev chain & buttons
await page.click('.wiring-steps [data-step="10"]')
await page.waitForTimeout(100)
await page.click('.wiring-nav__btn:last-child')
await page.waitForTimeout(140)
st = await readState()
expect(st.activeStep.join(',') === '0' && st.title === WIRING_OVERVIEW.title, 'next on step 10 returns to overview')

/* ---------------- Keyboard ---------------- */
console.log('\n== Keyboard ==')
await page.click('.wiring-steps [data-step="3"]')
await page.waitForTimeout(100)
const activeStepNum = async () => {
  const s = await readState()
  return Number(s.activeStep[0] ?? -1)
}
const focusedStep = () =>
  page.evaluate(() => document.activeElement?.getAttribute?.('data-step') ?? null)

await page.keyboard.press('ArrowDown')
await page.waitForTimeout(80)
expect((await activeStepNum()) === 4, 'step list ArrowDown: 3 → 4')
expect((await focusedStep()) === '4', 'list arrow moves roving focus to step 4')
await page.keyboard.press('ArrowRight')
await page.waitForTimeout(80)
expect((await activeStepNum()) === 5, 'step list ArrowRight: 4 → 5')
await page.keyboard.press('ArrowUp')
await page.waitForTimeout(80)
expect((await activeStepNum()) === 4, 'step list ArrowUp: 5 → 4')
await page.keyboard.press('Home')
await page.waitForTimeout(80)
expect((await activeStepNum()) === 0, 'step list Home: → overview')
await page.keyboard.press('End')
await page.waitForTimeout(80)
expect((await activeStepNum()) === 10, 'step list End: → step 10')
await page.keyboard.press('ArrowLeft')
await page.waitForTimeout(80)
expect((await activeStepNum()) === 9, 'step list ArrowLeft: 10 → 9')

// Arrows while focus sits on a prev/next button (bench-level handler)
await page.click('.wiring-steps [data-step="6"]')
await page.waitForTimeout(80)
await page.locator('.wiring-nav__btn').last().click()
await page.waitForTimeout(80)
await page.keyboard.press('ArrowLeft')
await page.waitForTimeout(100)
expect((await activeStepNum()) === 6, 'ArrowLeft on next button: 7 → 6 (bench handler)')
await page.keyboard.press('ArrowRight')
await page.waitForTimeout(100)
expect((await activeStepNum()) === 7, 'ArrowRight on next button: 6 → 7')

// Arrows while focus sits on the blueprint scroll container must not flip the step
await page.locator('.wiring-canvas-scroll').focus()
await page.keyboard.press('ArrowRight')
await page.waitForTimeout(100)
expect((await activeStepNum()) === 7, 'ArrowRight inside blueprint scroll area does NOT flip step')

// Buttons: prev / next
await page.click('.wiring-steps [data-step="1"]')
await page.waitForTimeout(80)
await page.locator('.wiring-nav__btn').first().click()
await page.waitForTimeout(100)
expect((await activeStepNum()) === 0, 'prev on step 1 returns to overview')
await page.locator('.wiring-nav__btn').last().click()
await page.waitForTimeout(100)
expect((await activeStepNum()) === 1, 'next on overview goes to step 1')

/* ---------------- Checklist + persistence ---------------- */
console.log('\n== Checklist ==')
await page.evaluate(() => localStorage.removeItem('microduck.wiring.checklist.v1'))
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(400)
const countText = () => page.locator('.wiring-checklist__count').textContent()
expect((await countText()).replace(/\s+/g, '') === `已核对0/${WIRING_CHECKLIST.length}`, 'checklist starts at 0')
const firstId = WIRING_CHECKLIST[0].id
await page.locator('.wiring-check').nth(0).click()
await page.waitForTimeout(120)
expect((await countText()).replace(/\s+/g, '') === `已核对1/${WIRING_CHECKLIST.length}`, 'checking item 1 updates count to 1')
const stored = await page.evaluate(() => localStorage.getItem('microduck.wiring.checklist.v1'))
expect(stored && JSON.parse(stored).includes(firstId), 'checklist persisted to localStorage')
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(400)
expect((await countText()).replace(/\s+/g, '') === `已核对1/${WIRING_CHECKLIST.length}`, 'checklist survives reload')
for (let i = 1; i < WIRING_CHECKLIST.length; i += 1) {
  await page.locator('.wiring-check').nth(i).click()
  await page.waitForTimeout(45)
}
await page.waitForTimeout(200)
expect((await countText()).replace(/\s+/g, '') === `已核对${WIRING_CHECKLIST.length}/${WIRING_CHECKLIST.length}`, 'all items checked')
expect(await page.locator('.wiring-checklist__done').count() === 1, 'all-checked success notice appears')
expect(await page.locator('.wiring-meter span').evaluate((el) => el.style.width) === '100%', 'progress bar reaches 100%')
await page.locator('.wiring-reset').click()
await page.waitForTimeout(150)
expect((await countText()).replace(/\s+/g, '') === `已核对0/${WIRING_CHECKLIST.length}`, 'reset clears checklist')

/* ---------------- Mobile 390 ---------------- */
console.log('\n== Mobile 390 ==')
const mobile = await newPage({ width: 390, height: 844 })
await mobile.goto(URL, { waitUntil: 'networkidle' })
await mobile.waitForTimeout(500)
const overflow = () =>
  mobile.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    win: window.innerWidth,
    canvasScroll: (() => {
      const el = document.querySelector('.wiring-canvas-scroll')
      return el ? { left: Math.round(el.scrollLeft), max: el.scrollWidth - el.clientWidth, client: el.clientWidth, scroll: el.scrollWidth } : null
    })(),
    strip: (() => {
      const el = document.querySelector('.wiring-steps')
      return el ? { left: Math.round(el.scrollLeft), max: el.scrollWidth - el.clientWidth } : null
    })(),
  }))
let ov = await overflow()
expect(ov.doc <= ov.win && ov.body <= ov.win, `no page-level horizontal overflow (doc ${ov.doc} / body ${ov.body} / win ${ov.win})`)
expect(ov.canvasScroll && ov.canvasScroll.max > 0, `blueprint scrolls horizontally inside its card (${ov.canvasScroll?.max}px)`)
expect(ov.strip && ov.strip.max > 0, 'step strip scrolls horizontally')
const overviewLeft = ov.canvasScroll.left
await mobile.locator('.wiring-steps [data-step="7"]').click()
await mobile.waitForTimeout(800)
let mstate = await mobile.evaluate(() => ({
  title: document.querySelector('.wiring-info__title')?.textContent?.trim(),
  live: document.querySelector('.wiring-info__live')?.textContent || '',
  canvas: (() => {
    const el = document.querySelector('.wiring-canvas-scroll')
    return { left: Math.round(el.scrollLeft), max: el.scrollWidth - el.clientWidth }
  })(),
  strip: Math.round(document.querySelector('.wiring-steps').scrollLeft),
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
}))
expect(mstate.title === WIRING_STEPS[6].title, `tap step 7 chip: info updates to "${mstate.title}"`)
expect(mstate.canvas.left > overviewLeft, `tap step 7: blueprint auto-pans toward ToF (${overviewLeft} → ${mstate.canvas.left})`)
expect(mstate.strip > 0, `tap step 7: step strip auto-centers active chip (scrollLeft ${mstate.strip})`)
expect(mstate.doc <= mstate.win, 'still no page-level horizontal overflow after step change')
await mobile.locator('.wiring-nav__btn').last().click()
await mobile.waitForTimeout(700)
mstate = await mobile.evaluate(() => ({
  title: document.querySelector('.wiring-info__title')?.textContent?.trim(),
  canvas: Math.round(document.querySelector('.wiring-canvas-scroll').scrollLeft),
}))
expect(mstate.title === WIRING_STEPS[7].title, 'mobile next button: step 8 info updates')
expect(mstate.canvas > 0, 'mobile next button: blueprint auto-pans for step 8')
await mobile.goto(`${URL}?step=7`, { waitUntil: 'networkidle' })
await mobile.waitForTimeout(700)
// deep link
const deep = await newPage({ width: 1440, height: 1000 })
await deep.goto(`${URL}?step=5`, { waitUntil: 'networkidle' })
await deep.waitForTimeout(400)
const deepTitle = await deep.locator('.wiring-info__title').textContent()
expect(deepTitle.trim() === WIRING_STEPS[4].title, 'deep link ?step=5 opens step 5')
await deep.close()

/* ---------------- Responsive widths ---------------- */
console.log('\n== Responsive widths ==')
const widths = [
  [1440, 1000],
  [1280, 900],
  [1024, 768],
  [900, 1000],
  [768, 1024],
  [360, 780],
]
for (const [w, h] of widths) {
  await page.setViewportSize({ width: w, height: h })
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForTimeout(350)
  const o = await page.evaluate(() => {
    const scrollable = (el) => el.closest('.wiring-canvas-scroll, .wiring-steps')
    const offenders = [...document.querySelectorAll('.wiring-page *')]
      .filter((el) => {
        if (scrollable(el)) return false
        const r = el.getBoundingClientRect()
        return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1)
      })
      .slice(0, 6)
      .map((el) => `${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '').split(' ').join('.')}`)
    const canvas = document.querySelector('.wiring-canvas-scroll')
    return {
      doc: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      win: window.innerWidth,
      offenders,
      canvas: canvas ? { client: canvas.clientWidth, scroll: canvas.scrollWidth } : null,
      svg: Math.round(document.querySelector('.wiring-svg')?.getBoundingClientRect().width || 0),
    }
  })
  expect(o.doc <= o.win && o.body <= o.win, `${w}px: no page-level horizontal overflow (doc ${o.doc}, body ${o.body})`)
  expect(o.offenders.length === 0, `${w}px: no page content sticks out${o.offenders.length ? ` — ${o.offenders.join(', ')}` : ''}`)
  if (w >= 1024) {
    expect(o.canvas && o.canvas.scroll <= o.canvas.client + 1, `${w}px: blueprint fits its card (svg ${o.svg}px)`)
  } else if (w <= 900) {
    expect(o.canvas && o.canvas.scroll > o.canvas.client, `${w}px: blueprint scrolls inside its card (svg ${o.svg}px)`)
  }
}

/* ---------------- Wrap up ---------------- */
await mobile.close()
await page.close()
await browser.close()

console.log('\n== Console errors ==')
if (errors.length) {
  errors.forEach((e) => console.log(`  ERR   ${e}`))
  failures.push(`${errors.length} console/page error(s)`)
} else {
  console.log('  ok    no console errors / page errors')
}
console.log(`\n${failures.length ? `FAILED: ${failures.length} check(s)` : 'ALL CHECKS PASSED'}`)
process.exit(failures.length ? 1 : 0)
