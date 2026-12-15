import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import {
  WIRING_META,
  WIRING_GROUPS,
  WIRING_LEGEND,
  WIRING_OVERVIEW,
  WIRING_STEPS,
  WIRING_TABLE,
  WIRING_NODES,
  WIRING_CHECKLIST,
  WIRING_SAFETY,
  WIRING_IMU_NOTE,
  WIRING_SOURCES,
  WIRING_DISCLAIMER,
} from '../data/wiring.js'
import '../styles/wiring.css'

/* ============================================================
   Helpers
   ============================================================ */

const SVG_W = 1120
const SVG_H = 830
const TOTAL = WIRING_STEPS.length
const CHECK_KEY = 'microduck.wiring.checklist.v1'

const pad2 = (n) => String(n).padStart(2, '0')

function rich(text, keyPrefix) {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, i) =>
    part.startsWith('**') ? (
      <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={`${keyPrefix}-${i}`}>{part}</Fragment>
    ),
  )
}

// Orthogonal polyline → SVG path with rounded corners.
function roundedPath(points, radius = 12) {
  if (!points || points.length < 2) return ''
  const f = (n) => Math.round(n * 100) / 100
  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x0, y0] = points[i - 1]
    const [x1, y1] = points[i]
    const [x2, y2] = points[i + 1]
    const len1 = Math.hypot(x1 - x0, y1 - y0)
    const len2 = Math.hypot(x2 - x1, y2 - y1)
    if (!len1 || !len2) continue
    const r = Math.min(radius, len1 / 2, len2 / 2)
    const u1x = (x1 - x0) / len1
    const u1y = (y1 - y0) / len1
    const u2x = (x2 - x1) / len2
    const u2y = (y2 - y1) / len2
    const ax = x1 - u1x * r
    const ay = y1 - u1y * r
    const bx = x1 + u2x * r
    const by = y1 + u2y * r
    d += ` L${f(ax)} ${f(ay)} Q${x1} ${y1} ${f(bx)} ${f(by)}`
  }
  const last = points[points.length - 1]
  d += ` L${last[0]} ${last[1]}`
  return d
}

/* ============================================================
   Sandbox geometry (viewBox 0 0 1120 830)
   Panels: head  y 16–360 · torso y 372–812 (x 18–566)
           notes y 372–740 · title block y 752–812 (x 584–1102)
   ============================================================ */

const LEG_Y = [548, 602, 656, 710, 764]
const HEAD_X = [110, 214, 318, 422, 526]
const RIGHT_LEG = [
  ['s10', '10', '髋偏航'],
  ['s11', '11', '髋横滚'],
  ['s12', '12', '髋俯仰'],
  ['s13', '13', '膝'],
  ['s14', '14', '踝'],
]
const LEFT_LEG = [
  ['s20', '20', '髋偏航'],
  ['s21', '21', '髋横滚'],
  ['s22', '22', '髋俯仰'],
  ['s23', '23', '膝'],
  ['s24', '24', '踝'],
]
const HEAD_CHAIN = [
  ['s30', '30', '颈俯仰'],
  ['s31', '31', '头俯仰'],
  ['s34', '34', '嘴'],
  ['s32', '32', '头偏航'],
  ['s33', '33', '头横滚'],
]

const WIRES = [
  // 电源：香蕉板 → HUB J3（红 1=+BATT / 黑 2=GND）
  {
    id: 'w_ban_batt',
    type: 'power',
    tone: 'batt',
    d: roundedPath(
      [
        [100, 504],
        [100, 430],
        [246, 430],
      ],
      12,
    ),
  },
  {
    id: 'w_ban_gnd',
    type: 'power',
    tone: 'gnd',
    d: roundedPath(
      [
        [144, 504],
        [144, 456],
        [246, 456],
      ],
      12,
    ),
  },
  // 双腿：HUB 背面三口中的左右两口
  {
    id: 'w_hub_10',
    type: 'bus',
    d: roundedPath(
      [
        [278, 494],
        [278, 522],
        [230, 522],
        [230, 548],
      ],
      12,
    ),
  },
  {
    id: 'w_hub_20',
    type: 'bus',
    d: roundedPath(
      [
        [394, 494],
        [394, 522],
        [444, 522],
        [444, 548],
      ],
      12,
    ),
  },
  {
    id: 'w_hub_imu',
    type: 'bus',
    d: roundedPath(
      [
        [336, 494],
        [336, 552],
      ],
      8,
    ),
  },
  // 右腿 10→11→12→13→14（x=230）
  { id: 'w_10_11', type: 'bus', d: 'M230 580 L230 602' },
  { id: 'w_11_12', type: 'bus', d: 'M230 634 L230 656' },
  { id: 'w_12_13', type: 'bus', d: 'M230 688 L230 710' },
  { id: 'w_13_14', type: 'bus', d: 'M230 742 L230 764' },
  // 左腿 20→21→22→23→24（x=444）
  { id: 'w_20_21', type: 'bus', d: 'M444 580 L444 602' },
  { id: 'w_21_22', type: 'bus', d: 'M444 634 L444 656' },
  { id: 'w_22_23', type: 'bus', d: 'M444 688 L444 710' },
  { id: 'w_23_24', type: 'bus', d: 'M444 742 L444 764' },
  // 头部串：HUB 正面口 → 30 → 31 → 34 → 32 → 33 → HAT J14
  {
    id: 'w_hub_30',
    type: 'bus',
    d: roundedPath(
      [
        [336, 396],
        [336, 330],
        [84, 330],
        [84, 209],
        [110, 209],
      ],
      14,
    ),
  },
  { id: 'w_30_31', type: 'bus', d: 'M194 209 L214 209' },
  { id: 'w_31_34', type: 'bus', d: 'M298 209 L318 209' },
  { id: 'w_34_32', type: 'bus', d: 'M402 209 L422 209' },
  { id: 'w_32_33', type: 'bus', d: 'M506 209 L526 209' },
  { id: 'w_33_hat', type: 'bus', d: 'M610 209 L700 209' },
  // ToF → HAT J5：1 GND / 2 3V3 / 3 SDA / 4 SCL（线色仅示意）
  { id: 'w_tof_gnd', type: 'signal', color: '#f1ead9', d: 'M938 157 L996 157' },
  { id: 'w_tof_3v3', type: 'signal', color: '#ff5a45', d: 'M938 165 L996 165' },
  { id: 'w_tof_sda', type: 'signal', color: '#ffd43b', d: 'M938 173 L996 173' },
  { id: 'w_tof_scl', type: 'signal', color: '#6fe3d0', d: 'M938 181 L996 181' },
  // 扬声器 → HAT J1（两根线，无极性）
  {
    id: 'w_spk',
    type: 'signal',
    strands: [
      {
        color: '#ffd43b',
        d: roundedPath(
          [
            [588, 87],
            [724, 87],
            [724, 128],
          ],
          8,
        ),
      },
      {
        color: '#f7f2e7',
        d: roundedPath(
          [
            [588, 91],
            [730, 91],
            [730, 128],
          ],
          8,
        ),
      },
    ],
  },
]

const HAT_ROWS = [
  { port: 'J2 J9', y: 188, label: 'J2 · J9  麦克风' },
  { port: 'J3 J11', y: 208, label: 'J3 · J11  RS-485 不用' },
  { port: 'J7 J8', y: 228, label: 'J7 · J8  预留 3.3V' },
  { port: 'J6', y: 248, label: 'J6  预留 3.3V' },
  { port: 'U12', y: 268, label: 'U12  板载 IMU 不用' },
]

