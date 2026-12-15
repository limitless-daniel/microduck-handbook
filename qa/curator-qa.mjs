import { chromium } from 'playwright-core'

const EXE = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const BASE = 'http://127.0.0.1:4173/'
const browser = await chromium.launch({ executablePath: EXE, headless: true })
const mode = process.argv[2] || 'overflow'

async function open(path, width, height) {
  const page = await browser.newPage({ viewport: { width, height } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
  await page.goto(BASE + '#' + path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts?.ready)
  await page.waitForTimeout(500)
  return { page, errors }
}

if (mode === 'overflow') {
  for (const width of [1440, 1024, 768, 390]) {
    for (const path of ['/routes', '/pitfalls', '/resources']) {
      const { page, errors } = await open(path, width, 900)
      const info = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth
        const offenders = []
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect()
          if (r.width === 0 || r.height === 0) continue
          if (r.right <= vw + 1 && r.left >= -1) continue
          let clipped = false
          let p = el.parentElement
          while (p && p !== document.body) {
            const cs = getComputedStyle(p)
            if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) {
              clipped = true
              break
            }
            p = p.parentElement
          }
          if (!clipped) {
            offenders.push({
              tag: el.tagName,
              cls: String(el.className || '').slice(0, 80),
              left: Math.round(r.left),
              right: Math.round(r.right),
              w: Math.round(r.width),
            })
          }
        }
        return { vw, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, offenders: offenders.slice(0, 10) }
      })
      console.log(`[${width}] ${path} vw=${info.vw} scrollWidth=${info.sw} bodySW=${info.bw}${info.offenders.length ? ' OFFENDERS: ' + JSON.stringify(info.offenders) : ' OK'}${errors.length ? ' ERRORS: ' + errors.join(' | ') : ''}`)
      await page.close()
    }
  }
}

if (mode === 'quiz') {
  const { page, errors } = await open('/routes', 1440, 1000)
  const state = async () => page.locator('.routes-quiz__card').innerText()
  // feitech path
  await page.locator('.routes-quiz__option', { hasText: '亲手装一只' }).click()
  await page.waitForTimeout(250)
  console.log('Q2 visible:', (await state()).includes('你愿意为这只鸭子花多少钱'))
  await page.locator('.routes-quiz__option', { hasText: '¥3,000 左右' }).click()
  await page.waitForTimeout(250)
  console.log('Q3 visible:', (await state()).includes('你愿意动手到什么程度'))
  await page.locator('.routes-quiz__option', { hasText: '能拧螺丝、会基础焊接' }).click()
  await page.waitForTimeout(700)
  const resultText = await page.locator('.routes-quiz__card').innerText()
  console.log('feitech result:', resultText.includes('飞特 HD-1910 复刻'), '| has next:', resultText.includes('从第 0 阶段开始'), '| caveat:', resultText.includes('先泼一盆冷水'))
  await page.screenshot({ path: 'qa/curator-quiz-result-desktop.png', fullPage: false })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  // screenshot quiz result region by scrolling to quiz
  await page.locator('.routes-quiz__card').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'qa/curator-quiz-result-desktop.png' })

  // restart, sim path
  await page.locator('button', { hasText: '重新测一次' }).click()
  await page.waitForTimeout(300)
  console.log('restart back to Q1:', (await state()).includes('你现在最想要的是什么'))
  await page.locator('.routes-quiz__option', { hasText: '先免费看看' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '0 元，先云养' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '最好别让我碰电烙铁' }).click()
  await page.waitForTimeout(700)
  const simText = await page.locator('.routes-quiz__card').innerText()
  console.log('sim result:', simText.includes('官方浏览器仿真'), '| verdict:', simText.includes('先零成本玩一玩'))

  // alt switch
  const altBtn = page.locator('.routes-result__alt')
  if (await altBtn.count()) {
    console.log('alt button:', (await altBtn.innerText()).trim())
    await altBtn.click()
    await page.waitForTimeout(300)
    console.log('override result:', (await page.locator('.routes-quiz__card').innerText()).includes('备选查看中'))
    await page.locator('.routes-result__alt').click()
    await page.waitForTimeout(300)
  }

  // xl330 path via restart
  await page.locator('button', { hasText: '重新测一次' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '复刻官方原版硬件' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '¥5,000 以上' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '电路和代码都想碰' }).click()
  await page.waitForTimeout(600)
  console.log('xl330 result:', (await page.locator('.routes-quiz__card').innerText()).includes('官方 XL330 路线'))

  // s288 path
  await page.locator('button', { hasText: '重新测一次' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '亲手装一只' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '还没算过' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '不想画 PCB' }).click()
  await page.waitForTimeout(600)
  console.log('s288 result:', (await page.locator('.routes-quiz__card').innerText()).includes('S288 免画板路线'))

  // official path
  await page.locator('button', { hasText: '重新测一次' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '直接拥有一只' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '¥3,000 左右' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '最好别让我碰电烙铁' }).click()
  await page.waitForTimeout(600)
  console.log('official result:', (await page.locator('.routes-quiz__card').innerText()).includes('官方成品 MicroDuck'))

  // keyboard: restart, focus first option, press Enter
  await page.locator('button', { hasText: '重新测一次' }).click()
  await page.waitForTimeout(300)
  const firstOption = page.locator('.routes-quiz__option').first()
  await firstOption.focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  console.log('keyboard advance to Q2:', (await state()).includes('你愿意为这只鸭子花多少钱'))
  console.log('focus after advance:', await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName))

  console.log('quiz errors:', errors.length ? errors.join(' | ') : 'none')
  await page.close()
}

