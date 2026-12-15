#!/usr/bin/env node
// BOM page QA: functional checks, persistence, a11y basics, overflow + native screenshots.
// Usage: node qa/bom-qa.mjs [--shots]
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const URL = 'http://127.0.0.1:4173/#/bom'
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

const WANT_SHOTS = process.argv.includes('--shots')
const results = []
function check(name, ok, detail = '') {
  results.push({ name, ok: Boolean(ok), detail: String(detail) })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`)
}

const norm = (s) => (s || '').replace(/\s+/g, '')
const money = (s) => norm(s).replace(/^¥/, '')

const browser = await chromium.launch({ executablePath, headless: true })
await mkdir(resolve('qa'), { recursive: true })

async function newPage(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto(URL, { waitUntil: 'load' })
  await page.waitForSelector('.bom-page', { timeout: 15000 })
  await page.waitForTimeout(500)
  return { context, page, errors }
}

async function readStats(page) {
  return page.evaluate(() => {
    const t = (sel) => document.querySelector(sel)?.innerText?.replace(/\s+/g, '') || ''
    const active = document.querySelector('.bom-panel:not([hidden])')
    return {
      base: t('.bom-stat--base .bom-stat__v'),
      checked: t('.bom-stat--checked .bom-stat__v'),
      real: t('.bom-stat--real .bom-stat__v'),
      checkedNote: t('.bom-stat--checked .bom-stat__note'),
      formula: t('.bom-stat--real .bom-stat__formula'),
      result: (active?.querySelector('.bom-result')?.innerText || '').replace(/\s+/g, ''),
      stored: JSON.parse(localStorage.getItem('microduck.bom.v1') || 'null'),
    }
  })
}

const activeChip = (page, label) => page.locator('.bom-panel:not([hidden]) .bom-chip', { hasText: label })
const activeMini = (page, label) =>
  page.locator('.bom-panel:not([hidden]) .bom-actions .bom-minibtn', { hasText: label })

async function shot(page, name) {
  if (!WANT_SHOTS) return
  const path = resolve('qa', name)
  await page.screenshot({ path, fullPage: false })
  console.log(`  shot ${name}`)
}

async function scrollToSel(page, selector, offset = 0) {
  await page.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel)
      if (!el) return
      const y = el.getBoundingClientRect().top + window.scrollY + off
      window.scrollTo({ top: Math.max(0, y), behavior: 'instant' })
    },
    [selector, offset],
  )
  await page.waitForTimeout(350)
}

// ============================================================
// DESKTOP 1440
// ============================================================
{
  const { context, page, errors } = await newPage(1440, 1000)

  // --- initial state ---
  const initial = await readStats(page)
  check('初始 原表合计 = ¥2,969.23', initial.base === '¥2,969.23', initial.base)
  check('初始 已备齐小计 = ¥2,969.23', initial.checked === '¥2,969.23', initial.checked)
  check('初始 现实预算 = ¥3,269.23 (预留 ¥300)', initial.real === '¥3,269.23', initial.real)
  check('初始 已备齐说明含 23/23 + 打印件已计入', initial.checkedNote.includes('23/23') && initial.checkedNote.includes('整套打印件已计入'), initial.checkedNote)
  check(
    'localStorage microduck.bom.v1 初始写入正确',
    initial.stored &&
      initial.stored.checked &&
      Object.values(initial.stored.checked).filter(Boolean).length === 23 &&
      Object.values(initial.stored.printDone || {}).filter(Boolean).length === 33 &&
      initial.stored.printsOn === true &&
      initial.stored.reserve === 300,
    JSON.stringify({ printsOn: initial.stored?.printsOn, reserve: initial.stored?.reserve }),
  )

  if (WANT_SHOTS) {
    await shot(page, '_bom-d-top.png')
    await scrollToSel(page, '#budget', -90)
    await shot(page, '_bom-d-budget.png')
    await scrollToSel(page, '.bom-comp', -80)
    await shot(page, '_bom-d-comp.png')
    await scrollToSel(page, '#bom-list', -90)
    await shot(page, '_bom-d-list.png')
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-tablecard', -90)
    await shot(page, '_bom-d-table1.png')
    await page.evaluate(() => window.scrollBy(0, 900))
    await page.waitForTimeout(300)
    await shot(page, '_bom-d-table2.png')
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-notes', -90)
    await shot(page, '_bom-d-notes.png')
    await scrollToSel(page, '.bom-route', -80)
    await shot(page, '_bom-d-route.png')
    await scrollToSel(page, '.bom-source', -80)
    await shot(page, '_bom-d-source.png')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(300)
    await shot(page, '_bom-d-source2.png')
  }

  // --- prints switch ---
  await page.locator('#bom-tab-prints').click()
  await page.waitForTimeout(350)
  check('打印件 Tab 激活', (await page.locator('#bom-tab-prints').getAttribute('aria-selected')) === 'true')
  check('打印件行数 = 33', (await page.locator('.bom-table--prints tbody tr').count()) === 33)
  check('整套开关默认 aria-checked=true', (await page.locator('.bom-switch').getAttribute('aria-checked')) === 'true')

  await page.locator('.bom-switch').click()
  await page.waitForTimeout(300)
  let s = await readStats(page)
  check('关闭整套打印件 → 已备齐小计 = ¥2,830.23', s.checked === '¥2,830.23', s.checked)
  check('关闭整套打印件 → 现实预算 = ¥3,130.23', s.real === '¥3,130.23', s.real)
  check('关闭整套打印件 → localStorage printsOn=false', s.stored?.printsOn === false)
  check('关闭整套打印件 → 整套卡片 is-off + 文案「未计入预算」', (await page.locator('.bom-setcard.is-off').count()) === 1 && (await page.locator('.bom-switch').innerText()).includes('未计入预算'))
  check('关闭整套打印件 → 已备齐说明「整套打印件未计入」', s.checkedNote.includes('整套打印件未计入') && s.checkedNote.includes('未备齐¥139.00'), s.checkedNote)

  await page.locator('.bom-switch').click()
  await page.waitForTimeout(300)
  s = await readStats(page)
  check('重新开启整套打印件 → ¥2,969.23', s.checked === '¥2,969.23' && s.stored?.printsOn === true, s.checked)

  // keyboard on switch
  await page.locator('.bom-switch').focus()
  await page.keyboard.press('Space')
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('键盘 Space 可切换整套开关 → ¥2,830.23', s.checked === '¥2,830.23', s.checked)
  await page.keyboard.press('Space')
  await page.waitForTimeout(250)

  // print filters
  const printFilterExpect = [
    ['建议铝合金', 4],
    ['软料 / TPU', 3],
    ['轮滑选装', 3],
    ['V1 备选', 2],
    ['全部', 33],
  ]
  for (const [label, count] of printFilterExpect) {
    await activeChip(page, label).click()
    await page.waitForTimeout(200)
    check(`打印件筛选「${label}」→ ${count} 行`, (await page.locator('.bom-table--prints tbody tr').count()) === count)
  }

  // print progress select all / none (should not change money)
  await activeMini(page, '全部取消').click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('打印件「全部取消」→ 进度 0/33，金额不变 ¥2,969.23', (await page.locator('.bom-table--prints tbody tr.is-todo').count()) === 33 && s.checked === '¥2,969.23' && s.result.includes('已打印0项'), s.result)
  check('打印件「全部取消」→ 全部勾选按钮可用、全部取消禁用', (await activeMini(page, '全部勾选').isEnabled()) && (await activeMini(page, '全部取消').isDisabled()))
  await activeMini(page, '全部勾选').click()
  await page.waitForTimeout(250)
  check('打印件「全部勾选」→ 已打印 33/33', (await page.locator('.bom-table--prints tbody tr.is-done').count()) === 33)

  if (WANT_SHOTS) {
    await page.locator('.bom-switch').click() // show off state
    await page.waitForTimeout(250)
    await scrollToSel(page, '#bom-list', -90)
    await shot(page, '_bom-d-prints-setcard-off.png')
    await page.locator('.bom-switch').click()
    await page.waitForTimeout(250)
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-tablecard', -90)
    await shot(page, '_bom-d-prints-table.png')
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-notes', -90)
    await shot(page, '_bom-d-prints-notes.png')
  }

  // prints off persistence across reload
  await page.locator('.bom-switch').click()
  await page.waitForTimeout(250)
  await page.reload({ waitUntil: 'load' })
  await page.waitForSelector('.bom-page')
  await page.waitForTimeout(600)
  s = await readStats(page)
  check('刷新后保留整套关闭：小计 ¥2,830.23 / printsOn=false', s.checked === '¥2,830.23' && s.stored?.printsOn === false, s.checked)
  await page.locator('#bom-tab-prints').click()
  await page.waitForTimeout(350)
  check('刷新后整套开关仍为关闭（aria-checked=false, is-off）', (await page.locator('.bom-switch').getAttribute('aria-checked')) === 'false' && (await page.locator('.bom-setcard.is-off').count()) === 1)
  await page.locator('.bom-switch').click()
  await page.waitForTimeout(250)
  check('重新开启整套 → 恢复 ¥2,969.23', (await readStats(page)).checked === '¥2,969.23')
  await page.locator('#bom-tab-purchased').click()
  await page.waitForTimeout(300)

  // --- purchased tab ---
  await page.locator('#bom-tab-purchased').click()
  await page.waitForTimeout(300)
  check('外购件行数 = 23', (await page.locator('.bom-table--buy tbody tr').count()) === 23)

  // filter by group
  await activeChip(page, '板卡·传感·电池').click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('筛选「板卡·传感·电池」→ 9 行 / 合计 ¥460.65', (await page.locator('.bom-table--buy tbody tr').count()) === 9 && norm(s.result).includes('显示9/23项·合计¥460.65'), s.result)
  check('筛选后按钮变为「勾选本组 (9)」/「取消本组 (9)」', (await activeMini(page, '勾选本组 (9)').count()) === 1 && (await activeMini(page, '取消本组 (9)').count()) === 1)
  await activeMini(page, '取消本组 (9)').click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('筛选内取消本组 → 小计 ¥2,508.58（2969.23−460.65）', s.checked === '¥2,508.58' && s.stored.checked.p03 === false && s.stored.checked.p07 === true, s.checked)
  await activeMini(page, '勾选本组 (9)').click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('筛选内勾选本组 → 恢复 ¥2,969.23', s.checked === '¥2,969.23', s.checked)

  await activeChip(page, '全部').click()
  await page.waitForTimeout(250)

  // select all / none on external
  await activeMini(page, '全部取消').click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('外购件「全部取消」→ 小计 ¥139.00（仅打印件）', s.checked === '¥139.00' && s.checkedNote.includes('未备齐¥2,830.23'), s.checked + ' | ' + s.checkedNote)
  check('外购件「全部取消」→ localStorage 23 项均 false', s.stored && Object.values(s.stored.checked).filter(Boolean).length === 0)
  await activeMini(page, '全部勾选').click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('外购件「全部勾选」→ 恢复 ¥2,969.23', s.checked === '¥2,969.23')

  // single row toggle + persistence + reload
  await page.locator('.bom-table--buy tbody tr').first().locator('input[type="checkbox"]').click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('取消第 1 项 Radxa → 小计 ¥2,660.23', s.checked === '¥2,660.23' && s.stored.checked.p01 === false, s.checked)
  check('第 1 行出现「未备齐」文字状态', (await page.locator('.bom-table--buy tbody tr').first().innerText()).includes('未备齐'))

  // reserve presets
  await page.locator('.bom-reserve__preset', { hasText: '¥500' }).click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('预留金 ¥500 → 现实预算 = 2660.23 + 500 = ¥3,160.23', s.real === '¥3,160.23' && s.stored.reserve === 500, s.real + ' ' + s.formula)
  check('预留金公式显示 已备齐 + 预留金', norm(s.formula).includes('=已备齐¥2,660.23+预留金¥500'), s.formula)

  // reload persistence
  await page.reload({ waitUntil: 'load' })
  await page.waitForSelector('.bom-page')
  await page.waitForTimeout(600)
  s = await readStats(page)
  check('刷新后保留：第 1 项未备齐 / 小计 ¥2,660.23', s.checked === '¥2,660.23' && s.stored?.checked?.p01 === false, s.checked)
  check('刷新后保留：预留金 ¥500 / 现实预算 ¥3,160.23', s.real === '¥3,160.23' && s.stored?.reserve === 500, s.real)
  check('刷新后默认回到外购件 Tab（不持久化 Tab）', (await page.locator('#bom-tab-purchased').getAttribute('aria-selected')) === 'true')

  // reset
  await page.locator('.bom-textbtn', { hasText: '恢复默认' }).click()
  await page.waitForTimeout(300)
  s = await readStats(page)
  check('恢复默认 → 全选 + 整套开启 + 预留 ¥300 = ¥3,269.23', s.checked === '¥2,969.23' && s.real === '¥3,269.23' && Object.values(s.stored.checked).filter(Boolean).length === 23 && s.stored.printsOn === true && s.stored.reserve === 300)

  // keyboard checkbox toggle
  await page.locator('.bom-table--buy tbody tr').first().locator('input[type="checkbox"]').focus()
  await page.keyboard.press('Space')
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('键盘 Space 勾选第一行 → ¥2,660.23', s.checked === '¥2,660.23' && s.stored.checked.p01 === false, s.checked)
  await page.keyboard.press('Space')
  await page.waitForTimeout(250)
  check('键盘 Space 再按一次 → 恢复 ¥2,969.23', (await readStats(page)).checked === '¥2,969.23')

  // reserve slider keyboard / extremes
  await page.locator('.bom-reserve__preset', { hasText: '¥0' }).click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('预留金 ¥0 → 现实预算 = 已备齐 ¥2,969.23', s.real === '¥2,969.23' && (await page.locator('.bom-reserve__hint').innerText()).includes('没留缓冲'), s.real)
  await page.locator('#bom-reserve-range').focus()
  await page.keyboard.press('End')
  await page.waitForTimeout(300)
  s = await readStats(page)
  check('滑杆 End 键 → 预留金 ¥600 / 现实预算 ¥3,569.23', s.real === '¥3,569.23' && s.stored.reserve === 600, s.real)
  await page.locator('.bom-reserve__preset', { hasText: '¥300' }).click()
  await page.waitForTimeout(250)

  // legend jump
  await page.locator('.bom-legend__item', { hasText: '舵机' }).click()
  await page.waitForTimeout(700)
  s = await readStats(page)
  check('点图例「舵机」→ 外购件 Tab + 筛选 1 行（¥1,800.00）', (await page.locator('.bom-table--buy tbody tr').count()) === 1 && norm(s.result).includes('显示1/23项·合计¥1,800.00'), s.result)
  check('点图例不改变路由 hash（仍为 #/bom）', (await page.evaluate(() => location.hash)) === '#/bom')
  check('点图例后键盘焦点落到对应 Tab', (await page.evaluate(() => document.activeElement?.id)) === 'bom-tab-purchased')
  await activeChip(page, '全部').click()
  await page.waitForTimeout(250)

  // tabs keyboard nav + home/end
  await page.locator('#bom-tab-purchased').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(350)
  check('Tab 键盘 → ArrowRight 到打印件并聚焦', (await page.locator('#bom-tab-prints').getAttribute('aria-selected')) === 'true' && (await page.evaluate(() => document.activeElement?.id)) === 'bom-tab-prints')
  await page.keyboard.press('End')
  await page.waitForTimeout(400)
  check('Tab 键盘 → End 到隐藏成本并聚焦', (await page.locator('#bom-tab-hidden').getAttribute('aria-selected')) === 'true' && (await page.evaluate(() => document.activeElement?.id)) === 'bom-tab-hidden')
  check('隐藏成本 Tab：6 张成本卡 / 7 条核对项', (await page.locator('.bom-costcard').count()) === 6 && (await page.locator('.bom-checkitem').count()) === 7)

  // hidden reserve quick presets
  await page.locator('.bom-reservecalc__btn', { hasText: '¥500' }).click()
  await page.waitForTimeout(200)
  s = await readStats(page)
  check('隐藏成本页快捷设 ¥500 → 预留金 ¥500 / 现实预算 ¥3,469.23', s.real === '¥3,469.23' && (await page.locator('.bom-reservebox__v').innerText()).includes('¥500'), s.real)
  await page.locator('.bom-reservecalc__btn', { hasText: '¥300（默认）' }).click()
  await page.waitForTimeout(200)
  check('隐藏成本页快捷设 ¥300 → 现实预算 ¥3,269.23', (await readStats(page)).real === '¥3,269.23')

  // budget foot → hidden tab (keyboard focus handoff)
  await page.locator('.bom-board__foot .bom-textbtn', { hasText: '看隐藏成本与易漏项' }).click()
  await page.waitForTimeout(700)
  check('预算脚注「看隐藏成本与易漏项」→ 切到隐藏成本 Tab 并聚焦', (await page.locator('#bom-tab-hidden').getAttribute('aria-selected')) === 'true' && (await page.evaluate(() => document.activeElement?.id)) === 'bom-tab-hidden')
  await page.locator('.bom-hidden__actions .btn', { hasText: '回到外购件清单' }).click()
  await page.waitForTimeout(700)
  check('隐藏成本页「回到外购件清单」→ 切回外购件 Tab 并聚焦', (await page.locator('#bom-tab-purchased').getAttribute('aria-selected')) === 'true' && (await page.evaluate(() => document.activeElement?.id)) === 'bom-tab-purchased')
  await page.locator('#bom-tab-hidden').click()
  await page.waitForTimeout(400)

  if (WANT_SHOTS) {
    await scrollToSel(page, '#bom-list', -90)
    await shot(page, '_bom-d-hidden1.png')
    await page.evaluate(() => window.scrollBy(0, 820))
    await page.waitForTimeout(300)
    await shot(page, '_bom-d-hidden2.png')
    await page.evaluate(() => window.scrollBy(0, 820))
    await page.waitForTimeout(300)
    await shot(page, '_bom-d-hidden3.png')
    await page.evaluate(() => window.scrollBy(0, 760))
    await page.waitForTimeout(300)
    await shot(page, '_bom-d-hidden4.png')
  }

  // --- links / metadata checks ---
  await page.locator('#bom-tab-purchased').click()
  await page.waitForTimeout(300)
  const linkAudit = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.bom-page a[href]')]
    const external = all.filter((a) => /^https?:/.test(a.getAttribute('href') || ''))
    return {
      externalCount: external.length,
      badRel: external.filter((a) => a.target !== '_blank' || !/noreferrer/.test(a.rel) || !/noopener/.test(a.rel)).map((a) => a.href),
      tracking: external.filter((a) => /(spm=|mi_id=|utparam=|scm=|pvid=|upStreamPrice=|last_time=|pcdk=|spmTag=)/.test(a.href)).map((a) => a.href),
      buyLinks: [...document.querySelectorAll('.bom-buy')].map((a) => ({ href: a.href, label: a.getAttribute('aria-label'), title: a.title })),
      readme: document.querySelector('.bom-head__actions a')?.href,
      excel: document.querySelectorAll('.bom-head__actions a')[1]?.href,
      missing: [...document.querySelectorAll('.bom-table--buy .bom-cell--link')].filter((c) => c.innerText.includes('原表未填')).length,
      shared: [...document.querySelectorAll('.bom-buy__shared')].map((e) => e.innerText),
      relCount: [...document.querySelectorAll('.bom-buy')].filter((a) => a.target === '_blank' && /noreferrer/.test(a.rel) && /noopener/.test(a.rel)).length,
    }
  })
  check('外链均 target=_blank + rel noreferrer noopener', linkAudit.badRel.length === 0, `bad=${linkAudit.badRel.length} external=${linkAudit.externalCount}`)
  check('外链已清理跟踪参数', linkAudit.tracking.length === 0, linkAudit.tracking.join(','))
  check('采购入口 22 个（第 2 项原表未填）且可访问名含「原表链接，可能失效」', linkAudit.buyLinks.length === 22 && linkAudit.buyLinks.every((l) => l.label && l.label.includes('原表链接，可能失效')), `count=${linkAudit.buyLinks.length}`)
  check('第 2 项采购入口显示「原表未填」', linkAudit.missing === 1, String(linkAudit.missing))
  check('共用链接标注 10 个（3–7 共 5 项 + 17–21 共 5 项）', linkAudit.shared.length === 10, linkAudit.shared.join(' '))
  check('采购链接按钮均 rel 安全', linkAudit.relCount === 22, String(linkAudit.relCount))
  check('原表链接指向 GitHub README', (linkAudit.readme || '').includes('fanhao375/microduck-replica/blob/master/BOM/README.md'), linkAudit.readme)
  check('Excel 下载链接指向 2026-11-02 文件（已编码）', (linkAudit.excel || '').includes('2026-11-02') && (linkAudit.excel || '').includes('.xlsx'), linkAudit.excel)

  // content presence
  const bodyText = await page.locator('.bom-page').innerText()
  for (const phrase of [
    '¥2,969.23',
    '¥2,830.23',
    '¥139.00',
    '隐藏成本与易漏项',
    '整套打印件',
    '全部勾选',
    '全部取消',
    '预留金',
    '飞特 HD-1910M',
    'XL330',
    '原表链接，可能失效',
    'microduck.bom.v1',
    '价格快照，不是报价单',
    '原表未填',
    '结构金属件',
    '轮滑',
    '螺纹胶',
  ]) {
    check(`页面含文案「${phrase}」`, norm(bodyText).includes(norm(phrase)))
  }
  check('页面无 console error / pageerror', errors.length === 0, errors.join(' | '))

  // hidden tab phrases
  await page.locator('#bom-tab-hidden').click()
  await page.waitForTimeout(400)
  const hiddenText = norm(await page.locator('#bom-panel-hidden').innerText())
  for (const phrase of [
    'NP-F550 充电器',
    '螺纹胶',
    '工具与耗材',
    '焊接工具（若没有）',
    '运费、补件与返工',
    '自己打印的耗材（若自打）',
    '经验区间，非原表数据',
    '原表没写清的地方，下单前对一遍',
    'V1 备选',
    '结构金属件 ¥45',
    '已经算进原表合计',
    '可能还要另掏钱',
  ]) {
    check(`隐藏成本 Tab 含文案「${phrase}」`, hiddenText.includes(norm(phrase)))
  }

  // resilience: corrupt / partial localStorage
  await page.evaluate(() => localStorage.setItem('microduck.bom.v1', 'not-json{{'))
  await page.reload({ waitUntil: 'load' })
  await page.waitForSelector('.bom-page')
  await page.waitForTimeout(500)
  s = await readStats(page)
  check('损坏的 localStorage → 回退默认（¥2,969.23 / 预留 ¥300）', s.checked === '¥2,969.23' && s.real === '¥3,269.23' && s.stored?.reserve === 300, s.checked + ' ' + s.real)

  await page.evaluate(() =>
    localStorage.setItem(
      'microduck.bom.v1',
      JSON.stringify({ checked: { p01: false }, printsOn: false, reserve: 9999 }),
    ),
  )
  await page.reload({ waitUntil: 'load' })
  await page.waitForSelector('.bom-page')
  await page.waitForTimeout(500)
  s = await readStats(page)
  check('旧/部分状态：缺省项回退全选、预留金夹到 ¥600', s.checked === '¥2,521.23' && s.real === '¥3,121.23' && s.stored?.reserve === 600, `${s.checked} / ${s.real}`)
  await page.locator('.bom-textbtn', { hasText: '恢复默认' }).click()
  await page.waitForTimeout(300)
  check('部分状态下「恢复默认」→ 回到 ¥2,969.23 + ¥300', (await readStats(page)).checked === '¥2,969.23' && (await readStats(page)).real === '¥3,269.23')

  await context.close()
}

// ============================================================
// MOBILE 390
// ============================================================
{
  const { context, page, errors } = await newPage(390, 844)
  let s
  const layout = await page.evaluate(() => {
    const vw = window.innerWidth
    const bad = [...document.querySelectorAll('.bom-page *')]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && (r.right > vw + 1 || r.left < -1)
      })
      .slice(0, 12)
      .map((el) => {
        const r = el.getBoundingClientRect()
        return `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} [x=${Math.round(r.left)},w=${Math.round(r.width)}]`
      })
    return {
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      innerWidth: vw,
      bad,
      pageScrollHeight: document.documentElement.scrollHeight,
    }
  })
  check('390: 页面无横向溢出', layout.scrollWidth <= 390 && layout.bodyScrollWidth <= 390 && layout.bad.length === 0, `scrollW=${layout.scrollWidth} bad=${layout.bad.join('; ')}`)

  const targets = await page.evaluate(() => {
    const sels = [
      '.bom-head__actions .btn',
      '.bom-tab',
      '.bom-chip',
      '.bom-minibtn',
      '.bom-check',
      '.bom-buy',
      '.bom-legend__item',
      '.bom-switch',
      '.bom-reserve__preset',
      '.bom-srclink',
      '.bom-hidden__actions .btn',
      '.bom-route__actions .btn',
    ]
    const out = {}
    for (const sel of sels) {
      const els = [...document.querySelectorAll(sel)].filter((el) => el.offsetParent !== null)
      if (!els.length) continue
      const hs = els.map((el) => Math.round(el.getBoundingClientRect().height))
      out[sel] = { count: els.length, minH: Math.min(...hs) }
    }
    return out
  })
  const smallTargets = Object.entries(targets).filter(([, v]) => v.minH < 40)
  check('390: 主要可点击目标高度均 ≥ 40px', smallTargets.length === 0, smallTargets.map(([k, v]) => `${k}:${v.minH}`).join(' '))

  // native mobile shots
  if (WANT_SHOTS) {
    await shot(page, '_bom-m-top.png')
    await scrollToSel(page, '#budget', -84)
    await shot(page, '_bom-m-budget.png')
    await scrollToSel(page, '.bom-comp', -70)
    await shot(page, '_bom-m-comp.png')
    await scrollToSel(page, '#bom-list', -84)
    await shot(page, '_bom-m-list.png')
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-tablecard', -80)
    await shot(page, '_bom-m-cards1.png')
    await page.evaluate(() => window.scrollBy(0, 760))
    await page.waitForTimeout(300)
    await shot(page, '_bom-m-cards2.png')
    await page.evaluate(() => window.scrollBy(0, 760))
    await page.waitForTimeout(300)
    await shot(page, '_bom-m-cards3.png')
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-notes', -70)
    await shot(page, '_bom-m-notes.png')
  }

  // mobile: uncheck first card
  await scrollToSel(page, '.bom-panel:not([hidden]) .bom-tablecard', -80)
  await page.locator('.bom-table--buy tbody tr').first().locator('input[type="checkbox"]').click()
  await page.waitForTimeout(300)
  check('390: 取消第 1 项 → 小计 ¥2,660.23，卡片显示「未备齐」', (await readStats(page)).checked === '¥2,660.23' && (await page.locator('.bom-table--buy tbody tr').first().innerText()).includes('未备齐'))
  if (WANT_SHOTS) await shot(page, '_bom-m-card-todo.png')
  await page.locator('.bom-table--buy tbody tr').first().locator('input[type="checkbox"]').click()
  await page.waitForTimeout(300)
  check('390: 重新勾选第 1 项 → ¥2,969.23', (await readStats(page)).checked === '¥2,969.23')

  // mobile: external filter + group select all/none
  await activeChip(page, '板卡·传感·电池').click()
  await page.waitForTimeout(250)
  check('390: 筛选「板卡·传感·电池」→ 9 张卡', (await page.locator('.bom-table--buy tbody tr').count()) === 9)
  check('390: 筛选后按钮为「勾选本组 (9)」/「取消本组 (9)」', (await activeMini(page, '勾选本组 (9)').count()) === 1 && (await activeMini(page, '取消本组 (9)').count()) === 1)
  await activeMini(page, '取消本组 (9)').click()
  await page.waitForTimeout(300)
  check('390: 取消本组 9 项 → ¥2,508.58', (await readStats(page)).checked === '¥2,508.58')
  await activeMini(page, '勾选本组 (9)').click()
  await page.waitForTimeout(300)
  check('390: 勾选本组 9 项 → 恢复 ¥2,969.23', (await readStats(page)).checked === '¥2,969.23')
  await activeChip(page, '全部').click()
  await page.waitForTimeout(250)

  // mobile: cardified table, no horizontal scroll container needed
  const mobTable = await page.evaluate(() => {
    const wrap = document.querySelector('.bom-panel:not([hidden]) .bom-tablecard')
    const tbl = document.querySelector('.bom-panel:not([hidden]) .bom-table')
    return {
      wrapW: wrap ? Math.round(wrap.getBoundingClientRect().width) : null,
      wrapScroll: wrap?.scrollWidth,
      wrapClient: wrap?.clientWidth,
      tableW: tbl ? Math.round(tbl.getBoundingClientRect().width) : null,
      scrollW: document.documentElement.scrollWidth,
    }
  })
  check('390: 表格已卡片化，不横向滚动（表格宽 ≤ 容器宽，页面 scrollW=390）', mobTable.scrollW <= 390 && mobTable.tableW <= mobTable.wrapW + 1 && mobTable.wrapScroll <= mobTable.wrapClient + 1, JSON.stringify(mobTable))

  // mobile interactions: prints switch and hidden tab
  await page.locator('#bom-tab-prints').click()
  await page.waitForTimeout(400)
  await scrollToSel(page, '#bom-list', -84)
  if (WANT_SHOTS) await shot(page, '_bom-m-prints-top.png')

  // mobile: prints filter + select none/all (progress only, money unchanged)
  await activeChip(page, '建议铝合金').click()
  await page.waitForTimeout(250)
  check('390: 打印件筛选「建议铝合金」→ 4 张卡', (await page.locator('.bom-table--prints tbody tr').count()) === 4)
  await activeMini(page, '取消本组 (4)').click()
  await page.waitForTimeout(300)
  s = await readStats(page)
  const printCount1 = norm(await page.locator('.bom-panel:not([hidden]) .bom-actions__count').innerText())
  check('390: 取消本组 4 项打印进度 → 本组 4 张卡未打印（全局 29/33），金额不变 ¥2,969.23', (await page.locator('.bom-table--prints tbody tr.is-todo').count()) === 4 && s.checked === '¥2,969.23' && printCount1 === '已打印29/33' && s.result.includes('其中已打印0项'), `${printCount1} | ${s.result}`)
  await activeMini(page, '勾选本组 (4)').click()
  await page.waitForTimeout(300)
  const printCount2 = norm(await page.locator('.bom-panel:not([hidden]) .bom-actions__count').innerText())
  check('390: 恢复本组 4 项打印进度 → 本组 4 张已打印（全局 33/33）', (await page.locator('.bom-table--prints tbody tr.is-done').count()) === 4 && printCount2 === '已打印33/33', printCount2)
  await activeChip(page, '全部').click()
  await page.waitForTimeout(250)
  check('390: 清除筛选 → 33 张卡全部已打印', (await page.locator('.bom-table--prints tbody tr.is-done').count()) === 33)

  await page.locator('.bom-switch').click()
  await page.waitForTimeout(300)
  check('390: 关闭整套 → ¥2,830.23', (await readStats(page)).checked === '¥2,830.23')
  if (WANT_SHOTS) {
    await shot(page, '_bom-m-prints-off.png')
    await page.locator('.bom-switch').click()
    await page.waitForTimeout(300)
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-tablecard', -80)
    await shot(page, '_bom-m-prints-cards.png')
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-notes', -70)
    await shot(page, '_bom-m-prints-notes.png')
  } else {
    await page.locator('.bom-switch').click()
    await page.waitForTimeout(250)
  }

  await page.locator('#bom-tab-hidden').click()
  await page.waitForTimeout(450)
  await scrollToSel(page, '#bom-list', -84)
  check('390: 隐藏成本 Tab → 6 张成本卡 / 7 条核对项', (await page.locator('.bom-costcard').count()) === 6 && (await page.locator('.bom-checkitem').count()) === 7)
  await page.locator('.bom-reservecalc__btn', { hasText: '¥500' }).click()
  await page.waitForTimeout(250)
  s = await readStats(page)
  check('390: 隐藏成本页设 ¥500 → 预留金 ¥500 / 现实预算 ¥3,469.23', s.real === '¥3,469.23' && (await page.locator('.bom-reservebox__v').innerText()).includes('¥500'), s.real)
  await page.locator('.bom-reservecalc__btn', { hasText: '¥300（默认）' }).click()
  await page.waitForTimeout(250)
  check('390: 隐藏成本页设回 ¥300 → 现实预算 ¥3,269.23', (await readStats(page)).real === '¥3,269.23')
  if (WANT_SHOTS) {
    await shot(page, '_bom-m-hidden1.png')
    await page.evaluate(() => window.scrollBy(0, 800))
    await page.waitForTimeout(300)
    await shot(page, '_bom-m-hidden2.png')
    await page.evaluate(() => window.scrollBy(0, 800))
    await page.waitForTimeout(300)
    await shot(page, '_bom-m-hidden3.png')
    await page.evaluate(() => window.scrollBy(0, 800))
    await page.waitForTimeout(300)
    await shot(page, '_bom-m-hidden4.png')
    await scrollToSel(page, '.bom-route', -70)
    await shot(page, '_bom-m-route.png')
    await scrollToSel(page, '.bom-source', -70)
    await shot(page, '_bom-m-source1.png')
    await page.evaluate(() => window.scrollBy(0, 760))
    await page.waitForTimeout(300)
    await shot(page, '_bom-m-source2.png')
  }

  const mobBad = await page.evaluate(() => {
    const vw = window.innerWidth
    return [...document.querySelectorAll('.bom-page *')]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && (r.right > vw + 1 || r.left < -1)
      })
      .slice(0, 8)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`)
  })
  check('390: 切换到打印件/隐藏成本后仍无横向溢出', mobBad.length === 0, mobBad.join(' '))
  check('390: 无 console error / pageerror', errors.length === 0, errors.join(' | '))
  await context.close()
}