const NODE_KIND = {
  bat: '电源',
  banana: '电源',
  hub: '分线',
  imu: '总线',
  legs: '舵机',
  head: '舵机',
  hat: '主控',
  radxa: '主控',
  tof: '外设',
  cam: '外设',
  spk: '外设',
}

/* ============================================================
   Small SVG pieces
   ============================================================ */

function ServoNode({ id, num, name, x, y, orient, mode }) {
  const w = 84
  const h = 32
  const cls = mode === 'active' ? 'is-active' : mode === 'dim' ? 'is-dim' : ''
  return (
    <g className={`w-servo ${cls}`} data-node={id}>
      {orient === 'v' ? (
        <>
          <rect className="w-nub" x={x + w / 2 - 6} y={y - 4} width="12" height="7" rx="2" />
          <rect className="w-nub" x={x + w / 2 - 6} y={y + h - 3} width="12" height="7" rx="2" />
        </>
      ) : (
        <>
          <rect className="w-nub" x={x - 4} y={y + h / 2 - 4} width="7" height="8" rx="2" />
          <rect className="w-nub" x={x + w - 3} y={y + h / 2 - 4} width="7" height="8" rx="2" />
        </>
      )}
      <rect className="w-servo__body" x={x} y={y} width={w} height={h} rx="7" />
      <rect className="w-servo__num" x={x + 6} y={y + 5} width="26" height="22" rx="5" />
      <text className="w-servo__n" x={x + 19} y={y + 20.5} textAnchor="middle">
        {num}
      </text>
      <text className="w-servo__name" x={x + 38} y={y + 20.5}>
        {name}
      </text>
    </g>
  )
}

function PinChips({ x, y, items }) {
  let cursor = x
  return (
    <g>
      {items.map((item) => {
        const w = 30 + item.label.length * 6.5
        const node = (
          <g key={item.n} className="w-pinchip" transform={`translate(${cursor} ${y})`}>
            <rect x="0" y="0" width={w} height="22" rx="5" />
            <text className="w-pinchip__n" x="12" y="15.5" textAnchor="middle">
              {item.n}
            </text>
            <text className="w-pinchip__label" x="22" y="15.5">
              {item.label}
            </text>
          </g>
        )
        cursor += w + 6
        return node
      })}
    </g>
  )
}

