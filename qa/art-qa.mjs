#!/usr/bin/env node
// QA checks for the illustration deliverables (DuckHero / DuckMark / DuckMini).
// Usage: node qa/art-qa.mjs [url]
import { chromium } from 'playwright-core'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const url = process.argv[2] || 'http://127.0.0.1:4173/'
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

const faviconUri = readFileSync(resolve('qa/art-favicon-datauri.txt'), 'utf8').trim()
const browser = await chromium.launch({ executablePath, headless: true })
const results = []
const ok = (name, pass, detail = '') => {
  results.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

// ---------- 1. desktop page ----------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts?.ready)
  await page.waitForTimeout(900)
  ok('home desktop: no console/page errors', errors.length === 0, errors.join(' | '))

  const info = await page.evaluate(async (favUri) => {
    const cs = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const s = getComputedStyle(el)
      return { animationName: s.animationName, animationDuration: s.animationDuration }
    }
    const rect = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }
    }
    const fav = await new Promise((res) => {
      const img = new Image()
      img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight })
      img.onerror = () => res(null)
      img.src = favUri
    })
    return {
      headerMark: rect('.site-header .brand__mark'),
      footerMark: rect('.site-footer .brand__mark'),
      heroArt: rect('.home-hero__art'),
      heroStage: rect('.home-hero__art-stage'),
      heroCard: rect('.home-hero__art-card'),
      mini: rect('.site-footer__art svg'),
      anim: {
        float: cs('.duck-hero__float'),
        lid: cs('.duck-hero__lid'),
        spark: cs('.duck-hero__spark'),
        mini: cs('.duck-mini__float'),
      },
      favicon: fav,
      heroSvgText: [...document.querySelectorAll('.home-hero__art text')].length,
    }
  }, faviconUri)

  ok('header mark is 38px', info.headerMark?.w === 38 && info.headerMark?.h === 38, JSON.stringify(info.headerMark))
  ok('footer mark is 38px', info.footerMark?.w === 38 && info.footerMark?.h === 38, JSON.stringify(info.footerMark))
  ok('hero art rendered', !!info.heroArt && info.heroArt.w > 300, JSON.stringify(info.heroArt))
  ok(
    'hero art fits its clipped stage',
    !!info.heroStage &&
      info.heroArt.x >= info.heroStage.x - 0.5 &&
      info.heroArt.y >= info.heroStage.y - 0.5 &&
      info.heroArt.x + info.heroArt.w <= info.heroStage.x + info.heroStage.w + 0.5 &&
      info.heroArt.y + info.heroArt.h <= info.heroStage.y + info.heroStage.h + 0.5,
    `art=${JSON.stringify(info.heroArt)} stage=${JSON.stringify(info.heroStage)}`,
  )
  ok('footer mini rendered at ~260px', !!info.mini && info.mini.w > 200, JSON.stringify(info.mini))
  ok('hero float animation active', info.anim.float?.animationName === 'duck-bob', JSON.stringify(info.anim.float))
  ok('lens blink animation active', info.anim.lid?.animationName === 'duck-blink', JSON.stringify(info.anim.lid))
  ok('sparkle animation active', info.anim.spark?.animationName === 'duck-twinkle', JSON.stringify(info.anim.spark))
  ok('mini float animation active', info.anim.mini?.animationName === 'duck-mini-bob', JSON.stringify(info.anim.mini))
  ok('hero SVG contains no text labels', info.heroSvgText === 0, `text nodes: ${info.heroSvgText}`)
  ok('favicon data URI decodes to 64×64', info.favicon?.w === 64 && info.favicon?.h === 64, JSON.stringify(info.favicon))

  // force the camera shutter closed and capture the hero card for visual inspection
  await page.evaluate(() => {
    const lid = document.querySelector('.duck-hero__lid')
    const arc = document.querySelector('.duck-hero__blink-line')
    if (lid) {
      lid.style.animation = 'none'
      lid.style.transform = 'scaleY(1)'
    }
    if (arc) {
      arc.style.animation = 'none'
      arc.style.opacity = '1'
    }
    const floats = document.querySelectorAll('.duck-hero__float, .duck-hero__shadow, .duck-hero__spark')
    floats.forEach((el) => {
      el.style.animation = 'none'
    })
  })
  await page.waitForTimeout(200)
  await page.locator('.home-hero__art-card').screenshot({ path: resolve('qa/art-blink-check.png') })
  console.log('Saved qa/art-blink-check.png')

  // clean footer strip (hide the sticky header so it does not sit over the footer)
  await page.evaluate(() => {
    const header = document.querySelector('.site-header')
    if (header) header.style.display = 'none'
  })
  await page.locator('.site-footer').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.locator('.site-footer').screenshot({ path: resolve('qa/art-footer-mini.png') })
  console.log('Saved qa/art-footer-mini.png')
  await page.close()
}