if (mode === 'pitfalls') {
  const { page, errors } = await open('/pitfalls', 1440, 1000)
  const count = async () => (await page.locator('.pit-results__count').innerText()).trim()
  console.log('initial count:', await count(), '| cards:', await page.locator('.pit-card').count())
  // search
  await page.locator('#pit-search-input').fill('电池')
  await page.waitForTimeout(300)
  console.log('search 电池:', await count(), '| cards:', await page.locator('.pit-card').count(), '| mark:', await page.locator('mark.pit-mark').count())
  await page.screenshot({ path: 'qa/curator-pitfalls-search.png' })
  // category + search -> empty
  await page.locator('.pit-cat', { hasText: '打印' }).click()
  await page.waitForTimeout(300)
  console.log('打印+电池 count:', await count(), '| empty:', await page.locator('.pit-empty').count(), '| cards:', await page.locator('.pit-card').count())
  await page.screenshot({ path: 'qa/curator-pitfalls-empty.png' })
  // suggestion chip
  await page.locator('.pit-empty__chip', { hasText: 'ToF' }).click()
  await page.waitForTimeout(300)
  console.log('after suggestion ToF:', await count(), '| cards:', await page.locator('.pit-card').count(), '| active cat:', (await page.locator('.pit-cat.is-active').innerText()).replace(/\s+/g, ' '))
  // clear via reset button
  await page.locator('.pit-results__reset').click()
  await page.waitForTimeout(300)
  console.log('after reset:', await count(), '| cards:', await page.locator('.pit-card').count())
  // tag click
  await page.locator('.pit-card__tag', { hasText: '急停' }).first().click()
  await page.waitForTimeout(400)
  console.log('after tag click:', await count(), '| input:', await page.locator('#pit-search-input').inputValue())
  // clear by search clear button
  await page.locator('.pit-search__clear').click()
  await page.waitForTimeout(300)
  // keyboard "/" focus
  await page.locator('h1').click()
  await page.keyboard.press('/')
  await page.waitForTimeout(200)
  console.log('slash focuses search:', await page.evaluate(() => document.activeElement?.id))
  await page.keyboard.type('ToF')
  await page.waitForTimeout(300)
  console.log('typed ToF count:', await count())
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  console.log('esc cleared:', await page.locator('#pit-search-input').inputValue(), '| count:', await count())
  // category only
  await page.locator('.pit-cat', { hasText: '安全' }).click()
  await page.waitForTimeout(300)
  console.log('安全 category:', await count(), '| cards:', await page.locator('.pit-card').count())
  await page.locator('.pit-cat', { hasText: '全部' }).click()
  await page.waitForTimeout(300)
  // featured jump
  await page.locator('.pit-feature').first().click()
  await page.waitForTimeout(900)
  console.log('featured jump scrollY:', await page.evaluate(() => Math.round(window.scrollY)), '| active focus card:', await page.evaluate(() => document.activeElement?.id || ''))
  // safety anchor via footer hash
  await page.goto(BASE + '#/pitfalls?focus=safety', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  const safetyPos = await page.evaluate(() => {
    const el = document.getElementById('safety')
    const r = el.getBoundingClientRect()
    return { top: Math.round(r.top), scrollY: Math.round(window.scrollY), hash: location.hash }
  })
  console.log('focus=safety:', JSON.stringify(safetyPos))
  await page.screenshot({ path: 'qa/curator-pitfalls-safety.png' })
  console.log('pitfalls errors:', errors.length ? errors.join(' | ') : 'none')
  await page.close()
}

if (mode === 'resources') {
  const { page, errors } = await open('/resources', 1440, 1000)
  console.log('faq count:', await page.locator('.res-faq__item').count(), '| groups:', await page.locator('.res-faq__group').count(), '| open:', await page.locator('.res-faq__item.is-open').count())
  // click first FAQ
  const q1 = page.locator('.res-faq__q').first()
  console.log('aria-expanded before:', await q1.getAttribute('aria-expanded'))
  await q1.click()
  await page.waitForTimeout(400)
  console.log('after click expanded:', await q1.getAttribute('aria-expanded'), '| visible panels:', await page.locator('.res-faq__a:not([hidden])').count())
  await page.locator('.res-faq__q').nth(1).click()
  await page.waitForTimeout(300)
  console.log('exclusive open count:', await page.locator('.res-faq__item.is-open').count())
  await page.screenshot({ path: 'qa/curator-resources-faq-open.png' })
  // keyboard toggle on third
  const q3 = page.locator('.res-faq__q').nth(2)
  await q3.focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  console.log('keyboard Enter expanded q3:', await q3.getAttribute('aria-expanded'))
  await page.keyboard.press('Space')
  await page.waitForTimeout(300)
  console.log('keyboard Space collapsed q3:', await q3.getAttribute('aria-expanded'))
  // footer focus=faq
  await page.goto(BASE + '#/resources?focus=faq', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1400)
  const faqPos = await page.evaluate(() => {
    const el = document.getElementById('faq')
    const r = el.getBoundingClientRect()
    return { top: Math.round(r.top), scrollY: Math.round(window.scrollY), open: document.querySelectorAll('.res-faq__item.is-open').length, hash: location.hash }
  })
  console.log('focus=faq:', JSON.stringify(faqPos))
  // in-page jump
  await page.locator('.cp-jump a', { hasText: '版本矩阵' }).click()
  await page.waitForTimeout(1200)
  const jumpPos = await page.evaluate(() => {
    const el = document.getElementById('versions')
    return { top: Math.round(el.getBoundingClientRect().top), hash: location.hash, isResources: Boolean(document.querySelector('.res-page')) }
  })
  console.log('jump versions:', JSON.stringify(jumpPos))
  console.log('resources errors:', errors.length ? errors.join(' | ') : 'none')
  await page.close()
}

if (mode === 'links') {
  for (const path of ['/routes', '/pitfalls', '/resources']) {
    const { page } = await open(path, 1440, 1000)
    const bad = await page.evaluate(() => {
      const out = []
      for (const a of document.querySelectorAll('main a[href]')) {
        const href = a.getAttribute('href') || ''
        if (a.target === '_blank') {
          if (!/noreferrer/.test(a.rel) || !/noopener/.test(a.rel)) out.push({ href, rel: a.rel })
        }
        if (href.startsWith('#') && !href.startsWith('#/')) out.push({ href, why: 'raw hash' })
      }
      return out
    })
    console.log(path, 'bad links:', bad.length ? JSON.stringify(bad) : 'none')
    await page.close()
  }
}

if (mode === 'mobile') {
  const { page } = await open('/routes', 390, 844)
  await page.locator('.routes-quiz__option', { hasText: '亲手装一只' }).click()
  await page.waitForTimeout(300)
  await page.locator('.routes-quiz__option', { hasText: '¥3,000 左右' }).click()
  await page.waitForTimeout(300)
  await page.locator('.routes-quiz__option', { hasText: '能拧螺丝、会基础焊接' }).click()
  await page.waitForTimeout(800)
  await page.screenshot({ path: 'qa/curator-quiz-result-mobile.png' })
  await page.close()
}

if (mode === 'anchors') {
  const { page, errors } = await open('/routes', 1440, 1000)
  // in-page jump
  await page.locator('.cp-jump a', { hasText: '对比表' }).click()
  await page.waitForTimeout(1300)
  console.log('routes jump compare:', JSON.stringify(await page.evaluate(() => ({ hash: location.hash, routes: !!document.querySelector('.routes-page'), top: Math.round(document.getElementById('compare').getBoundingClientRect().top) }))))
  // table column link -> route detail
  await page.locator('.routes-table__col-name').first().click()
  await page.waitForTimeout(1300)
  console.log('table col -> route:', JSON.stringify(await page.evaluate(() => ({ hash: location.hash, routes: !!document.querySelector('.routes-page'), top: Math.round(document.getElementById('route-feitech').getBoundingClientRect().top) }))))
  // hero aside link -> quiz
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.locator('.routes-head__card-link').click()
  await page.waitForTimeout(1300)
  console.log('hero aside -> quiz:', JSON.stringify(await page.evaluate(() => ({ hash: location.hash, quizTop: Math.round(document.getElementById('quiz').getBoundingClientRect().top) }))))
  // quiz result internal CTA "看三条路线对比"
  await page.locator('.routes-quiz__option', { hasText: '亲手装一只' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '¥3,000 左右' }).click()
  await page.waitForTimeout(250)
  await page.locator('.routes-quiz__option', { hasText: '能拧螺丝、会基础焊接' }).click()
  await page.waitForTimeout(700)
  await page.locator('.routes-result__next a', { hasText: '看三条路线对比' }).click()
  await page.waitForTimeout(1300)
  console.log('result CTA -> compare:', JSON.stringify(await page.evaluate(() => ({ hash: location.hash, routes: !!document.querySelector('.routes-page'), top: Math.round(document.getElementById('compare').getBoundingClientRect().top), quizVisible: !!document.querySelector('.routes-result__name') }))))
  // skip link behavior
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.keyboard.press('Tab')
  console.log('first tab focus:', await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName))
  await page.keyboard.press('Enter')
  await page.waitForTimeout(600)
  console.log('after skip link:', JSON.stringify(await page.evaluate(() => ({ hash: location.hash, title: document.title, routes: !!document.querySelector('.routes-page') }))))
  console.log('routes errors:', errors.length ? errors.join(' | ') : 'none')
  await page.close()
}

await browser.close()
