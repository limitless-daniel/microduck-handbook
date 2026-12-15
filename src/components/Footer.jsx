import DuckMark from './art/DuckMark.jsx'
import DuckMini from './art/DuckMini.jsx'

const YEAR = '2026'
const VERSION = '2026.12.15'

export default function Footer({ onNavigate }) {
  const go = (event, path) => {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <footer className="site-footer" id="site-footer">
      <div className="site-footer__cta">
        <div className="container site-footer__cta-grid">
          <div>
            <p className="eyebrow eyebrow--on-dark" style={{ color: 'var(--yellow)' }}>
              <span className="eyebrow__num">GO</span> READY WHEN YOU ARE
            </p>
            <h2 className="site-footer__title">
              别只看。<br />
              <em>开始装</em>。
            </h2>
            <p>
              先花 30 分钟看懂它，再用一个周末开始。第一颗螺丝拧上去之后，这只鸭子就开始属于你了。
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <a className="btn btn--primary" href="#/guide" onClick={(event) => go(event, '/guide')}>
                从第 0 阶段开始 <span className="btn__arrow">→</span>
              </a>
              <a className="btn btn--ghost" style={{ color: 'var(--paper)', borderColor: 'rgba(247,242,231,.5)' }} href="#/bom" onClick={(event) => go(event, '/bom')}>
                先看采购清单
              </a>
            </div>
          </div>
          <div className="site-footer__art" aria-hidden="true">
            <DuckMini style={{ width: 'min(260px, 64vw)', height: 'auto' }} />
          </div>
        </div>
      </div>

      <div className="container site-footer__main">
        <div className="site-footer__brand">
          <a className="brand" href="#/" onClick={(event) => go(event, '/')} style={{ color: 'var(--paper)' }}>
            <DuckMark className="brand__mark" />
            <span className="brand__text">
              <span className="brand__name">微鸭手搓手册</span>
              <span className="brand__sub" style={{ color: 'rgba(247,242,231,.55)' }}>
                MicroDuck Field Manual
              </span>
            </span>
          </a>
          <p>
            一份写给新手的 MicroDuck 复刻指南。基于 2026 年 12 月公开的中文复刻资料整理，
            与 Pollen Robotics、Hugging Face 及任何复刻项目作者均无隶属关系。
          </p>
        </div>

        <div>
          <h3>开始手搓</h3>
          <div className="site-footer__links">
            <a href="#/routes" onClick={(event) => go(event, '/routes')}>选一条路线</a>
            <a href="#/guide" onClick={(event) => go(event, '/guide')}>九个阶段路线图</a>
            <a href="#/bom" onClick={(event) => go(event, '/bom')}>采购清单与预算</a>
            <a href="#/wiring" onClick={(event) => go(event, '/wiring')}>交互式接线图</a>
            <a href="#/software" onClick={(event) => go(event, '/software')}>烧录、标定与首跑</a>
          </div>
        </div>

        <div>
          <h3>遇到问题</h3>
          <div className="site-footer__links">
            <a href="#/pitfalls" onClick={(event) => go(event, '/pitfalls')}>翻车急救</a>
            <a href="#/pitfalls?focus=safety" onClick={(event) => go(event, '/pitfalls?focus=safety')}>安全红线</a>
            <a href="#/resources" onClick={(event) => go(event, '/resources')}>资料与版本</a>
            <a href="#/resources?focus=faq" onClick={(event) => go(event, '/resources?focus=faq')}>常见问题</a>
          </div>
        </div>

        <div>
          <h3>原始资料</h3>
          <div className="site-footer__links">
            <a href="https://github.com/fanhao375/microduck-replica" target="_blank" rel="noreferrer noopener">
              飞特复刻主仓库 ↗
            </a>
            <a href="https://github.com/fanhao375/microduck-replica-cad" target="_blank" rel="noreferrer noopener">
              CAD 与打印资料 ↗
            </a>
            <a href="https://github.com/pollen-robotics/microduck" target="_blank" rel="noreferrer noopener">
              官方软件仓库 ↗
            </a>
            <a href="https://huggingface.co/spaces/pollen-robotics/microduck-simulator" target="_blank" rel="noreferrer noopener">
              官方浏览器仿真 ↗
            </a>
          </div>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <span>
          © {YEAR} 微鸭手搓手册 · 资料版 {VERSION} · 独立整理，非官方文档。价格、版本与链接会变，下单前务必核对原始资料。
        </span>
        <span>
          引用来源：Pollen Robotics / Hugging Face、fanhao375/microduck-replica、机械行者Robo 等；模型与图纸遵循原项目许可（CC BY-NC-SA 4.0 等）。
          <a href="#/resources" onClick={(event) => go(event, '/resources')}>查看完整署名与许可 →</a>
        </span>
      </div>
    </footer>
  )
}