// ============================================================
// TABLET 1024
// ============================================================
{
  const { context, page, errors } = await newPage(1024, 900)
  const info = await page.evaluate(() => {
    const vw = window.innerWidth
    const bad = [...document.querySelectorAll('.bom-page *')]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && (r.right > vw + 1 || r.left < -1)
      })
      .slice(0, 10)
      .map((el) => {
        const r = el.getBoundingClientRect()
        return `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} w=${Math.round(r.width)}`
      })
    const tc = document.querySelector('.bom-tablecard')
    return {
      scrollWidth: document.documentElement.scrollWidth,
      tableCards: document.querySelectorAll('.bom-table tbody tr').length,
      tablecard: tc
        ? { clientW: tc.clientWidth, scrollW: tc.scrollWidth, overflowX: getComputedStyle(tc).overflowX }
        : null,
      bad,
      theadPos: getComputedStyle(document.querySelector('.bom-table thead')).position,
    }
  })
  check('1024: 无横向溢出', info.scrollWidth <= 1024 && info.bad.length === 0, `scrollW=${info.scrollWidth} bad=${info.bad.join('; ')}`)
  check('1024: 桌面表格模式（thead 非 absolute）且表格不横向溢出', info.theadPos !== 'absolute' && info.tablecard && info.tablecard.scrollW <= info.tablecard.clientW + 1, JSON.stringify(info.tablecard))
  if (WANT_SHOTS) {
    await scrollToSel(page, '#bom-list', -84)
    await shot(page, '_bom-t-list.png')
    await scrollToSel(page, '.bom-panel:not([hidden]) .bom-tablecard', -84)
    await shot(page, '_bom-t-table.png')
    await scrollToSel(page, '.bom-route', -80)
    await shot(page, '_bom-t-route.png')
  }
  check('1024: 无 console error / pageerror', errors.length === 0, errors.join(' | '))
  await context.close()
}

