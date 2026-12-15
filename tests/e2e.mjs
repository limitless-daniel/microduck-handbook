#!/usr/bin/env node
// End-to-end checks for MicroDuck 手搓手册.
// Uses the locally installed Chrome/Edge in headless mode; no browser download needed.
// Run: npm run test:e2e   (BASE_URL=http://127.0.0.1:4173/ by default)
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/'
const CHROME = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean).find((candidate) => existsSync(candidate))

if (!CHROME) {
  console.error('未找到 Chrome/Edge。请设置 CHROME_PATH 后重试。')
  process.exit(1)
}

const ROUTES = ['/', '/routes', '/guide', '/bom', '/wiring', '/software', '/pitfalls', '/resources']
const ALLOWED_HASH_ROUTES = new Set(ROUTES)
const results = []
const browser = await chromium.launch({ executablePath: CHROME, headless: true })

function record(name, ok, detail = '') {
  results.push({ name, ok, detail })
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`)
}

async function openPage(path, { width = 1440, height = 1000, context } = {}) {
  const ctx = context || (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 }))
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  await page.goto(`${BASE}#${path}`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
  await page.waitForTimeout(path === '/guide' ? 600 : 900)
  return { ctx, page, errors }
}

const normalize = (value) => String(value || '').replace(/\s+/g, ' ').trim()
const money = (value) => normalize(value).replace(/\s/g, '')

async function test(name, fn) {
  try {
    const detail = await fn()
    record(name, true, detail || '')
  } catch (error) {
    record(name, false, error.message)
  }
}

