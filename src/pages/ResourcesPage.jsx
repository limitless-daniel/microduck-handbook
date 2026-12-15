import { useEffect, useMemo, useState } from 'react'
import '../styles/content-pages.css'
import {
  RESOURCE_META,
  versionSnapshot,
  versionGroups,
  versionMatrix,
  resourceGroups,
  faqGroups,
  faqs,
  credits,
  licenses,
  trademarkNote,
} from '../data/resources.js'

/* ------------------------------ tiny icons ------------------------------ */

const iconBase = {
  width: 15,
  height: 15,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
}

function IconArrowUpRight() {
  return (
    <svg {...iconBase} width="13" height="13">
      <path d="M6 14 14 6M7.5 6H14v6.5" />
    </svg>
  )
}

function IconArrowRight() {
  return (
    <svg {...iconBase}>
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  )
}

function IconArrowDown() {
  return (
    <svg {...iconBase} width="14" height="14">
      <path d="M10 4v12M5 11l5 5 5-5" />
    </svg>
  )
}

function IconRefresh() {
  return (
    <svg {...iconBase} width="14" height="14">
      <path d="M16.2 8.2A6.4 6.4 0 1 0 16 12" />
      <path d="M16.4 4v4.4H12" />
    </svg>
  )
}

function Ext({ href, className = '', children }) {
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer noopener">
      {children}
      <span className="cp-sr">（在新窗口打开）</span>
    </a>
  )
}

/* ------------------------------ helpers -------------------------------- */

const FAQ_INDEX = Object.fromEntries(faqs.map((item, index) => [item.id, index + 1]))

const groupedVersions = versionGroups
  .map((group) => ({
    ...group,
    items: versionMatrix.filter((row) => row.group === group.id),
  }))
  .filter((group) => group.items.length > 0)

function SectionHead({ num, en, title, lead, note, titleId }) {
  return (
    <div className="cp-sec-head">
      <div className="cp-sec-head__main">
        <p className="eyebrow">
          <span className="eyebrow__num">{num}</span> {en}
        </p>
        <h2 className="display display--md" id={titleId}>
          {title}
        </h2>
        {lead ? <p className="cp-sec-head__lead">{lead}</p> : null}
      </div>
      {note ? <p className="cp-sec-head__note">{note}</p> : null}
    </div>
  )
}

/* --------------------------------- page --------------------------------- */