// ---------- 2. reduced motion ----------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  const anim = await page.evaluate(() => {
    const cs = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const s = getComputedStyle(el)
      return { name: s.animationName, dur: s.animationDuration }
    }
    return {
      float: cs('.duck-hero__float'),
      lid: cs('.duck-hero__lid'),
      spark: cs('.duck-hero__spark'),
      mini: cs('.duck-mini__float'),
    }
  })
  ok(
    'reduced motion: hero/mini animations disabled',
    [anim.float, anim.lid, anim.spark, anim.mini].every((a) => a && a.name === 'none'),
    JSON.stringify(anim),
  )
  await page.close()
}

// ---------- 3. responsive widths ----------
for (const [w, h] of [
  [390, 844],
  [360, 780],
  [320, 700],
  [1024, 900],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const info = await page.evaluate(() => {
    const art = document.querySelector('.home-hero__art')
    const stage = document.querySelector('.home-hero__art-stage')
    const card = document.querySelector('.home-hero__art-card')
    const r = (el) => {
      if (!el) return null
      const b = el.getBoundingClientRect()
      return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), right: +b.right.toFixed(1), bottom: +b.bottom.toFixed(1) }
    }
    return {
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      art: r(art),
      stage: r(stage),
      card: r(card),
      mini: r(document.querySelector('.site-footer__art svg')),
      errors: [],
    }
  })
  ok(`${w}px: no horizontal page overflow`, info.scrollW <= info.innerW + 1, `scrollW=${info.scrollW} innerW=${info.innerW}`)
  ok(
    `${w}px: hero art inside stage & viewport`,
    !!info.art &&
      !!info.stage &&
      info.art.x >= info.stage.x - 0.5 &&
      info.art.right <= info.stage.right + 0.5 &&
      info.art.x >= 0 &&
      info.art.right <= info.innerW,
    `art=${JSON.stringify(info.art)} stage=${JSON.stringify(info.stage)}`,
  )
  ok(`${w}px: no console/page errors`, errors.length === 0, errors.join(' | '))
  if (w === 390) {
    await page.locator('.home-hero__art-card').screenshot({ path: resolve('qa/art-mobile-card.png') })
    console.log('Saved qa/art-mobile-card.png')
    await page.evaluate(() => {
      const header = document.querySelector('.site-header')
      if (header) header.style.display = 'none'
    })
    await page.locator('.site-footer__cta').scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    await page.locator('.site-footer__cta').screenshot({ path: resolve('qa/art-mobile-footer.png') })
    console.log('Saved qa/art-mobile-footer.png')
  }
  await page.close()
}

await browser.close()
const failed = results.filter((r) => !r.pass)
console.log(`\n${results.length - failed.length}/${results.length} checks passed${failed.length ? ` — FAILED: ${failed.map((f) => f.name).join('; ')}` : ''}`)
process.exit(failed.length ? 1 : 0)