/* ---------------------------------------------------------------- */
/* 1. Home                                                          */
/* ---------------------------------------------------------------- */
await test('首页：主视觉、路线卡、九阶段、成本合计', async () => {
  const { ctx, page, errors } = await openPage('/')
  try {
    assert.equal(await page.locator('h1').count(), 1, 'H1 should be unique')
    assert.match(normalize(await page.locator('h1').innerText()), /机器鸭/)
    assert.ok((await page.locator('.home-hero__art-stage svg').count()) >= 1, 'hero SVG missing')
    assert.equal(await page.locator('.route-card').count(), 3, 'should show 3 route cards')
    assert.equal(await page.locator('.phase-tile').count(), 9, 'should show 9 phase tiles')
    const total = money(await page.locator('.cost-card__total strong').innerText())
    assert.equal(total, '¥2,969.23', `cost total should be 2,969.23, got ${total}`)
    const body = await page.locator('body').innerText()
    assert.ok(!body.includes('3,029.23'), 'stale double-counted total should not appear')
    assert.ok(body.includes('60.6%'), 'servo share 60.6% should appear')
    assert.ok(await page.locator('a[href="#/guide"]').count() > 0)
    assert.ok(await page.locator('a[href="#/routes"]').count() > 0)
    assert.deepEqual(errors, [])
    return '3 cards / 9 phases / ¥2,969.23 / 60.6%'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 2. Mobile navigation + responsive overflow sweep                 */
/* ---------------------------------------------------------------- */
await test('移动端：菜单可开合，导航到步骤页', async () => {
  const { ctx, page, errors } = await openPage('/', { width: 390, height: 844 })
  try {
    await page.locator('.nav__menu-btn').click()
    await page.waitForSelector('#mobile-menu')
    assert.equal(await page.locator('#mobile-menu .mobile-menu__link').count(), 8, 'menu should have 8 links')
    await page.locator('#mobile-menu .mobile-menu__link', { hasText: '手搓步骤' }).click()
    await page.waitForTimeout(500)
    assert.match(page.url(), /#\/guide$/)
    assert.equal(await page.locator('#mobile-menu').count(), 0, 'menu should close after navigation')
    assert.equal(normalize(await page.locator('h1').innerText()).includes('把它装出来'), true)
    assert.deepEqual(errors, [])
    return 'menu → #/guide'
  } finally {
    await ctx.close()
  }
})

await test('响应式：1440 / 768 / 390 全站无横向溢出、无 console 错误', async () => {
  const problems = []
  for (const width of [1440, 768, 390]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 1000 }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    for (const route of ROUTES) {
      await page.goto(`${BASE}#${route}`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
      await page.waitForTimeout(route === '/guide' ? 450 : 700)
      const info = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
        h1: document.querySelector('h1')?.innerText?.trim() || '',
      }))
      if (!info.h1) problems.push(`${width} ${route}: missing h1`)
      if (info.sw > info.cw + 1) problems.push(`${width} ${route}: overflow +${info.sw - info.cw}px`)
    }
    if (errors.length) problems.push(`${width}: ${errors.join(' | ')}`)
    await ctx.close()
  }
  assert.deepEqual(problems, [], problems.join('; '))
  return '8 routes × 3 widths clean'
})

await test('跳过导航：跳转正文不触发路由回首页，焦点落在 main', async () => {
  const { ctx, page, errors } = await openPage('/routes')
  try {
    await page.locator('.skip-link').focus()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(500)
    assert.match(page.url(), /#\/routes$/, 'skip link must not change the hash route')
    assert.match(normalize(await page.locator('h1').innerText()), /先选路/)
    const activeId = await page.evaluate(() => document.activeElement?.id || '')
    assert.equal(activeId, 'main-content', 'focus should move to main content')
    assert.deepEqual(errors, [])
    return 'hash intact / main focused'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 3. Routes quiz                                                   */
/* ---------------------------------------------------------------- */
await test('选路线：3 题问答给出「飞特 HD-1910 复刻」推荐', async () => {
  const { ctx, page, errors } = await openPage('/routes')
  try {
    await page.locator('.routes-quiz__card').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: /亲手装一只/ }).click()
    await page.waitForTimeout(450)
    await page.getByRole('button', { name: /¥3,000 左右/ }).click()
    await page.waitForTimeout(450)
    await page.getByRole('button', { name: /能拧螺丝、会基础焊接/ }).click()
    await page.waitForTimeout(650)
    const name = normalize(await page.locator('.routes-result__name').first().innerText())
    assert.match(name, /飞特 HD-1910 复刻/, `unexpected result: ${name}`)
    const verdict = normalize(await page.locator('.routes-result__verdict').first().innerText())
    assert.ok(verdict.length > 6, 'result should include a verdict')
    assert.ok((await page.locator('.routes-result__why').innerText()).length > 10)
    assert.deepEqual(errors, [])
    return name
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 4. Guide progress                                                */
/* ---------------------------------------------------------------- */
await test('手搓步骤：勾选、持久化、深链定位、完成阶段、重置', async () => {
  const { ctx, page, errors } = await openPage('/guide')
  try {
    assert.equal(await page.locator('.step-item').count(), 56, 'expected 56 steps')
    assert.equal(await page.locator('.phase-card').count(), 9, 'expected 9 phases')
    const countText = async () => normalize(await page.locator('.guide-dash__count').innerText())
    assert.match(await countText(), /^0 \/ 56 步/)

    await page.locator('.step').first().click()
    await page.waitForTimeout(350)
    assert.match(await countText(), /^1 \/ 56 步/)
    assert.equal(await page.locator('.step__input').first().isChecked(), true)

    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(700)
    assert.match(await countText(), /^1 \/ 56 步/, 'progress should survive reload')
    assert.equal(await page.locator('.step__input').first().isChecked(), true)

    // Mark the rest of phase 00 complete with the phase button.
    await page.locator('#phase-p0').getByRole('button', { name: /标记本阶段全部完成/ }).click()
    await page.waitForTimeout(450)
    assert.match(await countText(), /^7 \/ 56 步/)
    assert.equal(await page.locator('#phase-p0 .phase-stamp').count(), 1, 'phase stamp should appear')

    // Deep link support.
    await page.goto(`${BASE}#/guide?focus=phase-p3`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(1100)
    const top = await page.locator('#phase-p3').evaluate((el) => Math.round(el.getBoundingClientRect().top))
    assert.ok(top >= 60 && top <= 210, `deep-link target should be near top, got ${top}`)

    // Reset flow.
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(300)
    await page.locator('.guide-dash__reset').click()
    await page.locator('.guide-dash__confirm-yes').click()
    await page.waitForTimeout(400)
    assert.match(await countText(), /^0 \/ 56 步/)
    assert.equal(await page.locator('.step__input:checked').count(), 0)
    const stored = await page.evaluate(() => localStorage.getItem('microduck.progress.v1'))
    assert.equal(stored, '[]')

    // Print button exists and calls window.print.
    await page.evaluate(() => {
      window.__printed = 0
      window.print = () => {
        window.__printed += 1
      }
    })
    await page.getByRole('button', { name: /打印 \/ 存 PDF/ }).click()
    await page.waitForTimeout(200)
    assert.equal(await page.evaluate(() => window.__printed), 1, 'print button should call window.print')
    assert.deepEqual(errors, [])
    return '56 steps / persist / deep-link / reset / print'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 5. BOM calculator                                                */
/* ---------------------------------------------------------------- */
await test('采购清单：合计 2,969.23，打印件开关、勾选、持久化与恢复', async () => {
  const { ctx, page, errors } = await openPage('/bom')
  try {
    const subtotal = async () => money(await page.locator('.bom-stat--checked .bom-stat__v').innerText())
    assert.equal(await subtotal(), '¥2,969.23', 'initial subtotal')
    assert.match(money(await page.locator('.bom-stat--base .bom-stat__v').innerText()), /¥2,969\.23/)
    assert.equal(await page.locator('.bom-tab').count(), 3)

    // Print bundle switch → 2,830.23 and persistence.
    await page.getByRole('tab', { name: /打印件/ }).click()
    await page.waitForTimeout(350)
    assert.equal(await page.locator('.bom-table--prints tbody tr').count(), 33, 'expected 33 print rows')
    await page.getByRole('switch', { name: /整套打印件/ }).click()
    await page.waitForTimeout(350)
    assert.equal(await subtotal(), '¥2,830.23')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(800)
    assert.equal(await subtotal(), '¥2,830.23', 'print switch should persist')

    // Turn prints back on, uncheck the first purchased item (Radxa ¥309).
    await page.getByRole('tab', { name: /打印件/ }).click()
    await page.waitForTimeout(300)
    await page.getByRole('switch', { name: /整套打印件/ }).click()
    await page.waitForTimeout(300)
    await page.getByRole('tab', { name: /外购件/ }).click()
    await page.waitForTimeout(350)
    assert.equal(await page.locator('.bom-table--buy tbody tr').count(), 23, 'expected 23 purchased rows')
    await page.locator('.bom-table--buy input[type=checkbox]').first().uncheck({ force: true })
    await page.waitForTimeout(450)
    assert.equal(await subtotal(), '¥2,660.23')
    assert.match(normalize(await page.locator('.bom-stat--checked .bom-stat__note').innerText()), /未备齐 ¥309\.00/)

    // Reset everything.
    await page.getByRole('button', { name: '恢复默认' }).click()
    await page.waitForTimeout(450)
    assert.equal(await subtotal(), '¥2,969.23')
    assert.deepEqual(errors, [])
    return '2969.23 → 2830.23 → 2660.23 → reset'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 6. Wiring bench                                                  */
/* ---------------------------------------------------------------- */
await test('接线图：10 步切换、高亮、文字表、检查清单', async () => {
  const { ctx, page, errors } = await openPage('/wiring')
  try {
    assert.equal(await page.locator('.wiring-step[data-step]').count(), 11, 'overview + 10 steps')
    assert.equal(await page.locator('.wiring-step[data-step]:not([data-step="0"])').count(), 10)
    assert.match(normalize(await page.locator('.wiring-info__title').innerText()), /先看全貌/)

    await page.locator('[data-step="4"]').click()
    await page.waitForTimeout(650)
    assert.match(normalize(await page.locator('.wiring-info__title').innerText()), /头部串/)
    assert.equal(await page.locator('[data-step="4"]').getAttribute('aria-current'), 'step')
    assert.match(normalize(await page.locator('.wiring-info').innerText()), /30 → 31 → 34 → 32 → 33/)

    await page.locator('[data-step="7"]').click()
    await page.waitForTimeout(650)
    assert.match(normalize(await page.locator('.wiring-info__title').innerText()), /ToF/)
    assert.match(normalize(await page.locator('.wiring-info').innerText()), /3V3/)

    await page.locator('[data-step="10"]').click()
    await page.waitForTimeout(650)
    assert.match(normalize(await page.locator('.wiring-info__title').innerText()), /HAT 上其余的口/)

    const tableText = normalize(await page.locator('.wiring-table').innerText())
    assert.match(tableText, /30 颈俯仰 → 31 头俯仰 → 34 嘴 → 32 头偏航 → 33 头横滚/)
    assert.match(tableText, /J5/)
    assert.match(tableText, /GND/)

    const checks = page.locator('.wiring-checks input[type=checkbox]')
    assert.equal(await checks.count(), 11, 'preflight checklist should have 11 items')
    await checks.first().check({ force: true })
    await page.waitForTimeout(350)
    assert.match(normalize(await page.locator('.wiring-checklist__count').innerText()), /1\s*\/\s*11/)
    assert.deepEqual(errors, [])
    return '10 steps / table / 11 checks'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 7. Software / first run                                          */
/* ---------------------------------------------------------------- */
await test('首跑：检查清单持久化、复制按钮、手柄键位与安全提示', async () => {
  const { ctx, page, errors } = await openPage('/software')
  try {
    assert.match(normalize(await page.locator('h1').first().innerText()), /首跑与操控/)
    const body = await page.locator('body').innerText()
    assert.ok(body.includes('2026.12.9'), 'latest software version 2026.12.9 should appear')
    assert.ok(body.includes('Select 短按') || body.includes('Select 短按'), 'e-stop hint should appear')
    assert.ok(body.includes('20261104'), 'image version should appear')
    assert.ok(body.includes('Microduck-xxxx'), 'hotspot name should appear')
    assert.ok(body.includes('duck-xxxx:8000'), 'Windows studio address should appear')
    assert.ok(body.includes('duck-xxxx.local:8000'), 'Mac/iPhone studio address should appear')

    const checks = page.locator('.sw-check__item input[type=checkbox]')
    assert.equal(await checks.count(), 6, 'preflight should have 6 items')
    await checks.first().check({ force: true })
    await page.waitForTimeout(350)
    assert.match(normalize(await page.locator('.sw-check__meter').innerText()), /1\s*\/\s*6/)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(800)
    assert.match(normalize(await page.locator('.sw-check__meter').innerText()), /1\s*\/\s*6/)

    const copyBtn = page.locator('button.sw-copy').first()
    await copyBtn.scrollIntoViewIfNeeded()
    await copyBtn.click()
    await page.waitForTimeout(400)
    assert.match(normalize(await copyBtn.innerText()), /已复制/)

    const gamepad = normalize(await page.locator('#gamepad').innerText())
    assert.ok(gamepad.includes('Select'), 'gamepad section should mention Select')
    assert.ok(gamepad.includes('十字') || gamepad.includes('LB'), 'gamepad section should list keys')
    assert.deepEqual(errors, [])
    return '6 checks / copy / keymap / safety'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 8. Pitfalls search + filters                                     */
/* ---------------------------------------------------------------- */
await test('翻车急救：28 条、搜索、分类筛选、空状态、安全红线', async () => {
  const { ctx, page, errors } = await openPage('/pitfalls')
  try {
    assert.equal(await page.locator('.pit-card').count(), 28, 'expected 28 pitfall cards')
    assert.equal(await page.locator('#safety').count(), 1, 'safety anchor should exist')
    const search = page.locator('#pit-search-input')
    await search.fill('ToF')
    await page.waitForTimeout(450)
    const tofCards = await page.locator('.pit-card').count()
    assert.ok(tofCards > 0 && tofCards < 28, `search should narrow results, got ${tofCards}`)
    const titles = await page.locator('.pit-card').allInnerTexts()
    assert.ok(titles.every((text) => /tof|ToF/i.test(text)), 'all search results should mention ToF')

    await search.fill('zzzz-not-found')
    await page.waitForTimeout(400)
    assert.equal(await page.locator('.pit-card').count(), 0)
    assert.equal(await page.locator('.pit-empty').count(), 1, 'empty state should show')

    await page.locator('.pit-results__reset, .pit-empty button').first().click()
    await page.waitForTimeout(350)
    assert.equal(await page.locator('.pit-card').count(), 28, 'reset should restore all cards')

    const safetyCat = page.locator('.pit-cat', { hasText: /安全/ }).first()
    await safetyCat.click()
    await page.waitForTimeout(400)
    const safetyCount = await page.locator('.pit-card').count()
    assert.ok(safetyCount > 0 && safetyCount < 28, `category filter should narrow, got ${safetyCount}`)
    assert.deepEqual(errors, [])
    return `28 cards / search ${tofCards} / safety ${safetyCount}`
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 9. Resources FAQ + links                                         */
/* ---------------------------------------------------------------- */
await test('资料库：版本矩阵、FAQ 展开、来源与许可', async () => {
  const { ctx, page, errors } = await openPage('/resources')
  try {
    const body = await page.locator('body').innerText()
    assert.ok(body.includes('2026.12.9'), 'version matrix should include 2026.12.9')
    assert.ok(body.includes('2026-11-02'), 'BOM snapshot date should appear')
    assert.ok(body.includes('CC BY-NC-SA'), 'license note should appear')
    assert.ok(await page.locator('.res-vtable').count() > 0, 'version matrix table should exist')
    const faq = page.locator('.res-faq__item').first()
    await faq.scrollIntoViewIfNeeded()
    const trigger = faq.locator('button').first()
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
    await trigger.click()
    await page.waitForTimeout(350)
    assert.equal(await faq.evaluate((el) => el.classList.contains('is-open')), true)
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
    assert.ok(normalize(await faq.innerText()).length > 30, 'FAQ answer should be visible')
    assert.deepEqual(errors, [])
    return 'versions / FAQ / licenses'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* 10. Links                                                        */
/* ---------------------------------------------------------------- */
await test('链接：外链新窗口 + noopener，站内 hash 路由均有效', async () => {
  const problems = []
  let external = 0
  let internal = 0
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await ctx.newPage()
  for (const route of ROUTES) {
    await page.goto(`${BASE}#${route}`, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    await page.waitForTimeout(route === '/guide' ? 500 : 750)
    const links = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]')).map((a) => ({
        href: a.getAttribute('href'),
        target: a.getAttribute('target'),
        rel: a.getAttribute('rel') || '',
      })),
    )
    for (const link of links) {
      if (!link.href || link.href === '#') {
        problems.push(`${route}: empty or placeholder href`)
        continue
      }
      if (link.href.startsWith('#/')) {
        internal += 1
        const path = link.href.slice(1).split('?')[0]
        if (!ALLOWED_HASH_ROUTES.has(path)) problems.push(`${route}: unknown internal route ${link.href}`)
      } else if (/^https?:\/\//.test(link.href)) {
        external += 1
        if (link.target !== '_blank') problems.push(`${route}: external link without target=_blank: ${link.href}`)
        if (!/noopener/.test(link.rel)) problems.push(`${route}: external link without noopener: ${link.href}`)
      }
    }
  }
  await ctx.close()
  assert.deepEqual(problems, [], problems.slice(0, 8).join('; '))
  assert.ok(external > 30, `expected many external links, got ${external}`)
  assert.ok(internal > 20, `expected many internal links, got ${internal}`)
  return `${external} external / ${internal} internal`
})

/* ---------------------------------------------------------------- */
/* 11. Unknown route fallback                                       */
/* ---------------------------------------------------------------- */
await test('未知路由回退首页，标题正确', async () => {
  const { ctx, page, errors } = await openPage('/definitely-not-a-page')
  try {
    assert.match(normalize(await page.locator('h1').innerText()), /机器鸭/)
    assert.deepEqual(errors, [])
    return 'fallback → home'
  } finally {
    await ctx.close()
  }
})

/* ---------------------------------------------------------------- */
/* summary                                                          */
/* ---------------------------------------------------------------- */
await browser.close()
const failed = results.filter((item) => !item.ok)
console.log(`\n${results.length - failed.length}/${results.length} 项通过${failed.length ? `，${failed.length} 项失败` : ''}`)
if (failed.length) {
  for (const item of failed) console.log(`  ✗ ${item.name}: ${item.detail}`)
  process.exit(1)
}