function LegendSwatch({ type }) {
  if (type === 'power') {
    return (
      <svg className="wiring-swatch" viewBox="0 0 40 14" width="40" height="14" aria-hidden="true">
        <line x1="2" y1="4.2" x2="38" y2="4.2" stroke="#ff5a45" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="2" y1="10" x2="38" y2="10" stroke="#f7f2e7" strokeOpacity="0.5" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="2" y1="10" x2="38" y2="10" stroke="#0a0e13" strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'bus') {
    return (
      <svg className="wiring-swatch" viewBox="0 0 40 14" width="40" height="14" aria-hidden="true">
        <line x1="2" y1="7" x2="38" y2="7" stroke="#ffae42" strokeWidth="3.2" strokeDasharray="8 5" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'signal') {
    return (
      <svg className="wiring-swatch" viewBox="0 0 40 14" width="40" height="14" aria-hidden="true">
        <line x1="2" y1="5" x2="38" y2="5" stroke="#6fe3d0" strokeWidth="2" strokeLinecap="round" />
        <line x1="2" y1="9.5" x2="38" y2="9.5" stroke="#ffd43b" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg className="wiring-swatch" viewBox="0 0 40 14" width="40" height="14" aria-hidden="true">
      <rect x="2" y="3" width="36" height="8" rx="1.5" fill="#efe7d2" stroke="#0a1722" strokeWidth="1" />
      <path d="M7 11L12 3M13 11L18 3M19 11L24 3M25 11L30 3M31 11L36 3" stroke="#16324a" strokeWidth="1.2" />
    </svg>
  )
}

/* ============================================================
   The blueprint sandbox
   ============================================================ */

function WiringSandbox({ active }) {
  const step = active === 0 ? null : WIRING_STEPS[active - 1]

  const nodeMode = (id) => {
    if (!step) return 'idle'
    return step.nodes.includes(id) ? 'active' : 'dim'
  }
  const wireMode = (id) => {
    if (!step) return 'idle'
    return step.wires.includes(id) ? 'active' : 'dim'
  }
  const portMode = (id) => {
    if (!step) return 'idle'
    const tokens = id.split(' ')
    if (tokens.some((t) => step.ports.includes(t))) return 'active'
    const board = id === 'CSI' ? 'radxa' : 'hat'
    return step.nodes.includes(board) ? 'soft' : 'idle'
  }
  const nc = (id) => ({ active: 'is-active', dim: 'is-dim' }[nodeMode(id)] || '')
  const wc = (id) => ({ active: 'is-active', dim: 'is-dim' }[wireMode(id)] || '')
  const pc = (id) => ({ active: 'is-active', soft: 'is-soft' }[portMode(id)] || '')

  return (
    <svg
      className="wiring-svg"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-labelledby="wiring-svg-title wiring-svg-desc"
      preserveAspectRatio="xMidYMid meet"
    >
      <title id="wiring-svg-title">MicroDuck 飞特 HD-1910 版 10 步接线示意图</title>
      <desc id="wiring-svg-desc">
        从 NP-F550 电池、香蕉板、HUB 分线板，到右腿 10–14、左腿 20–24、IMU 小板 200、头部串 30→31→34→32→33，再到 HAT J14、Radxa
        主控、ToF J5、摄像头 CSI 和扬声器 J1。图是示意、不按比例；完整文字版见页面下方接线表。
      </desc>
      <defs>
        <linearGradient id="w-sheet-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#173d59" />
          <stop offset="0.55" stopColor="#123249" />
          <stop offset="1" stopColor="#0c2538" />
        </linearGradient>
        <radialGradient id="w-sheet-glow" cx="0.36" cy="0.56" r="0.62">
          <stop offset="0" stopColor="#2a6a8c" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#1a4a68" stopOpacity="0.12" />
          <stop offset="1" stopColor="#0c2538" stopOpacity="0" />
        </radialGradient>
        <pattern id="w-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f7f2e7" strokeOpacity="0.055" strokeWidth="1" />
        </pattern>
        <pattern id="w-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#f7f2e7" strokeOpacity="0.085" strokeWidth="1" />
        </pattern>
        <pattern id="w-ribbon" width="6" height="12" patternUnits="userSpaceOnUse">
          <rect width="6" height="12" fill="#efe7d2" />
          <path d="M0 12L6 0" stroke="#16324a" strokeWidth="1.15" />
        </pattern>
      </defs>

      {/* Sheet background */}
      <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="url(#w-sheet-bg)" />
      <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="url(#w-sheet-glow)" />
      <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="url(#w-grid-major)" />
      <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="url(#w-grid)" />
      <rect x="8" y="8" width="1104" height="814" rx="14" fill="none" stroke="#f7f2e7" strokeOpacity="0.18" />

      {/* ---------- Zones ---------- */}
      <g className="w-zones">
        <rect className="w-zone" x="18" y="16" width="1084" height="344" rx="16" />
        <rect className="w-zone" x="18" y="372" width="548" height="440" rx="16" />
        <g>
          <rect className="w-tagpill" x="34" y="30" width="84" height="22" rx="5" />
          <text className="w-tagpill__text" x="44" y="45">头部 HEAD</text>
          <text className="w-zonetag__sub" x="128" y="45">30 → 31 → 34 → 32 → 33 → HAT</text>
        </g>
        <g>
          <rect className="w-tagpill" x="34" y="382" width="84" height="22" rx="5" />
          <text className="w-tagpill__text" x="44" y="397">躯干 TORSO</text>
          <text className="w-zonetag__sub" x="128" y="397">电池 · HUB · 双腿 · IMU 200</text>
        </g>
      </g>

      {/* ---------- Wires ---------- */}
      <g className="w-wires">
        {WIRES.map((w) => {
          const cls = wc(w.id)
          if (w.type === 'power') {
            return (
              <g key={w.id} className={`w-wire w-wire--power w-wire--${w.tone} ${cls}`} data-wire={w.id}>
                <path className="w-wire__casing" d={w.d} />
                <path className="w-wire__line" d={w.d} />
              </g>
            )
          }
          if (w.type === 'bus') {
            return (
              <g key={w.id} className={`w-wire w-wire--bus ${cls}`} data-wire={w.id}>
                <path className="w-wire__line" d={w.d} />
              </g>
            )
          }
          return (
            <g key={w.id} className={`w-wire w-wire--signal ${cls}`} data-wire={w.id}>
              {(w.strands || [{ d: w.d, color: w.color }]).map((s, i) => (
                <path key={i} className="w-wire__line" d={s.d} style={{ stroke: s.color }} />
              ))}
            </g>
          )
        })}
        {/* CSI ribbon: camera → Radxa CSI */}
        <g className={`w-wire w-ribbon ${wc('w_cam')}`} data-wire="w_cam">
          <rect x="966" y="278" width="38" height="12" rx="1.5" fill="url(#w-ribbon)" stroke="#0a1722" strokeWidth="1.2" />
          <rect className="w-ribbon__edge" x="966" y="278" width="38" height="12" rx="1.5" fill="none" />
        </g>
      </g>

      {/* ---------- Battery + battery bay ---------- */}
      <g className={`w-node w-bat ${nc('bat')}`} data-node="bat">
        <rect className="w-halo" x="42" y="538" width="134" height="212" rx="13" />
        <rect className="w-bay" x="34" y="480" width="148" height="320" rx="14" />
        <text className="w-bay__label" x="108" y="786" textAnchor="middle">
          电池仓（躯干后部）
        </text>
        <rect className="w-battery" x="48" y="544" width="122" height="200" rx="10" />
        <rect className="w-battery__slot" x="98" y="544" width="12" height="12" rx="2" />
        <rect className="w-battery__slot" x="130" y="544" width="12" height="12" rx="2" />
        <text className="w-battery__name" x="109" y="636" textAnchor="middle">
          NP-F550
        </text>
        <text className="w-battery__sub" x="109" y="658" textAnchor="middle">
          电池
        </text>
        <text className="w-battery__sub" x="109" y="678" textAnchor="middle">
          触点朝上
        </text>
      </g>

      {/* ---------- Banana board ---------- */}
      <g className={`w-node w-banana ${nc('banana')}`} data-node="banana">
        <rect className="w-halo" x="84" y="487" width="84" height="36" rx="7" />
        <text className="w-node-label" x="40" y="502">
          香蕉板
        </text>
        <text className="w-node-sub" x="40" y="518">
          铜柱朝下
        </text>
        <rect className="w-board w-banana__board" x="88" y="492" width="76" height="26" rx="4" />
        <circle className="w-pad" cx="100" cy="504" r="4.2" />
        <circle className="w-pad" cx="144" cy="504" r="4.2" />
        <rect className="w-post" x="101" y="518" width="6" height="27" rx="2" />
        <rect className="w-post" x="133" y="518" width="6" height="27" rx="2" />
      </g>

      {/* ---------- HUB ---------- */}
      <g className={`w-node w-hub ${nc('hub')}`} data-node="hub">
        <rect className="w-halo" x="238" y="390" width="196" height="114" rx="13" />
        <rect className="w-board w-hub__board" x="246" y="406" width="180" height="88" rx="9" />
        <circle className="w-hole" cx="258" cy="414" r="2.4" />
        <circle className="w-hole" cx="414" cy="414" r="2.4" />
        <circle className="w-hole" cx="414" cy="486" r="2.4" />
        <circle className="w-pad" cx="246" cy="430" r="5" />
        <circle className="w-pad" cx="246" cy="456" r="5" />
        <text className="w-port-label" x="256" y="419">
          J3 电源焊盘
        </text>
        <text className="w-pin-label" x="257" y="434">
          1 +BATT
        </text>
        <text className="w-pin-label" x="257" y="460">
          2 GND
        </text>
        <text className="w-board-title" x="352" y="437" textAnchor="middle">
          HUB 集线板
        </text>
        <text className="w-board-sub" x="352" y="452" textAnchor="middle">
          背面三口等价
        </text>
        {/* front port → head chain */}
        <g className="w-port">
          <rect className="w-conn" x="326" y="396" width="20" height="12" rx="2.5" />
          <circle className="w-connp" cx="331" cy="402" r="1.5" />
          <circle className="w-connp" cx="336" cy="402" r="1.5" />
          <circle className="w-connp" cx="341" cy="402" r="1.5" />
          <text className="w-port-label" x="352" y="402">
            正面口
          </text>
        </g>
        {/* back ports → right leg / IMU / left leg */}
        <g className="w-port">
          {[
            { x: 278, l: '→ 右腿' },
            { x: 336, l: '→ IMU' },
            { x: 394, l: '→ 左腿' },
          ].map((p) => (
            <g key={p.x}>
              <rect className="w-conn" x={p.x - 10} y="482" width="20" height="12" rx="2.5" />
              <circle className="w-connp" cx={p.x - 5} cy="488" r="1.5" />
              <circle className="w-connp" cx={p.x} cy="488" r="1.5" />
              <circle className="w-connp" cx={p.x + 5} cy="488" r="1.5" />
              <text className="w-port-label" x={p.x} y="478" textAnchor="middle">
                {p.l}
              </text>
            </g>
          ))}
        </g>
      </g>

      {/* ---------- IMU breakout (bus ID 200) ---------- */}
      <g className={`w-node w-imu ${nc('imu')}`} data-node="imu">
        <rect className="w-halo" x="298" y="546" width="76" height="82" rx="12" />
        <rect className="w-conn w-conn--white" x="329" y="551" width="14" height="10" rx="2" />
        <rect className="w-board w-imu__board" x="306" y="560" width="60" height="62" rx="6" />
        <rect className="w-chip" x="319" y="576" width="34" height="20" rx="3" />
        <text className="w-imu__id" x="336" y="590" textAnchor="middle">
          ID 200
        </text>
        <text className="w-node-label" x="336" y="644" textAnchor="middle">
          IMU 小板 · ID 200
        </text>
        <text className="w-node-sub" x="336" y="660" textAnchor="middle">
          固定在电池仓背板
        </text>
        <text className="w-node-sub" x="336" y="677" textAnchor="middle">
          元件面朝前
        </text>
        <text className="w-node-sub" x="336" y="694" textAnchor="middle">
          白色端子朝上
        </text>
      </g>

      {/* ---------- Torso servo chains ---------- */}
      <text className={`w-leg-tag ${nc('s10')}`} x="244" y="541">
        右腿 · 10–14
      </text>
      <text className={`w-leg-tag ${nc('s20')}`} x="352" y="541">
        左腿 · 20–24
      </text>
      {RIGHT_LEG.map(([id, num, name], i) => (
        <ServoNode key={id} id={id} num={num} name={name} x={188} y={LEG_Y[i]} orient="v" mode={nodeMode(id)} />
      ))}
      {LEFT_LEG.map(([id, num, name], i) => (
        <ServoNode key={id} id={id} num={num} name={name} x={402} y={LEG_Y[i]} orient="v" mode={nodeMode(id)} />
      ))}

      {/* ---------- Head chain ---------- */}
      {HEAD_CHAIN.map(([id, num, name], i) => (
        <ServoNode key={id} id={id} num={num} name={name} x={HEAD_X[i]} y={190} orient="h" mode={nodeMode(id)} />
      ))}

      {/* ---------- Radxa ZERO 3W (under the HAT) ---------- */}
      <g className={`w-node w-radxa ${nc('radxa')}`} data-node="radxa">
        <rect className="w-board w-radxa__board" x="734" y="172" width="232" height="160" rx="10" />
        <circle className="w-hole" cx="748" cy="316" r="2.4" />
        <circle className="w-hole" cx="952" cy="316" r="2.4" />
        <rect className="w-chip" x="938" y="204" width="20" height="18" rx="3" />
        <path className="w-trace" d="M 948 222 V 246 M 948 232 H 960" />
        <text className="w-board-title" x="812" y="322" textAnchor="middle">
          Radxa ZERO 3W
        </text>
        <text className="w-board-sub" x="916" y="322" textAnchor="middle">
          40 针排母对插
        </text>
        <g className={`w-port ${pc('CSI')}`} data-port="CSI">
          <rect className="w-conn w-conn--white" x="960" y="278" width="11" height="12" rx="2" />
          <text className="w-port-label" x="958" y="274" textAnchor="end">
            CSI
          </text>
        </g>
      </g>

      {/* ---------- RPI Robot HAT (stacked on Radxa) ---------- */}
      <g className={`w-node w-hat ${nc('hat')}`} data-node="hat">
        <rect className="w-halo" x="696" y="124" width="242" height="182" rx="14" />
        <rect className="w-shadow" x="716" y="146" width="220" height="160" rx="10" />
        <rect className="w-board w-hat__board" x="710" y="140" width="220" height="160" rx="9" />
        <circle className="w-hole" cx="720" cy="150" r="2.2" />
        <circle className="w-hole" cx="720" cy="290" r="2.2" />
        <path className="w-trace" d="M 716 246 V 268 H 748" />
        <text className="w-board-title" x="830" y="160" textAnchor="middle">
          RPI Robot HAT
        </text>

        {/* J1: speaker screw terminal */}
        <g className={`w-port ${pc('J1')}`} data-port="J1">
          <rect className="w-term" x="714" y="128" width="28" height="12" rx="2.5" />
          <circle className="w-screw" cx="721" cy="134" r="2.2" />
          <circle className="w-screw" cx="735" cy="134" r="2.2" />
          <text className="w-port-label" x="728" y="158" textAnchor="middle">
            J1
          </text>
        </g>

        {/* J14 + J13: bus entry (parallel) */}
        <g className={`w-port ${pc('J14 J13')}`} data-port="J14 J13">
          <rect className="w-conn w-conn--white" x="700" y="202" width="12" height="14" rx="2" />
          <circle className="w-connp" cx="706" cy="205.5" r="1.4" />
          <circle className="w-connp" cx="706" cy="209" r="1.4" />
          <circle className="w-connp" cx="706" cy="212.5" r="1.4" />
          <text className="w-port-label" x="718" y="207">
            J14
          </text>
          <rect className="w-conn w-conn--white" x="700" y="226" width="12" height="14" rx="2" />
          <circle className="w-connp" cx="706" cy="229.5" r="1.4" />
          <circle className="w-connp" cx="706" cy="233" r="1.4" />
          <circle className="w-connp" cx="706" cy="236.5" r="1.4" />
          <text className="w-port-label w-port-label--sm" x="718" y="236">
            J13 并联
          </text>
        </g>

        {/* J5: ToF I2C */}
        <g className={`w-port ${pc('J5')}`} data-port="J5">
          <rect className="w-conn w-conn--white" x="926" y="151" width="12" height="36" rx="2" />
          {[157, 165, 173, 181].map((y) => (
            <circle key={y} className="w-connp" cx="934" cy={y} r="1.7" />
          ))}
          <text className="w-port-label" x="920" y="172" textAnchor="end">
            J5
          </text>
        </g>

        {/* J4: 40-pin mate */}
        <g className={`w-port ${pc('J4')}`} data-port="J4">
          <rect className="w-conn" x="748" y="284" width="62" height="9" rx="2" />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} className="w-j4pin" x1={754 + i * 5.6} y1="285.6" x2={754 + i * 5.6} y2="291.4" />
          ))}
          <text className="w-port-label w-port-label--sm" x="814" y="295">
            J4 · 40P 排母
          </text>
        </g>

        {/* remaining ports (step 10) */}
        {HAT_ROWS.map((row) => (
          <g key={row.port} className={`w-port ${pc(row.port)}`} data-port={row.port}>
            <rect className="w-conn" x="778" y={row.y - 8} width="10" height="9" rx="2" />
            <text className="w-hat-row" x="796" y={row.y}>
              {row.label}
            </text>
          </g>
        ))}
      </g>

      {/* ---------- ToF ---------- */}
      <g className={`w-node w-tof ${nc('tof')}`} data-node="tof">
        <rect className="w-halo" x="994" y="130" width="104" height="68" rx="11" />
        <text className="w-node-title" x="1046" y="98" textAnchor="middle">
          ToF 模块
        </text>
        <text className="w-node-sub" x="1046" y="114" textAnchor="middle">
          VL53L5CX · 8×8 测距
        </text>
        <rect className="w-board w-tof__board" x="1002" y="136" width="88" height="56" rx="5" />
        <rect className="w-tof__window" x="1022" y="146" width="44" height="36" rx="4" />
        <circle className="w-tof__lens" cx="1036" cy="164" r="6" />
        <circle className="w-tof__lens" cx="1052" cy="164" r="6" />
        {[157, 165, 173, 181].map((y) => (
          <rect key={y} className="w-pin" x="996" y={y - 2} width="7" height="4" rx="1" />
        ))}
        <text className="w-node-sub w-node-sub--warn" x="1046" y="210" textAnchor="middle">
          只供 3.3 V
          <tspan className="w-node-sub"> · 逐根对丝印</tspan>
        </text>
      </g>

      {/* ---------- Camera ---------- */}
      <g className={`w-node w-cam ${nc('cam')}`} data-node="cam">
        <rect className="w-halo" x="998" y="250" width="96" height="68" rx="12" />
        <text className="w-node-title" x="1046" y="244" textAnchor="middle">
          摄像头 IMX219
        </text>
        <rect className="w-board w-cam__body" x="1004" y="256" width="84" height="56" rx="7" />
        <circle className="w-cam__ring" cx="1046" cy="284" r="16" />
        <circle className="w-cam__lens" cx="1046" cy="284" r="10" />
        <circle className="w-cam__gleam" cx="1042" cy="280" r="3" />
        <text className="w-node-sub" x="1046" y="328" textAnchor="middle">
          CSI 排线 · 直连主控
        </text>
        <text className="w-node-sub" x="1046" y="344" textAnchor="middle">
          4–15 cm 短线足够
        </text>
      </g>

      {/* ---------- Speaker ---------- */}
      <g className={`w-node w-spk ${nc('spk')}`} data-node="spk">
        <circle className="w-halo" cx="568" cy="88" r="27" />
        <text className="w-node-title" x="568" y="48" textAnchor="middle">
          扬声器
        </text>
        <circle className="w-board w-spk__body" cx="568" cy="88" r="20" />
        <circle className="w-spk__cone" cx="568" cy="88" r="12.5" />
        <circle className="w-spk__cap" cx="568" cy="88" r="5" />
        <text className="w-node-sub" x="568" y="138" textAnchor="middle">
          8Ω 2W · 装在 33 号上方
        </text>
      </g>

      {/* ---------- HUB front port → 30 label (on the long wire) ---------- */}
      <text className={`w-wire-label ${wc('w_hub_30')}`} x="210" y="320" textAnchor="middle">
        HUB 正面口 → 30 颈俯仰
      </text>
      <text className={`w-wire-label ${wc('w_33_hat')}`} x="656" y="198" textAnchor="middle">
        33 → J14
      </text>

      {/* ---------- Notes block ---------- */}
      <g className="w-notes">
        <rect className="w-block" x="584" y="372" width="518" height="368" rx="12" />
        <rect className="w-tagpill" x="600" y="382" width="86" height="22" rx="5" />
        <text className="w-tagpill__text" x="611" y="397">
          附注 NOTES
        </text>
        <text className="w-notes__meta" x="1086" y="397" textAnchor="end">
          关键脚序 · 顺序 · 供电
        </text>
        <line className="w-rule" x1="600" y1="410" x2="1086" y2="410" />

        {/* J3 */}
        <text className="w-note-label" x="600" y="436">
          J3 电源焊盘
        </text>
        <PinChips
          x={748}
          y={422}
          items={[
            { n: '1', label: '+BATT' },
            { n: '2', label: 'GND' },
          ]}
        />
        <text className="w-note-aside" x="1086" y="436" textAnchor="end">
          红 → 1 · 黑 → 2
        </text>

        {/* J14 / J13 */}
        <text className="w-note-label" x="600" y="470">
          J14 / J13 总线
        </text>
        <PinChips
          x={748}
          y={456}
          items={[
            { n: '1', label: 'GND' },
            { n: '2', label: '+BATT' },
            { n: '3', label: 'DATA' },
          ]}
        />
        <text className="w-note-aside" x="1086" y="470" textAnchor="end">
          J13 并联 · 最右 3P
        </text>

        {/* J5 */}
        <text className="w-note-label" x="600" y="504">
          J5 ToF（4 针）
        </text>
        <PinChips
          x={748}
          y={490}
          items={[
            { n: '1', label: 'GND' },
            { n: '2', label: '3V3' },
            { n: '3', label: 'SDA' },
            { n: '4', label: 'SCL' },
          ]}
        />
        <text className="w-note-aside" x="1086" y="504" textAnchor="end">
          只供 3.3 V
        </text>
        <text className="w-note-text" x="748" y="528">
          模块丝印常是 <tspan className="w-hl-text">VCC 在前、GND 在后</tspan>，和 J5 顺序不同
        </text>
        <text className="w-note-text" x="748" y="544">
          → 逐根对丝印；LPn / INT 不接；别买成 VL53L0X / VL53L7CX
        </text>

        <line className="w-rule" x1="600" y1="560" x2="1086" y2="560" />

        {/* head sequence */}
        <text className="w-note-label" x="600" y="582">
          头部串顺序
        </text>
        <text className="w-note-seq" x="748" y="582" xmlSpace="preserve">
          30 → 31 → <tspan className="w-seq-hot">34</tspan> → 32 → 33
        </text>
        <text className="w-note-aside" x="1086" y="582" textAnchor="end">
          34（嘴）在 32 前面
        </text>

        {/* camera */}
        <text className="w-note-label" x="600" y="606">
          摄像头 → CSI
        </text>
        <text className="w-note-text" x="748" y="606">
          排线直连主控 CSI，不经过 HAT。
        </text>
        <text className="w-note-text" x="748" y="622">
          金手指朝向要对，插好后压好锁扣；4–15 cm 短线足够。
        </text>

        {/* HAT power */}
        <text className="w-note-label" x="600" y="646">
          HAT 供电
        </text>
        <text className="w-note-text" x="748" y="646">
          没有单独电池口：电从头部串送到 J14，再降到 5 V 给主控。
        </text>

        {/* physical placement */}
        <text className="w-note-label" x="600" y="670">
          位置
        </text>
        <text className="w-note-text" x="748" y="670">
          HUB 平放在 10、20 号上方；IMU 小板固定在电池仓背板；
        </text>
        <text className="w-note-text" x="748" y="686">
          HAT 叠在 Radxa 上（背面 40 针排母对插），一起装在头里。
        </text>

        <rect className="w-warnstrip" x="600" y="696" width="486" height="28" rx="6" />
        <text className="w-warnstrip__text" x="612" y="714">
          断电接线 · 核对极性 · 不要带电插拔 · 焊点绝缘
        </text>
        <text className="w-warnstrip__en" x="1076" y="714" textAnchor="end">
          NOT TO SCALE
        </text>
      </g>

      {/* ---------- Title block ---------- */}
      <g className="w-titleblock">
        <rect className="w-block w-block--title" x="584" y="752" width="518" height="60" rx="10" />
        <text className="w-titleblock__name" x="600" y="771">
          MICRODUCK 手搓手册 · 接线沙盘
        </text>
        <text className="w-titleblock__sub" x="600" y="787">
          飞特 HD-1910 版 · Radxa ZERO 3W + RPI Robot HAT
        </text>
        <text className="w-titleblock__note" x="600" y="803">
              核对 2026-12-15 · 非官方整理 · 以主仓库 3D 接线图与实物丝印为准
        </text>
        <line className="w-rule" x1="902" y1="758" x2="902" y2="806" />
        <text className="w-titleblock__sheet" x="1002" y="771" textAnchor="middle">
          SHEET 04 / 10 STEPS
        </text>
        <text className="w-titleblock__stamp" x="1002" y="788" textAnchor="middle">
          示意 · 不按比例
        </text>
        <text className="w-titleblock__en" x="1002" y="803" textAnchor="middle">
          SCHEMATIC — NOT TO SCALE
        </text>
      </g>
    </svg>
  )
}

