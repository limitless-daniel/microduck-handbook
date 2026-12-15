#!/usr/bin/env node
// Focused mobile-390 acceptance check for the wiring page.
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { WIRING_STEPS, WIRING_CHECKLIST } from '../src/data/wiring.js'

const URL = 'http://127.0.0.1:4173/#/wiring'
const exe = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find(existsSync)
const browser = await chromium.launch({ executablePath: exe, headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(URL, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)

const out = []
const check = (name, pass, detail = '') => {
  out.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

// Touch target audit inside the interactive areas
const targets = await page.evaluate(() => {
  const pick = (sel, min = 40) => {
    const els = [...document.querySelectorAll(sel)]
    return {
      count: els.length,
      tooSmall: els
        .map((el) => ({ sel, r: el.getBoundingClientRect() }))
        .filter((x) => x.r.width > 0 && (x.r.height < min || x.r.width < min))
        .map((x) => `${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
    }
  }
  return {
    steps: pick('.wiring-step'),
    nav: pick('.wiring-nav__btn'),
    checks: pick('.wiring-check'),
    reset: pick('.wiring-reset'),
    links: [...document.querySelectorAll('.wiring-page a')].map((a) => ({
      text: a.textContent.trim().slice(0, 14),
      h: Math.round(a.getBoundingClientRect().height),
      w: Math.round(a.getBoundingClientRect().width),
    })).filter((a) => a.h > 0 && (a.h < 24 || a.w < 24)),
  }
})
check('step chips ≥ 40px tall', targets.steps.tooSmall.length === 0, JSON.stringify(targets.steps))
check('prev/next buttons ≥ 40px', targets.nav.tooSmall.length === 0, JSON.stringify(targets.nav))
check('checklist rows ≥ 40px tall', targets.checks.tooSmall.length === 0, JSON.stringify(targets.checks))
check('reset button ≥ 36px tall', targets.reset.tooSmall.filter((x) => parseInt(x, 10) < 36).length === 0, JSON.stringify(targets.reset))
console.log('small inline links (informational):', JSON.stringify(targets.links))

// Step 4 / 7 / 10 on mobile: click chip, check highlight + info + auto-pan, screenshot canvas in view
for (const n of [4, 7, 10]) {
  const step = WIRING_STEPS[n - 1]
  await page.locator(`.wiring-steps [data-step="${n}"]`).click()
  await page.waitForTimeout(900)
  const s = await page.evaluate((n) => {
    const nodes = [...document.querySelectorAll('[data-node]')]
    const wires = [...document.querySelectorAll('[data-wire]')]
    const btn = document.querySelector(`.wiring-steps [data-step="${n}"]`)
    const canvas = document.querySelector('.wiring-canvas-scroll')
    const strip = document.querySelector('.wiring-steps')
    return {
      title: document.querySelector('.wiring-info__title')?.textContent?.trim(),
      live: document.querySelector('.wiring-info__live')?.textContent || '',
      current: btn?.getAttribute('aria-current'),
      activeNodes: nodes.filter((el) => el.classList.contains('is-active')).map((el) => el.dataset.node),
      dimNodes: nodes.filter((el) => el.classList.contains('is-dim')).length,
      activeWires: wires.filter((el) => el.classList.contains('is-active')).map((el) => el.dataset.wire),
      canvasLeft: Math.round(canvas.scrollLeft),
      canvasMax: canvas.scrollWidth - canvas.clientWidth,
      stripLeft: Math.round(strip.scrollLeft),
      stripMax: strip.scrollWidth - strip.clientWidth,
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
    }
  }, n)
  const expectNodes = step.nodes
  const expectWires = step.wires
  check(
    `mobile step ${n}: highlight matches data`,
    s.title === step.title &&
      s.current === 'step' &&
      JSON.stringify([...s.activeNodes].sort()) === JSON.stringify([...expectNodes].sort()) &&
      JSON.stringify([...s.activeWires].sort()) === JSON.stringify([...expectWires].sort()) &&
      s.dimNodes > 0,
    `active nodes ${s.activeNodes.length}/${expectNodes.length}, wires ${s.activeWires.length}/${expectWires.length}, dim nodes ${s.dimNodes}`,
  )
  check(`mobile step ${n}: info + aria-live updated`, s.live.includes(step.title) && s.live.includes('注意'))
  check(`mobile step ${n}: canvas auto-panned (${s.canvasLeft}/${s.canvasMax})`, s.canvasLeft > 0)
  check(`mobile step ${n}: strip auto-centered (${s.stripLeft}/${s.stripMax})`, s.stripLeft > 0)
  check(`mobile step ${n}: no page overflow (${s.docW}/${s.winW})`, s.docW <= s.winW)
  await page.locator('.wiring-canvas-card').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await page.screenshot({ path: resolve(`qa/wiring-m-step${n}.png`) })
}

// Keyboard on mobile: ← / → after focusing a step chip
await page.locator('.wiring-steps [data-step="4"]').click()
await page.waitForTimeout(300)
const titleNow = () => page.locator('.wiring-info__title').textContent()
await page.keyboard.press('ArrowRight')
await page.waitForTimeout(250)
check('mobile keyboard →: step 4 → 5', (await titleNow()).trim() === WIRING_STEPS[4].title, (await titleNow()).trim())
await page.keyboard.press('ArrowLeft')
await page.waitForTimeout(250)
check('mobile keyboard ←: step 5 → 4', (await titleNow()).trim() === WIRING_STEPS[3].title, (await titleNow()).trim())

// Checklist + safety area on mobile
await page.locator('.wiring-checklist').scrollIntoViewIfNeeded()
await page.waitForTimeout(400)
await page.locator('.wiring-check').nth(0).click()
await page.waitForTimeout(300)
const cl = await page.evaluate(() => ({
  count: document.querySelector('.wiring-checklist__count')?.textContent.replace(/\s+/g, ''),
  checked: document.querySelectorAll('.wiring-check input:checked').length,
  safetyItems: document.querySelectorAll('.wiring-safety li').length,
  imuCard: !!document.querySelector('.wiring-sidecard--imu'),
  overflow: document.documentElement.scrollWidth <= window.innerWidth,
}))
check('checklist tap works on mobile', cl.checked === 1 && cl.count === `已核对1/${WIRING_CHECKLIST.length}`, JSON.stringify(cl))
check('safety card + IMU card present', cl.safetyItems === 7 && cl.imuCard)
check('no overflow in reference section', cl.overflow)

// Reset checklist so the shipped state is clean for the next viewer
await page.evaluate(() => localStorage.removeItem('microduck.wiring.checklist.v1'))

console.log('\nconsole errors:', errors.length ? errors.join(' | ') : 'none')
const failed = out.filter((x) => !x.pass)
console.log(`\n${failed.length ? `FAILED ${failed.length}` : 'ALL MOBILE CHECKS PASSED'}`)
await browser.close()
process.exit(failed.length || errors.length ? 1 : 0)