// ============================================================
// DEEP LINKS
// ============================================================
for (const [hash, expectTab] of [
  ['#/bom?tab=hidden', 'hidden'],
  ['#/bom?tab=prints', 'prints'],
  ['#/bom?focus=hidden-costs', 'hidden'],
]) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const errs = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errs.push(msg.text())
  })
  page.on('pageerror', (e) => errs.push(e.message))
  await page.goto(`http://127.0.0.1:4173/${hash}`, { waitUntil: 'load' })
  await page.waitForSelector('.bom-page', { timeout: 15000 })
  await page.waitForTimeout(800)
  const selected = await page.locator(`#bom-tab-${expectTab}`).getAttribute('aria-selected')
  const visible = await page.locator(`#bom-panel-${expectTab}`).isVisible()
  const errorsText = errs.join(' | ')
  check(`深链 ${hash} → ${expectTab} Tab 激活、面板可见、无报错`, selected === 'true' && visible && errs.length === 0, `selected=${selected} visible=${visible} errs=${errorsText}`)
  await context.close()
}

await browser.close()

const failed = results.filter((r) => !r.ok)
console.log(`\n=== ${results.length - failed.length}/${results.length} checks passed ===`)
if (failed.length) {
  console.log('FAILED:')
  for (const f of failed) console.log(` - ${f.name} ${f.detail ? `(${f.detail})` : ''}`)
  process.exit(1)
}
