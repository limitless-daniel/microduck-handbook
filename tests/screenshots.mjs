#!/usr/bin/env node
// Curated QA screenshots for the handbook. Outputs to qa/final/.
// Run: npm run shots   (requires Chrome/Edge; uses playwright-core)
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/'
const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const outDir = resolve(root, 'qa/final')
const CHROME = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean).find((candidate) => existsSync(candidate))
if (!CHROME) {
  console.error('No Chrome/Edge found. Set CHROME_PATH.')
  process.exit(1)
}

await rm(outDir, { recursive: true, force: true })
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const errors = []

async function makePage(width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${page.url()}: ${message.text()}`)
  })
  return { ctx, page }
}

async function go(page, path, wait = 800) {
  await page.goto(`${BASE}#${path}`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
  await page.waitForTimeout(wait)
  await page.evaluate(() => document.fonts?.ready)
}

async function revealAll(page) {
  await page.evaluate(async () => {
    const step = Math.max(360, Math.floor(window.innerHeight * 0.75))
    const height = () => document.documentElement.scrollHeight
    for (let y = 0; y < height(); y += step) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 55))
    }
    window.scrollTo(0, 0)
    await new Promise((resolve) => setTimeout(resolve, 450))
  })
}

async function shot(page, name, { fullPage = false, scrollTo = null } = {}) {
  if (scrollTo) {
    await page.evaluate((selector) => {
      if (selector.startsWith('#')) {
        const el = document.querySelector(selector)
        if (el) el.scrollIntoView({ block: 'start' })
      } else {
        const el = document.querySelector(selector)
        if (el) el.scrollIntoView({ block: 'start' })
      }
    }, scrollTo)
    await page.waitForTimeout(650)
  }
  if (fullPage) await revealAll(page)
  const path = resolve(outDir, name)
  await page.screenshot({ path, fullPage })
  console.log(`✓ ${name}`)
}

/* ---------------- desktop ---------------- */
{
  const { ctx, page } = await makePage(1440, 1000)
  await go(page, '/')
  await shot(page, 'home-desktop.png')
  await shot(page, 'home-desktop-full.png', { fullPage: true })

  await go(page, '/routes')
  await shot(page, 'routes-desktop.png', { fullPage: true })
  await page.locator('.routes-quiz__card').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: /亲手装一只/ }).click()
  await page.waitForTimeout(400)
  await page.getByRole('button', { name: /¥3,000 左右/ }).click()
  await page.waitForTimeout(400)
  await page.getByRole('button', { name: /能拧螺丝、会基础焊接/ }).click()
  await page.waitForTimeout(650)
  await page.locator('.routes-quiz__card').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await shot(page, 'routes-quiz-result.png')

  await go(page, '/bom')
  await shot(page, 'bom-desktop.png', { fullPage: true })
  await page.getByRole('tab', { name: /打印件/ }).click()
  await page.waitForTimeout(500)
  await page.locator('.bom-setcard').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await shot(page, 'bom-prints.png')

  await go(page, '/wiring')
  await shot(page, 'wiring-desktop.png', { fullPage: true })
  await page.locator('[data-step="4"]').click()
  await page.waitForTimeout(700)
  await page.locator('.wiring-bench, .wiring-app, .wiring-steps').first().scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await shot(page, 'wiring-step4.png')

  await go(page, '/software')
  await shot(page, 'software-desktop.png', { fullPage: true })
  await page.locator('#gamepad').scrollIntoViewIfNeeded()
  await page.waitForTimeout(550)
  await shot(page, 'software-gamepad.png')

  await go(page, '/guide')
  await shot(page, 'guide-desktop-top.png')
  await page.locator('#phase-p3').scrollIntoViewIfNeeded()
  await page.waitForTimeout(550)
  await shot(page, 'guide-desktop-p3.png')
  await page.locator('#phase-p7').scrollIntoViewIfNeeded()
  await page.waitForTimeout(550)
  await shot(page, 'guide-desktop-p7.png')

  await go(page, '/pitfalls')
  await shot(page, 'pitfalls-desktop.png', { fullPage: true })
  await page.locator('#safety').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await shot(page, 'pitfalls-safety.png')

  await go(page, '/resources')
  await shot(page, 'resources-desktop.png', { fullPage: true })
  await page.locator('#faq').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await shot(page, 'resources-faq.png')

  // print stylesheet snapshot
  await go(page, '/guide')
  await page.emulateMedia({ media: 'print' })
  await page.waitForTimeout(500)
  await page.screenshot({ path: resolve(outDir, 'guide-print.png') })
  await page.emulateMedia({ media: 'screen' })
  console.log('✓ guide-print.png')
  await ctx.close()
}

/* ---------------- mobile ---------------- */
{
  const { ctx, page } = await makePage(390, 844)
  await go(page, '/')
  await shot(page, 'home-mobile.png')
  await page.locator('.nav__menu-btn').click()
  await page.waitForTimeout(450)
  await shot(page, 'home-mobile-menu.png')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  await go(page, '/routes')
  await shot(page, 'routes-mobile.png')
  await page.locator('.routes-quiz__card').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await shot(page, 'routes-mobile-quiz.png')

  await go(page, '/guide')
  await shot(page, 'guide-mobile.png')
  await page.locator('#phase-p3').scrollIntoViewIfNeeded()
  await page.waitForTimeout(550)
  await shot(page, 'guide-mobile-p3.png')

  await go(page, '/bom')
  await shot(page, 'bom-mobile.png')
  await page.getByRole('tab', { name: /打印件/ }).click()
  await page.waitForTimeout(450)
  await page.locator('.bom-setcard').scrollIntoViewIfNeeded()
  await page.waitForTimeout(450)
  await shot(page, 'bom-mobile-prints.png')

  await go(page, '/wiring')
  await shot(page, 'wiring-mobile.png')
  await page.locator('.wiring-step[data-step="4"]').click()
  await page.waitForTimeout(700)
  await page.locator('.wiring-step[data-step="4"]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(450)
  await shot(page, 'wiring-mobile-step4.png')

  await go(page, '/software')
  await shot(page, 'software-mobile.png')
  await page.locator('#gamepad').scrollIntoViewIfNeeded()
  await page.waitForTimeout(550)
  await shot(page, 'software-mobile-gamepad.png')

  await go(page, '/pitfalls')
  await shot(page, 'pitfalls-mobile.png')

  await go(page, '/resources')
  await shot(page, 'resources-mobile.png')
  await page.locator('.res-vtable').first().scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await shot(page, 'resources-mobile-matrix.png')

  await ctx.close()
}

await browser.close()
if (errors.length) {
  console.error(`Console/page errors during screenshots:\n${errors.join('\n')}`)
  process.exit(1)
}
console.log(`\n全部截图已输出到 ${outDir}`)
