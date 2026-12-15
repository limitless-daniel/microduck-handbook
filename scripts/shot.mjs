#!/usr/bin/env node
// Quick screenshot helper for design iteration.
// Usage: node scripts/shot.mjs <url> <outfile.png> [width=1440] [height=1000] [full=1]
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const [url = 'http://127.0.0.1:4173/', out = 'qa/shot.png', w = '1440', h = '1000', full = '1'] = process.argv.slice(2)
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)
const executablePath = chromeCandidates.find((p) => existsSync(p))
if (!executablePath) {
  console.error('No Chrome/Edge executable found. Set CHROME_PATH.')
  process.exit(1)
}
const outPath = resolve(out)
await mkdir(dirname(outPath), { recursive: true })
const browser = await chromium.launch({ executablePath, headless: true })
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1 })
const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})
page.on('pageerror', (err) => errors.push(err.message))
await page.goto(url, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts?.ready)
await page.waitForTimeout(900)
if (full === '1') {
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight)
  if (pageHeight > 16000) {
    console.warn(
      `提示：页面高 ${pageHeight}px，超过 Chromium 约 16384px 的整页截图纹理上限，整页图可能重复/错位；长页面请改用视口或分段截图。`,
    )
  }
  // Walk the page so IntersectionObserver reveals every section, then return to top.
  await page.evaluate(async () => {
    const step = Math.max(360, Math.floor(window.innerHeight * 0.75))
    const height = () => document.documentElement.scrollHeight
    for (let y = 0; y < height(); y += step) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 70))
    }
    window.scrollTo(0, 0)
    await new Promise((resolve) => setTimeout(resolve, 500))
  })
}
await page.screenshot({ path: outPath, fullPage: full === '1' })
console.log(`Saved ${outPath}${errors.length ? ` | console errors: ${errors.join(' | ')}` : ''}`)
await browser.close()