export default function ResourcesPage({ query }) {
  const focus = query?.get('focus') || ''
  const [openFaq, setOpenFaq] = useState(null)

  // Jumping from the footer to "常见问题" opens the first question so the
  // accordion is immediately discoverable.
  useEffect(() => {
    if (focus === 'faq') {
      setOpenFaq((current) => current || faqs[0]?.id || null)
    }
  }, [focus])

  const toggleFaq = (id) => {
    setOpenFaq((current) => (current === id ? null : id))
  }

  const jumpItems = [
    { id: 'versions', label: '版本矩阵' },
    { id: 'links', label: '资源分组' },
    { id: 'faq', label: '常见问题' },
    { id: 'credits', label: '署名与许可' },
  ]

  const faqCountByGroup = useMemo(
    () =>
      faqGroups.reduce((acc, group) => {
        acc[group.id] = faqs.filter((item) => item.group === group.id).length
        return acc
      }, {}),
    [],
  )

  return (
    <div className="res-page content-page">
      <header className="page-head res-head">
        <div className="container res-head__inner">
          <nav className="crumbs" aria-label="面包屑">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <span>资料库</span>
          </nav>
          <div className="res-head__grid">
            <div className="res-head__copy">
              <p className="eyebrow">
                <span className="eyebrow__num">07</span> LIBRARY &amp; SOURCES
              </p>
              <h1 className="page-title">
                把出处，
                <br />
                摆在<span className="hl hl--teal">桌面上</span>。
              </h1>
              <p className="page-lead">
                这本手册不是官方文档，也不打算假装是。所有版本、链接、署名与许可都集中在这里，{RESOURCE_META.asOf} 全站核对；动手前，请以原始仓库与官方页面为准。
              </p>
              <div className="res-head__meta">
                <span className="pill pill--soft">{versionMatrix.length} 项版本记录</span>
                <span className="pill pill--soft">{resourceGroups.reduce((sum, group) => sum + group.links.length, 0)} 个资源入口</span>
                <span className="pill pill--soft">{faqs.length} 个常见问题</span>
                <span className="pill pill--yellow">资料版 {RESOURCE_META.asOf}</span>
              </div>
            </div>

            <aside className="res-head__aside" aria-label="当前版本速查">
              <p className="res-head__aside-title">
                当前版本速查
                <span>{RESOURCE_META.asOf}</span>
              </p>
              <ul className="res-head__snapshot">
                <li>
                  <span>最新正式软件</span>
                  <b>{RESOURCE_META.softwareLatest}</b>
                  <em>{RESOURCE_META.softwareLatestDate} 发布 · 逐键改键 + 13 情绪</em>
                </li>
                <li>
                  <span>1104 整卡镜像</span>
                  <b>{RESOURCE_META.imageTag}</b>
                  <em>发布页现标预装 {RESOURCE_META.imagePreinstalled}</em>
                </li>
                <li>
                  <span>3MF 打印工程</span>
                  <b>12-15 版</b>
                  <em>5 盘 · 第 4 盘右壳带开关口</em>
                </li>
                <li>
                  <span>装配 BOM</span>
                  <b>{RESOURCE_META.bomVersion}</b>
                  <em>{RESOURCE_META.bomTotal} · 12-07 同步</em>
                </li>
                <li>
                  <span>本手册资料版</span>
                  <b>{RESOURCE_META.asOf}</b>
                  <em>版本、价格、链接全站核对</em>
                </li>
              </ul>
              <a className="res-head__aside-link" href="#/resources?focus=versions">
                直接看版本矩阵 <IconArrowDown />
              </a>
            </aside>
          </div>
        </div>
      </header>

      <nav className="cp-jump" aria-label="本页导航">
        <div className="container cp-jump__inner">
          <span className="cp-jump__label">本页</span>
          {jumpItems.map((item) => (
            <a
              key={item.id}
              href={`#/resources?focus=${item.id}`}
              className={focus === item.id ? 'is-active' : ''}
              aria-current={focus === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* 01 — versions */}
      <section className="section res-versions" id="versions" aria-labelledby="versions-title">
        <div className="container">
          <SectionHead
            num="01"
            en="VERSIONS AT A GLANCE"
            title="版本矩阵：别拿旧版对不上"
            lead="这份资料更新很快：3MF、装配书、BOM、镜像、软件各有各的日期。下表把“现在是什么版本、核对到哪天、边界在哪”放在一起。"
            note={`核对日期 ${RESOURCE_META.asOf}；以原始仓库 release / README 为准。手机上表格可左右滑动。`}
            titleId="versions-title"
          />

          <div className="res-snapshot">
            <div className="res-snapshot__head">
              <p className="eyebrow eyebrow--plain">
                <span className="eyebrow__num">⌁</span> WHAT CHANGED WHEN
              </p>
              <p className="res-snapshot__hint">横向滑动看完整时间线 →</p>
            </div>
            <ol className="res-snapshot__track" aria-label="2026 年 11 月至 12 月版本时间线">
              {versionSnapshot.map((item) => (
                <li key={`${item.date}-${item.label}`} className="res-snapshot__item">
                  <span className="res-snapshot__date">{item.date}</span>
                  <span className="res-snapshot__dot" aria-hidden="true" />
                  <strong className="res-snapshot__label">{item.label}</strong>
                  <span className="res-snapshot__note">{item.note}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="res-vgroups">
            {groupedVersions.map((group) => (
              <div key={group.id} className="res-vgroup">
                <div className="res-vgroup__head">
                  <h3 className="res-vgroup__title">
                    <span className="res-vgroup__bar" aria-hidden="true" />
                    {group.label}
                    <span className="res-vgroup__en">{group.en}</span>
                  </h3>
                  <span className="res-vgroup__count">{group.items.length} 项</span>
                </div>
                <p className="res-vtable__swipe" aria-hidden="true">
                  <span>←</span> 左右滑动，查看 版本 / 日期 / 入口 <span>→</span>
                </p>
                <div
                  className="cp-table-scroll res-vtable-wrap"
                  role="region"
                  aria-label={`${group.label}版本表，可横向滚动`}
                  tabIndex={0}
                >
                  <table className="res-vtable">
                    <caption className="cp-sr">{group.label}版本矩阵</caption>
                    <thead>
                      <tr>
                        <th scope="col">资料</th>
                        <th scope="col">当前版本</th>
                        <th scope="col">日期</th>
                        <th scope="col">入口</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.items.map((row) => (
                        <tr key={row.id}>
                          <th scope="row">
                            <span className="res-vtable__item">{row.item}</span>
                            <span className="res-vtable__scope">{row.scope}</span>
                          </th>
                          <td>
                            <span className="res-vtable__version">{row.version}</span>
                            <span className={`res-status res-status--${row.status}`}>{row.statusLabel}</span>
                          </td>
                          <td>
                            <span className="res-vtable__date">{row.date}</span>
                          </td>
                          <td>
                            {row.link ? (
                              <Ext href={row.link.url} className="res-vtable__link">
                                {row.link.label} <IconArrowUpRight />
                              </Ext>
                            ) : (
                              <span className="res-vtable__none">本页</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          <div className="res-readnote">
            <p className="res-readnote__title">
              <span aria-hidden="true">↳</span> 怎么读这张表：三个“不同步”很正常
            </p>
            <div className="res-readnote__grid">
              <p>
                <strong>3MF 是 12-15，SolidWorks 是 10-20。</strong>
                3MF 是打印摆盘工程，会随开关口等细节更新；SolidWorks 源文件仍是 v2.2，改动件用 STEP 对照。打哪一版，以 3MF 与 CAD 说明为准。
              </p>
              <p>
                <strong>镜像 11-04 发布，软件却是 2026.12.9。</strong>
                1104 镜像发布页会随软件更新重刷预装版本；新卡烧它，已有卡在 Studio → 设置 → 软件更新里升级。
              </p>
              <p>
                <strong>BOM 是 11-02，不代表今天的淘宝价。</strong>
                它是一份采购记录：33 项打印件 + 23 项外购件，合计 ¥2,969.23。价格、链接、拼团都会变，下单前逐项核对。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — resource groups */}
      <section className="section res-links" id="links" aria-labelledby="links-title">
        <div className="container">
          <SectionHead
            num="02"
            en="LINK SHELF"
            title="资源分组：按要做的事找"
            lead="不按“看起来厉害”排序，按你此刻要做的事：买件、打印、接线、烧录、还是查别人的路线。每个入口都注明它解决什么。"
            note={`全部外链于 ${RESOURCE_META.linkCheckedAt} 核对可访问；GitHub 仓库、淘宝与商店页面可能变化。`}
            titleId="links-title"
          />
          <div className="res-groups">
            {resourceGroups.map((group, index) => (
              <section
                key={group.id}
                className={`res-group rt-acc--${group.accent}`}
                aria-labelledby={`res-group-${group.id}`}
              >
                <div className="res-group__head">
                  <span className="res-group__idx" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="res-group__titles">
                    <h3 className="res-group__title" id={`res-group-${group.id}`}>
                      {group.title}
                    </h3>
                    <p className="res-group__en">{group.en}</p>
                  </div>
                  <span className="res-group__count">{group.links.length} 个入口</span>
                </div>
                <p className="res-group__blurb">{group.blurb}</p>
                <ul className="res-group__list">
                  {group.links.map((link) => (
                    <li key={link.url}>
                      <Ext href={link.url} className="res-link">
                        <span className="res-link__main">
                          <span className="res-link__label">
                            {link.label}
                            <span className="res-link__arrow" aria-hidden="true">
                              <IconArrowUpRight />
                            </span>
                          </span>
                          <span className="res-link__note">{link.note}</span>
                        </span>
                        <span className="res-link__kind">{link.kind}</span>
                      </Ext>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — FAQ */}
      <section className="section res-faq" id="faq" aria-labelledby="faq-title">
        <div className="container">
          <SectionHead
            num="03"
            en="FREQUENTLY ASKED"
            title="常见问题：先看这里，再开新帖"
            lead="把“值不值得入坑、要花多少钱、能不能走、能不能商用”这些最常被问到的，一次说清楚。点问题展开；再点一次收起。"
            note={`共 ${faqs.length} 问，按主题分组。答案基于 ${RESOURCE_META.asOf} 的资料；政策与许可以原始仓库为准。`}
            titleId="faq-title"
          />
          <div className="res-faq__groups">
            {faqGroups.map((group) => {
              const items = faqs.filter((item) => item.group === group.id)
              if (!items.length) return null
              return (
                <div key={group.id} className="res-faq__group">
                  <div className="res-faq__group-head">
                    <h3 className="res-faq__group-title">
                      {group.label}
                      <span className="res-faq__group-en">{group.en}</span>
                    </h3>
                    <span className="res-faq__group-count">{faqCountByGroup[group.id]} 问</span>
                  </div>
                  <div className="res-faq__list">
                    {items.map((item) => {
                      const isOpen = openFaq === item.id
                      return (
                        <div key={item.id} className={`res-faq__item${isOpen ? ' is-open' : ''}`}>
                          <h4 className="res-faq__q-wrap">
                            <button
                              type="button"
                              id={`faq-q-${item.id}`}
                              className="res-faq__q"
                              aria-expanded={isOpen}
                              aria-controls={`faq-a-${item.id}`}
                              onClick={() => toggleFaq(item.id)}
                            >
                              <span className="res-faq__num" aria-hidden="true">
                                {String(FAQ_INDEX[item.id]).padStart(2, '0')}
                              </span>
                              <span className="res-faq__q-text">{item.q}</span>
                              <span className="res-faq__icon" aria-hidden="true">
                                {isOpen ? '−' : '+'}
                              </span>
                            </button>
                          </h4>
                          <div
                            id={`faq-a-${item.id}`}
                            className="res-faq__a"
                            role="region"
                            aria-labelledby={`faq-q-${item.id}`}
                            hidden={!isOpen}
                          >
                            <div className="res-faq__a-inner">
                              {item.a.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                              ))}
                              {item.links?.length ? (
                                <div className="res-faq__links">
                                  {item.links.map((link) => (
                                    <Ext key={link.url} href={link.url} className="res-faq__link">
                                      {link.label} <IconArrowUpRight />
                                    </Ext>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="res-faq__foot">
            <p>没找到你的问题？先去原始仓库的 README / Issues 搜一遍；也可以回翻车急救按现象搜。</p>
            <div className="res-faq__foot-actions">
              <a className="btn btn--dark btn--sm" href="#/pitfalls">
                翻车急救 <IconArrowRight />
              </a>
              <Ext className="btn btn--ghost btn--sm" href="https://github.com/fanhao375/microduck-replica/issues">
                复刻主仓 Issues <IconArrowUpRight />
              </Ext>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — credits & licenses */}
      <section className="section res-credits" id="credits" aria-labelledby="credits-title">
        <div className="container">
          <SectionHead
            num="04"
            en="CREDITS & LICENSES"
            title="署名与许可：谁做了什么，能怎么用"
            lead="这只鸭子和这本手册都站在很多人的工作上。名字、来源和许可写清楚，是对原作者最基本的尊重，也方便你判断能怎么用。"
            note={`以下为 ${RESOURCE_META.asOf} 核对摘要，不构成法律意见；以原始仓库 LICENSE / NOTICE 为准。`}
            titleId="credits-title"
          />

          <div className="res-credits__grid">
            {credits.map((credit) => (
              <article key={credit.id} className={`res-credit rt-acc--${credit.accent}`}>
                <div className="res-credit__top">
                  <span className="res-credit__role">{credit.role}</span>
                  <span className="res-credit__en">{credit.en}</span>
                </div>
                <h3 className="res-credit__name">{credit.name}</h3>
                <p className="res-credit__body">{credit.contribution}</p>
                {credit.links?.length ? (
                  <div className="res-credit__links">
                    {credit.links.map((link) => (
                      <Ext key={link.url} href={link.url} className="res-credit__link">
                        {link.label} <IconArrowUpRight />
                      </Ext>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>

          <div className="res-license-block">
            <div className="res-license-block__head">
              <div>
                <p className="eyebrow eyebrow--plain">
                  <span className="eyebrow__num">§</span> LICENSE LEDGER
                </p>
                <h3 className="display display--sm">许可一览：代码、文档、模型、镜像不是同一个许可</h3>
              </div>
              <p className="res-license-block__hint">
                最容易踩的误区：把“代码是 Apache-2.0”当成“模型和图纸也能随便用”。下面按对象拆开写。
              </p>
            </div>
            <ul className="res-licenses">
              {licenses.map((item) => (
                <li key={item.id} className={`res-license res-license--${item.tone}`}>
                  <div className="res-license__row">
                    <div className="res-license__head">
                      <span className="res-license__tone" aria-hidden="true" />
                      <h4 className="res-license__subject">{item.subject}</h4>
                    </div>
                    <span className="res-license__badge">{item.license}</span>
                  </div>
                  <p className="res-license__note">{item.note}</p>
                  {item.link ? (
                    <Ext href={item.link.url} className="res-license__link">
                      {item.link.label} <IconArrowUpRight />
                    </Ext>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="res-license-block__trademark">{trademarkNote}</p>
          </div>

          <div className="res-cite">
            <div className="res-cite__head">
              <p className="eyebrow eyebrow--on-dark">
                <span className="eyebrow__num">©</span> HOW TO CITE
              </p>
              <h3 className="res-cite__title">想引用这本手册？可以，但请带上出处</h3>
            </div>
            <div className="res-cite__body">
              <p>
                欢迎引用本手册的路线对比、避坑清单与版本核对，但请：保留原始项目署名（Pollen Robotics、fanhao375、机械行者Robo 等）；不要暗示官方背书；商业使用先联系相关原作者；引用本手册文字请注明《微鸭手搓手册》与资料版日期（{RESOURCE_META.asOf}）。
              </p>
              <ul className="res-cite__list">
                <li>原始事实与图纸：以对应仓库的 LICENSE / NOTICE 为准。</li>
                <li>镜像与模型：个人非商业；不要卖烧好的卡，不要随收费产品分发。</li>
                <li>CAD 与说明书：CC BY-NC-SA 4.0，署名 + 非商业 + 相同方式共享。</li>
              </ul>
              <div className="res-cite__actions">
                <Ext className="btn btn--primary btn--sm" href="https://github.com/fanhao375/microduck-replica">
                  去复刻主仓库 <IconArrowUpRight />
                </Ext>
                <Ext className="btn btn--ghost btn--sm res-cite__ghost" href="https://github.com/fanhao375/microduck-replica-cad">
                  去 CAD 仓库 <IconArrowUpRight />
                </Ext>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* next */}
      <section className="section section--tight res-next" aria-labelledby="res-next-title">
        <div className="container">
          <div className="res-next__inner">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__num">→</span> BACK TO BUILDING
              </p>
              <h2 className="display display--md" id="res-next-title">
                资料对完了？回去动手。
              </h2>
            </div>
            <div className="res-next__actions">
              <a className="btn btn--dark btn--sm" href="#/routes">
                回到路线对比 <IconArrowRight />
              </a>
              <a className="btn btn--primary btn--sm" href="#/guide">
                从第 0 阶段开始 <IconArrowRight />
              </a>
              <a className="btn btn--ghost btn--sm" href="#/pitfalls">
                翻车急救 <IconArrowRight />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