/* ============================================================
   Page
   ============================================================ */

export default function WiringPage({ query }) {
  const queryStep = Number(query?.get?.('step'))
  const initialActive = Number.isInteger(queryStep) && queryStep >= 1 && queryStep <= TOTAL ? queryStep : 0
  const [active, setActive] = useState(initialActive)
  const [checked, setChecked] = useState(() => {
    try {
      const raw = window.localStorage.getItem(CHECK_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      if (!Array.isArray(parsed)) return []
      return parsed.filter((id) => WIRING_CHECKLIST.some((item) => item.id === id))
    } catch {
      return []
    }
  })

  const railRef = useRef(null)
  const listRef = useRef(null)
  const canvasScrollRef = useRef(null)

  const info = active === 0 ? WIRING_OVERVIEW : WIRING_STEPS[active - 1]

  const go = useCallback((next) => {
    setActive(Math.max(0, Math.min(TOTAL, next)))
  }, [])

  // Deep link support: /#/wiring?step=7
  useEffect(() => {
    if (Number.isInteger(queryStep) && queryStep >= 1 && queryStep <= TOTAL) setActive(queryStep)
  }, [queryStep])

  // Keep the active step visible in the rail / mobile strip, and pan the blueprint on small screens.
  useEffect(() => {
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = reduce ? 'auto' : 'smooth'
    const list = listRef.current
    const rail = railRef.current
    const btn = list?.querySelector(`[data-step="${active}"]`)
    if (btn) {
      if (list.scrollWidth > list.clientWidth + 2) {
        const target = btn.offsetLeft - list.clientWidth / 2 + btn.offsetWidth / 2
        list.scrollTo({ left: Math.max(0, target), behavior })
      } else if (rail && rail.scrollHeight > rail.clientHeight + 2) {
        const rr = rail.getBoundingClientRect()
        const br = btn.getBoundingClientRect()
        if (br.top < rr.top + 12) rail.scrollTop -= rr.top + 12 - br.top
        else if (br.bottom > rr.bottom - 12) rail.scrollTop += br.bottom - rr.bottom + 12
      }
    }
    const scroll = canvasScrollRef.current
    if (scroll && scroll.scrollWidth > scroll.clientWidth + 2) {
      const svg = scroll.querySelector('svg')
      const svgW = svg?.getBoundingClientRect().width || scroll.scrollWidth
      const focusX = active === 0 ? 250 : WIRING_STEPS[active - 1]?.focus || 560
      const target = (focusX / SVG_W) * svgW - scroll.clientWidth / 2
      const max = scroll.scrollWidth - scroll.clientWidth
      scroll.scrollTo({ left: Math.max(0, Math.min(max, target)), behavior })
    }
  }, [active])

  // Persist checklist.
  useEffect(() => {
    try {
      window.localStorage.setItem(CHECK_KEY, JSON.stringify(checked))
    } catch {
      /* private mode — checklist simply stays in memory */
    }
  }, [checked])

  const toggleCheck = (id) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }
  const resetChecklist = () => setChecked([])
  const checkedCount = checked.length
  const allChecked = checkedCount === WIRING_CHECKLIST.length
  const pct = Math.round((checkedCount / WIRING_CHECKLIST.length) * 100)

  // Arrow keys in the step list: ↑ ↓ ← → Home End move both focus and selection.
  const onListKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    let next = null
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = Math.min(TOTAL, active + 1)
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = Math.max(0, active - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TOTAL
    if (next === null) return
    event.preventDefault()
    event.stopPropagation()
    go(next)
    window.requestAnimationFrame(() => {
      listRef.current?.querySelector(`[data-step="${next}"]`)?.focus()
    })
  }

  // ← → anywhere in the bench (except the scrollable canvas / links / inputs) flips steps.
  const onBenchKeyDown = (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.closest('.wiring-steps, .wiring-canvas-scroll, a, input, select, textarea, summary')) return
    if (target.closest('button') && !target.closest('.wiring-nav__btn')) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(active - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(active + 1)
    }
  }

  const listItems = []
  listItems.push(
    <li key="overview">
      <button
        type="button"
        data-step="0"
        className={`wiring-step wiring-step--all ${active === 0 ? 'is-active' : ''}`}
        aria-current={active === 0 ? 'step' : undefined}
        onClick={() => go(0)}
      >
        <span className="wiring-step__num" aria-hidden="true">
          ALL
        </span>
        <span className="wiring-step__body">
          <span className="wiring-step__title">全图 · 总览</span>
          <span className="wiring-step__sub">先看整张接线脉络</span>
        </span>
        <span className="wiring-step__mark" aria-hidden="true">
          ◎
        </span>
      </button>
    </li>,
  )
  WIRING_STEPS.forEach((step) => {
    const group = WIRING_GROUPS.find((item) => item.from === step.n)
    if (group) {
      listItems.push(
        <li key={`group-${group.id}`} className="wiring-steps__group" aria-hidden="true">
          <span>{group.label}</span>
          <em>{group.en}</em>
        </li>,
      )
    }
    listItems.push(
      <li key={step.n}>
        <button
          type="button"
          data-step={step.n}
          className={`wiring-step ${active === step.n ? 'is-active' : ''}`}
          aria-current={active === step.n ? 'step' : undefined}
          onClick={() => go(step.n)}
        >
          <span className="wiring-step__num" aria-hidden="true">
            {pad2(step.n)}
          </span>
          <span className="wiring-step__body">
            <span className="wiring-step__title">{step.short}</span>
            <span className="wiring-step__sub">{step.railSub}</span>
          </span>
          <span className="wiring-step__mark" aria-hidden="true">
            →
          </span>
        </button>
      </li>,
    )
  })

  return (
    <div className="wiring-page">
      {/* ================= Page head ================= */}
      <header className="page-head wiring-head">
        <div className="container">
          <nav className="crumbs" aria-label="面包屑">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <span>接线图</span>
          </nav>
          <div className="wiring-head__grid">
            <div className="wiring-head__intro">
              <p className="eyebrow">
                <span className="eyebrow__num">04</span> WIRING BENCH
              </p>
              <h1 className="page-title">
                接线沙盘
                <span className="wiring-head__tag">飞特 HD-1910 版</span>
              </h1>
              <p className="page-lead">
                电从电池进来，经香蕉板、HUB 分给两条腿和头部串，最后顺着 33 号线送上 HAT。点一步，图上对应的零件和线会亮起来，其余变淡——照着接，不用靠背。
              </p>
              <div className="wiring-head__chips">
                <span className="pill pill--ink">10 步</span>
                <span className="pill">15 舵机 + IMU 200</span>
                <span className="pill pill--teal">HD-1910 · ZERO 3W · Robot HAT</span>
                <span className="pill pill--soft">核对 2026-12-15</span>
              </div>
            </div>
            <aside className="wiring-brief" aria-label="开工前提示">
              <div className="wiring-brief__head">
                <span className="wiring-brief__stamp">开工前 30 秒</span>
                <span className="wiring-brief__en">BEFORE YOU PLUG IN</span>
              </div>
              <ul className="wiring-brief__list">
                <li>
                  <span className="wiring-brief__n" aria-hidden="true">
                    01
                  </span>
                  <span>
                    <strong>断电接线</strong>，不要带电插拔舵机总线。
                  </span>
                </li>
                <li>
                  <span className="wiring-brief__n" aria-hidden="true">
                    02
                  </span>
                  <span>
                    <strong>核对极性</strong>：+BATT 和 GND 别接反；焊完先查短路。
                  </span>
                </li>
                <li>
                  <span className="wiring-brief__n" aria-hidden="true">
                    03
                  </span>
                  <span>
              <strong>本页是示意</strong>，不替代复刻主仓库 3D 接线图（社区整理，非 Pollen 官方）；位置与丝印以实物为准。
                  </span>
                </li>
              </ul>
              <div className="wiring-brief__links">
                <a
                  className="text-link text-link--arrow"
                  href={WIRING_META.official3d}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                主仓库 3D 接线图 <span aria-hidden="true">↗</span>
                </a>
                <a className="text-link" href={WIRING_META.repo} target="_blank" rel="noreferrer noopener">
                  复刻主仓库 <span aria-hidden="true">↗</span>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </header>

      {/* ================= Bench ================= */}
      <section className="section section--tight wiring-bench-section" aria-labelledby="wiring-bench-title">
        <div className="wiring-wrap">
          <div className="wiring-sectionhead">
            <div>
              <p className="eyebrow eyebrow--plain">
                <span className="eyebrow__num">01</span> THE BENCH
              </p>
              <h2 className="wiring-sectionhead__title" id="wiring-bench-title">
                从电池到头部，10 步一步一步点亮
              </h2>
            </div>
            <p className="wiring-sectionhead__hint">
              点步骤看高亮 · 键盘 <kbd>←</kbd> <kbd>→</kbd> 翻步 · 想先看全貌就点「全图」
            </p>
          </div>

          <div className="wiring-bench" onKeyDown={onBenchKeyDown}>
            {/* ----- Step rail ----- */}
            <aside className="wiring-rail" ref={railRef} aria-label="接线步骤">
              <div className="wiring-rail__head">
                <div>
                  <p className="wiring-rail__kicker">
                    接线顺序 <span>10 STEPS</span>
                  </p>
                  <p className="wiring-rail__now">
                    {active === 0 ? (
                      '全图总览'
                    ) : (
                      <>
                        第 <strong>{pad2(active)}</strong> 步 / 共 10 步
                      </>
                    )}
                  </p>
                </div>
                <span className="wiring-rail__badge" aria-hidden="true">
                  {active === 0 ? 'ALL' : `${pad2(active)}/10`}
                </span>
              </div>
              <ol className="wiring-steps" ref={listRef} aria-label="接线步骤列表" onKeyDown={onListKeyDown}>
                {listItems}
              </ol>
              <div className="wiring-rail__foot">
                <span className="wiring-rail__bolt" aria-hidden="true">
                  !
                </span>
                <p>
                  <strong>断电接线 · 核对极性 · 不要带电插拔</strong>
                  <br />
                  焊点绝缘；线束避开关节和螺丝，留活动余量。
                </p>
              </div>
            </aside>

            {/* ----- Canvas + info ----- */}
            <div className="wiring-main">
              <div className="wiring-canvas-card">
                <div className="wiring-canvas-bar">
                  <div className="wiring-canvas-bar__title">
                    <span className="wiring-canvas-bar__dot" aria-hidden="true" />
                    <p className="wiring-canvas-bar__name">接线沙盘</p>
                    <span className="wiring-canvas-bar__en">WIRING BENCH · SCHEMATIC</span>
                  </div>
                  <ul className="wiring-legend" aria-label="线缆图例">
                    {WIRING_LEGEND.map((item) => (
                      <li key={item.id} className="wiring-legend__item">
                        <LegendSwatch type={item.id} />
                        <span className="wiring-legend__text">
                          <b>{item.name}</b>
                          <span>{item.desc}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className="wiring-canvas-scroll"
                  ref={canvasScrollRef}
                  tabIndex={0}
                  role="group"
                  aria-label="接线蓝图，可左右滚动；完整文字版见下方接线表"
                >
                  <WiringSandbox active={active} />
                </div>
                <div className="wiring-canvas-foot">
                  <span className="wiring-canvas-foot__note">
                    <span className="wiring-canvas-foot__warn" aria-hidden="true">
                      !
                    </span>
            示意图 · 不按比例 · 不替代复刻主仓库 3D 接线图
                  </span>
                  <span className="wiring-canvas-foot__swipe" aria-hidden="true">
                    ← 左右滑动看整张蓝图 →
                  </span>
                  <a
                    className="wiring-canvas-foot__link"
                    href={WIRING_META.official3d}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                对照主仓库 3D 接线图 <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>

              {/* ----- Step info ----- */}
              <section className="wiring-info" aria-label="当前步骤说明">
                <div className="wiring-info__live" aria-live="polite" aria-atomic="true">
                  <div className="wiring-info__head">
                    <div className={`wiring-info__num ${active === 0 ? 'is-all' : ''}`} aria-hidden="true">
                      {active === 0 ? (
                        'ALL'
                      ) : (
                        <>
                          <span className="wiring-info__num-pre">STEP</span>
                          <span>{pad2(active)}</span>
                        </>
                      )}
                    </div>
                    <div className="wiring-info__headtext">
                      <p className="wiring-info__kicker">
                        {active === 0
                          ? 'OVERVIEW · 全图总览'
                          : `STEP ${pad2(active)} / 10 · ${info.group} ${info.groupEn}`}
                      </p>
                      <h3 className="wiring-info__title">{info.title}</h3>
                      <p className="wiring-info__sub">{info.sub}</p>
                      <ul className="wiring-badges" aria-label="本步关键词">
                        {info.badges.map((badge) => (
                          <li key={badge} className="wiring-badge">
                            {badge}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className={`wiring-info__body ${info.pins ? 'has-pins' : ''}`}>
                    <div className="wiring-info__main">
                      <p className="wiring-info__label">
                        <span>本步要点</span>
                        <em>WHAT TO DO</em>
                      </p>
                      <ul className="wiring-points">
                        {info.points.map((point, i) => (
                          <li key={`${active}-${i}`}>
                            <span className="wiring-points__dot" aria-hidden="true" />
                            <span>{rich(point, `pt-${active}-${i}`)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {info.pins ? (
                      <aside className="wiring-pinout" aria-label={info.pins.title}>
                        <p className="wiring-pinout__kicker">脚序 · PINOUT</p>
                        <h4 className="wiring-pinout__title">{info.pins.title}</h4>
                        <div className="wiring-pinout__pins">
                          {info.pins.items.map((item) => (
                            <div key={item.n} className="wiring-pinout__pin">
                              <span className="wiring-pinout__n">{item.n}</span>
                              <span className="wiring-pinout__label">{item.label}</span>
                            </div>
                          ))}
                        </div>
                        {info.pins.note ? <p className="wiring-pinout__note">{info.pins.note}</p> : null}
                      </aside>
                    ) : null}
                  </div>

                  {info.warn ? (
                    <div className="wiring-warn" role="note">
                      <span className="wiring-warn__icon" aria-hidden="true">
                        !
                      </span>
                      <p>
                        <strong>注意</strong> {info.warn}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="wiring-info__foot">
                  <p className="wiring-info__kbd">
                    <kbd>←</kbd> <kbd>→</kbd> 切换步骤
                    <span>· 步骤按钮支持 ↑ ↓ / Home / End</span>
                  </p>
                  <div className="wiring-info__nav">
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm wiring-nav__btn"
                      onClick={() => go(active - 1)}
                      disabled={active === 0}
                    >
                      <span aria-hidden="true">←</span> {active === 1 ? '全图' : '上一步'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm wiring-nav__btn"
                      onClick={() => go(active === TOTAL ? 0 : active + 1)}
                    >
                      {active === 0 ? '开始第 1 步' : active === TOTAL ? '回到全图' : '下一步'}{' '}
                      <span aria-hidden="true">{active === TOTAL ? '↺' : '→'}</span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Text version ================= */}
      <section className="section wiring-ref" aria-labelledby="wiring-ref-title">
        <div className="container">
          <div className="wiring-ref__head">
            <div>
              <p className="eyebrow eyebrow--plain">
                <span className="eyebrow__num">A</span> TEXT VERSION
              </p>
              <h2 className="display display--md" id="wiring-ref-title">
                不看图也能接：文字版接线表
              </h2>
            </div>
            <p className="wiring-ref__lead">
              沙盘帮你理清顺序，这张表用来核对、打印和无障碍阅读。下面还有上电前检查清单、安全提醒、部件参考和来源。
            </p>
          </div>

          <div className="wiring-table-wrap">
            <table className="wiring-table">
              <caption className="wiring-table__caption">
                MicroDuck 飞特 HD-1910 版 · 接线表（与上方 10 步沙盘一一对应；核对日期 2026-12-15）
              </caption>
              <thead>
                <tr>
                  <th scope="col">步</th>
                  <th scope="col">连接</th>
                  <th scope="col">线缆 / 接口</th>
                  <th scope="col">端口 · 脚序</th>
                  <th scope="col">要点</th>
                </tr>
              </thead>
              <tbody>
                {WIRING_TABLE.map((group) => (
                  <Fragment key={group.group}>
                    <tr className="wiring-table__group">
                      <th colSpan={5} scope="colgroup">
                        <span>{group.group}</span>
                        <em>{group.en}</em>
                      </th>
                    </tr>
                    {group.rows.map((row, i) => (
                      <tr key={`${group.group}-${i}`}>
                        <td data-label="步">
                          <span className="wiring-table__step">{pad2(row.step)}</span>
                        </td>
                        <td data-label="连接">
                          <span className="wiring-table__link">
                            <b>{row.from}</b>
                            <span className="wiring-table__arrow" aria-hidden="true">
                              →
                            </span>
                            <b>{row.to}</b>
                          </span>
                        </td>
                        <td data-label="线缆 / 接口">{row.cable}</td>
                        <td data-label="端口 · 脚序">
                          <span className="mono wiring-table__pins">{row.pins}</span>
                        </td>
                        <td data-label="要点">{row.note}</td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* ----- Checklist + safety ----- */}
          <div className="wiring-check-grid">
            <section className="wiring-checklist" aria-labelledby="wiring-checklist-title">
              <div className="wiring-checklist__head">
                <div>
                  <p className="eyebrow eyebrow--plain">
                    <span className="eyebrow__num">B</span> PRE-POWER CHECK
                  </p>
                  <h3 className="wiring-subtitle" id="wiring-checklist-title">
                    上电前检查清单
                  </h3>
                  <p className="wiring-checklist__lead">
                    装电池、第一次开机之前，逐项打勾。勾选状态只保存在这台设备的浏览器里。
                  </p>
                </div>
                <div className="wiring-checklist__meter">
                  <p className="wiring-checklist__count" aria-live="polite">
                    已核对 <strong>{checkedCount}</strong> / {WIRING_CHECKLIST.length}
                  </p>
                  <div
                    className="wiring-meter"
                    role="progressbar"
                    aria-label="上电前检查完成度"
                    aria-valuemin={0}
                    aria-valuemax={WIRING_CHECKLIST.length}
                    aria-valuenow={checkedCount}
                  >
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    type="button"
                    className="wiring-reset"
                    onClick={resetChecklist}
                    disabled={checkedCount === 0}
                  >
                    清空勾选
                  </button>
                </div>
              </div>

              <ul className="wiring-checks">
                {WIRING_CHECKLIST.map((item, i) => {
                  const isDone = checked.includes(item.id)
                  return (
                    <li key={item.id}>
                      <label className={`wiring-check ${isDone ? 'is-done' : ''}`}>
                        <input type="checkbox" checked={isDone} onChange={() => toggleCheck(item.id)} />
                        <span className="wiring-check__box" aria-hidden="true">
                          <svg viewBox="0 0 16 16" width="14" height="14">
                            <path d="M3 8.4l3.1 3.1L13 4.6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className="wiring-check__body">
                          <span className="wiring-check__title">
                            <span className="wiring-check__i" aria-hidden="true">
                              {pad2(i + 1)}
                            </span>
                            {item.title}
                          </span>
                          <span className="wiring-check__text">{item.text}</span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>

              {allChecked ? (
                <div className="notice notice--teal wiring-checklist__done" role="status">
                  <span className="notice__icon wiring-checklist__doneicon" aria-hidden="true">
                    <svg viewBox="0 0 22 22" width="22" height="22">
                      <circle cx="11" cy="11" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M6 11.4l3.2 3.2L16 7.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div>
                    <strong>清单核对完，可以装电池上电了。</strong>第一次开机前确认 IMU 已接好；上电后如发现异常发热、异味或冒烟，立即断电。
                  </div>
                </div>
              ) : null}
            </section>

            <aside className="wiring-sidecards" aria-label="安全提醒与 IMU 说明">
              <section className="wiring-sidecard wiring-sidecard--safety" aria-labelledby="wiring-safety-title">
                <p className="wiring-sidecard__kicker">
                  <span aria-hidden="true">!</span> SAFETY · 安全红线
                </p>
                <h3 className="wiring-sidecard__title" id="wiring-safety-title">
                  先断电，再动手
                </h3>
                <ul className="wiring-safety">
                  {WIRING_SAFETY.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="wiring-sidecard wiring-sidecard--imu" aria-labelledby="wiring-imu-title">
                <p className="wiring-sidecard__kicker wiring-sidecard__kicker--teal">IMU · 二选一</p>
                <h3 className="wiring-sidecard__title" id="wiring-imu-title">
                  {WIRING_IMU_NOTE.title}
                </h3>
                <p className="wiring-imu__main">{rich(WIRING_IMU_NOTE.main, 'imu-main')}</p>
                <p className="wiring-imu__alt">{rich(WIRING_IMU_NOTE.alt, 'imu-alt')}</p>
                <p className="wiring-imu__detail">{WIRING_IMU_NOTE.detail}</p>
                <p className="wiring-imu__links">
                  {WIRING_IMU_NOTE.links.map((link) => (
                    <a key={link.href} className="text-link" href={link.href} target="_blank" rel="noreferrer noopener">
                      {link.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </p>
              </section>
            </aside>
          </div>

          {/* ----- Nodes reference ----- */}
          <section className="wiring-refblock" aria-labelledby="wiring-nodes-title">
            <div className="wiring-refblock__head">
              <div>
                <p className="eyebrow eyebrow--plain">
                  <span className="eyebrow__num">C</span> PARTS &amp; PORTS
                </p>
                <h3 className="wiring-subtitle" id="wiring-nodes-title">
                  部件与接口参考：谁在哪里、接什么
                </h3>
              </div>
              <p className="wiring-refblock__lead">
            沙盘里的每个节点对应什么实物部件、装在哪、有哪些口。位置描述是示意，最终以复刻主仓库 3D 接线图和实物为准。
              </p>
            </div>
            <ul className="wiring-nodes">
              {WIRING_NODES.map((node) => (
                <li key={node.id} className="wiring-nodecard">
                  <div className="wiring-nodecard__head">
                    <span className="wiring-nodecard__kind">{NODE_KIND[node.id] || '部件'}</span>
                    <h4>{node.name}</h4>
                  </div>
                  <p className="wiring-nodecard__where">
                    <span>位置</span>
                    {node.where}
                  </p>
                  <p className="wiring-nodecard__note">
                    <span>要点</span>
                    {node.note}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* ----- Sources ----- */}
          <section className="wiring-sources" aria-labelledby="wiring-sources-title">
            <div className="wiring-sources__head">
              <div>
                <p className="eyebrow eyebrow--plain">
                  <span className="eyebrow__num">D</span> SOURCES
                </p>
                <h3 className="wiring-subtitle" id="wiring-sources-title">
                  来源与核对
                </h3>
              </div>
              <p className="wiring-refblock__lead">
            10 步的顺序、脚序、警告都按原始资料逐条对过；位置和线束走向以复刻主仓库 3D 接线图为准。
              </p>
            </div>
            <ul className="wiring-sources__list">
              {WIRING_SOURCES.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noreferrer noopener">
                    {source.label} <span aria-hidden="true">↗</span>
                  </a>
                  <p>{source.note}</p>
                </li>
              ))}
            </ul>
            <div className="wiring-disclaimer">
              <p>{WIRING_DISCLAIMER}</p>
              <p className="wiring-disclaimer__next">
                下一步：
                <a className="text-link text-link--arrow" href="#/software">
                  首跑与操控 <span aria-hidden="true">→</span>
                </a>
                <a className="text-link text-link--arrow" href="#/bom">
                  回采购清单 <span aria-hidden="true">→</span>
                </a>
                <a className="text-link text-link--arrow" href="#/guide">
                  装配步骤 <span aria-hidden="true">→</span>
                </a>
              </p>
            </div>
          </section>
        </div>
      </section>
    </div>
  )
}
