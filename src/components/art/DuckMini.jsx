import '../../styles/art.css'

const INK = '#17191e'
const CREAM = '#fffdf7'
const YELLOW = '#ffd43b'
const ORANGE = '#ff6b3d'
const ORANGE_DEEP = '#ef592c'
const ORANGE_LIGHT = '#ffd0bd'
const PEACH = '#ffe3d7'
const TEAL = '#2bb39c'
const LEG = '#565b67'
const LEG_HI = '#8a909c'
const CHASSIS = '#343842'

function MiniFoot({ x, y, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x="-19" y="4" width="40" height="9" rx="4.5" fill={YELLOW} stroke={INK} strokeWidth="2.8" />
      <path
        d="M -17 8 C -19 6.4 -19 2.6 -15 0.6 L -6 -5 C -3.6 -7.4 0 -8.4 3.8 -8.4 L 8.4 -8.4 C 12.4 -7.6 15.4 -5.6 17.4 -1.8 L 20 4 C 22 7.6 21 10.4 18 10.4 L -13.4 10.4 C -15.4 10.4 -16.4 9.6 -17 8 Z"
        fill={ORANGE}
        stroke={INK}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path d="M -10 1.6 C -6.6 -2.2 -1 -5 4.6 -6" fill="none" stroke={ORANGE_LIGHT} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 13.4 2.6 C 15.2 4 16 6 16 8" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity=".75" />
      <circle cx="-4.6" cy="6.4" r="1.2" fill={CREAM} opacity=".9" />
      <circle cx="2" cy="7" r="1.2" fill={CREAM} opacity=".9" />
    </g>
  )
}

function MiniSpark({ x, y, r, fill, rotate = 0, className = '' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <g className={`duck-mini__spark ${className}`.trim()}>
        <path
          d={`M 0 ${-r} C ${r * 0.22} ${-r * 0.22} ${r * 0.22} ${-r * 0.22} ${r} 0 C ${r * 0.22} ${r * 0.22} ${r * 0.22} ${r * 0.22} 0 ${r} C ${-r * 0.22} ${r * 0.22} ${-r * 0.22} ${r * 0.22} ${-r} 0 C ${-r * 0.22} ${-r * 0.22} ${-r * 0.22} ${-r * 0.22} 0 ${-r} Z`}
          fill={fill}
        />
      </g>
    </g>
  )
}

/* Footer duck: a compact walking MicroDuck built for the ink-black footer.
   Ink silhouettes would vanish on ink, so shapes are separated by warm dark
   strokes and bright cream / yellow / orange fills instead. */
export default function DuckMini({ className = '', style, idPrefix = 'md-mini' }) {
  const id = (name) => `${idPrefix}-${name}`
  return (
    <svg
      className={`duck-mini ${className}`.trim()}
      style={style}
      viewBox="0 0 260 200"
      role="img"
      aria-label="正在迈步的 MicroDuck 机器鸭"
    >
      <defs>
        <radialGradient id={id('glow')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd43b" stopOpacity="0.17" />
          <stop offset="100%" stopColor="#ffd43b" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('head')}>
          <rect x="-59" y="-37" width="118" height="74" rx="30" />
        </clipPath>
        <clipPath id={id('torso')}>
          <rect x="-21" y="-19" width="42" height="38" rx="14.5" />
        </clipPath>
        <clipPath id={id('lens')}>
          <circle cx="29" cy="-7" r="11.5" />
        </clipPath>
      </defs>

      {/* warm halo so the duck lifts off the ink background */}
      <ellipse cx="126" cy="98" rx="120" ry="92" fill={`url(#${id('glow')})`} />

      {/* ground shadow + hand-drawn ground ticks */}
      <g aria-hidden="true">
        <ellipse cx="124" cy="184" rx="92" ry="8" fill="#000000" opacity="0.62" />
        <ellipse cx="118" cy="183" rx="56" ry="4.6" fill="#000000" opacity="0.55" />
        <path d="M 30 191 L 56 191" stroke={YELLOW} strokeWidth="2.8" strokeLinecap="round" opacity=".55" />
        <path d="M 194 192 L 214 192" stroke={YELLOW} strokeWidth="2.8" strokeLinecap="round" opacity=".38" />
      </g>

      {/* motion lines trailing the planted foot */}
      <g aria-hidden="true" fill="none" strokeLinecap="round">
        <path d="M 14 136 C 26 130 40 127 54 126" stroke={YELLOW} strokeWidth="4.2" opacity=".9" />
        <path d="M 8 152 C 22 145 38 142 54 141" stroke={YELLOW} strokeWidth="4.2" opacity=".8" />
        <path d="M 22 168 C 34 162 46 159 60 158" stroke={CREAM} strokeWidth="3.6" opacity=".6" />
      </g>

      {/* sparkles */}
      <g aria-hidden="true">
        <MiniSpark x={210} y={40} r={8.2} fill={CREAM} rotate={-8} />
        <MiniSpark x={232} y={68} r={4.4} fill={YELLOW} rotate={10} className="duck-mini__spark--2" />
        <MiniSpark x={36} y={56} r={5.8} fill={ORANGE} rotate={12} className="duck-mini__spark--2" />
        <circle cx="196" cy="102" r="3.2" fill={YELLOW} opacity=".9" />
        <circle cx="52" cy="82" r="2.6" fill={CREAM} opacity=".6" />
        <circle cx="220" cy="126" r="2.4" fill={ORANGE} opacity=".8" />
      </g>

      <g className="duck-mini__float">
        {/* ---- planted back leg ---- */}
        <g>
          <path d="M 96 131 L 82 148" stroke={LEG} strokeWidth="12" strokeLinecap="round" />
          <path d="M 93 135 L 85 145" stroke={LEG_HI} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M 82 148 L 93 165" stroke={LEG} strokeWidth="9.5" strokeLinecap="round" />
          <path d="M 84 150 L 91 161" stroke={LEG_HI} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="82" cy="148" r="6.4" fill={ORANGE} stroke={INK} strokeWidth="3" />
          <circle cx="82" cy="148" r="2.1" fill={INK} />
          <MiniFoot x={91} y={168} />
          <circle cx="93" cy="165" r="5.4" fill={ORANGE} stroke={INK} strokeWidth="2.8" />
          <circle cx="93" cy="165" r="1.9" fill={INK} />
        </g>

        {/* ---- tail ---- */}
        <g>
          <path
            d="M 90 100 C 78 88 62 82 49 86 C 43 88 43 95 48 100 C 60 112 74 120 86 126 Z"
            fill={ORANGE}
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M 78 100 C 70 94 61 90 53 89" fill="none" stroke={ORANGE_LIGHT} strokeWidth="3" strokeLinecap="round" opacity=".9" />
        </g>

        {/* ---- neck (behind the torso and head) ---- */}
        <g>
          <rect x="100" y="80" width="24" height="30" rx="9" fill={LEG} stroke={INK} strokeWidth="3" />
          <rect x="95" y="89" width="34" height="11" rx="5.5" fill={ORANGE} stroke={INK} strokeWidth="3" />
          <path d="M 102 94.5 L 112 94.5" stroke={ORANGE_LIGHT} strokeWidth="2.4" strokeLinecap="round" />
        </g>

        {/* ---- torso ---- */}
        <g transform="translate(106 114) rotate(4)">
          <rect x="-21" y="-19" width="42" height="38" rx="14.5" fill={CREAM} stroke={INK} strokeWidth="4" />
          <g clipPath={`url(#${id('torso')})`}>
            <rect x="-24" y="8" width="48" height="15" fill={CHASSIS} />
            <path d="M -24 8 L 24 8" stroke={INK} strokeWidth="2.6" />
            <circle cx="-8.2" cy="15" r="1.9" fill={CREAM} opacity=".9" />
            <circle cx="8.2" cy="15" r="1.9" fill={CREAM} opacity=".9" />
          </g>
          <rect x="-21" y="-19" width="42" height="38" rx="14.5" fill="none" stroke={INK} strokeWidth="4" />
          <path d="M -13 -11 C -8.6 -15.4 -2 -17.4 4.6 -17.4" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity=".95" />
          {/* bolt sticker */}
          <g transform="translate(0 -4) rotate(-8)">
            <circle r="11.5" fill={CREAM} stroke={INK} strokeWidth="3" />
            <circle r="8.4" fill={TEAL} />
            <path d="M 2 -5.6 L -3.4 1 L -0.4 1 L -2 6 L 4.2 -1.4 L 0.8 -1.4 Z" fill={CREAM} />
          </g>
        </g>

        {/* ---- lifted front leg ---- */}
        <g>
          <path d="M 118 131 L 138 148" stroke={LEG} strokeWidth="12" strokeLinecap="round" />
          <path d="M 122 134 L 135 145" stroke={LEG_HI} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M 138 148 L 156 140" stroke={LEG} strokeWidth="9.5" strokeLinecap="round" />
          <path d="M 143 146 L 153 142" stroke={LEG_HI} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="138" cy="148" r="6.4" fill={ORANGE} stroke={INK} strokeWidth="3" />
          <circle cx="138" cy="148" r="2.1" fill={INK} />
          <MiniFoot x={157} y={142} rotate={-18} />
          <circle cx="156" cy="140" r="5.4" fill={ORANGE} stroke={INK} strokeWidth="2.8" />
          <circle cx="156" cy="140" r="1.9" fill={INK} />
        </g>

        {/* ---- hip servos ---- */}
        <g>
          <circle cx="96" cy="131" r="6.8" fill={ORANGE} stroke={INK} strokeWidth="3.2" />
          <circle cx="96" cy="131" r="2.2" fill={INK} />
          <circle cx="118" cy="131" r="6.8" fill={ORANGE} stroke={INK} strokeWidth="3.2" />
          <circle cx="118" cy="131" r="2.2" fill={INK} />
        </g>

        {/* ================= head ================= */}
        <g transform="translate(110 54) rotate(-7) scale(0.84)">
          <rect x="-59" y="-37" width="118" height="74" rx="30" fill={CREAM} stroke={INK} strokeWidth="4.5" />
          <g clipPath={`url(#${id('head')})`}>
            <path d="M -66 19 C -42 26 -14 28 14 26 C 40 24 58 20 66 13 L 66 46 L -66 46 Z" fill={ORANGE} />
            <path d="M -66 19 C -42 26 -14 28 14 26 C 40 24 58 20 66 13" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <path d="M -48 30 C -34 33 -20 34 -6 33" fill="none" stroke={ORANGE_LIGHT} strokeWidth="3.6" strokeLinecap="round" opacity=".9" />
          </g>
          <rect x="-59" y="-37" width="118" height="74" rx="30" fill="none" stroke={INK} strokeWidth="4.5" />
          <path d="M -46 -28 C -38 -33 -26 -35 -14 -35" fill="none" stroke="#ffffff" strokeWidth="4.4" strokeLinecap="round" opacity=".95" />

          {/* side hinge */}
          <g transform="translate(-42 10)">
            <circle r="11.5" fill={ORANGE} stroke={INK} strokeWidth="4.2" />
            <circle cx="0" cy="-6" r="2" fill={INK} />
            <circle cx="5.7" cy="-1.8" r="2" fill={INK} />
            <circle cx="3.5" cy="5" r="2" fill={INK} />
            <circle cx="-3.5" cy="5" r="2" fill={INK} />
            <circle cx="-5.7" cy="-1.8" r="2" fill={INK} />
            <circle r="1.9" fill={INK} />
            <path d="M -7.6 -6.6 A 9.5 9.5 0 0 1 -1.6 -9.4" fill="none" stroke={ORANGE_LIGHT} strokeWidth="2.4" strokeLinecap="round" opacity=".9" />
          </g>

          {/* ToF sensor bar */}
          <g transform="translate(1 -27)">
            <rect width="21" height="10" rx="5" fill={INK} />
            <circle cx="6.4" cy="5" r="2.4" fill={TEAL} />
            <circle cx="14.6" cy="5" r="2.4" fill={YELLOW} />
          </g>

          {/* blush */}
          <ellipse cx="9" cy="16" rx="9" ry="4.6" fill={PEACH} opacity=".95" />

          {/* camera-lens eye */}
          <g>
            <circle cx="29" cy="-7" r="16.5" fill={ORANGE} stroke={INK} strokeWidth="4.2" />
            <circle cx="29" cy="-7" r="11.5" fill="#14161b" stroke={INK} strokeWidth="3.2" />
            <g clipPath={`url(#${id('lens')})`}>
              <circle cx="29" cy="-7" r="9.6" fill="#0d0f13" />
              <path d="M 33 9 A 7.6 7.6 0 0 0 38 -3" fill="none" stroke={TEAL} strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="24.6" cy="-11.4" r="3.8" fill={CREAM} />
              <circle cx="33.5" cy="-2.6" r="1.7" fill={CREAM} />
              <circle cx="35.8" cy="-10.6" r="1.1" fill={CREAM} opacity=".9" />
            </g>
            <path d="M 17 -14 A 16.5 16.5 0 0 1 23 -21" fill="none" stroke={ORANGE_LIGHT} strokeWidth="2.6" strokeLinecap="round" />
          </g>

          {/* beak: dark mouth, upper bill, lower bill */}
          <path d="M 36 27 C 48 30 60 30 72 26 C 76 30 73 36 66 39 C 54 43 44 41 38 35 Z" fill={INK} />
          <path
            d="M 34 10 C 46 3 60 0 73 4 C 85 8 89 15 82 21 C 68 28 50 29 36 26 Z"
            fill={ORANGE}
            stroke={INK}
            strokeWidth="4.4"
            strokeLinejoin="round"
          />
          <path
            d="M 40 35 C 52 39 64 37 76 32 C 83 34 86 41 78 46 C 64 52 49 51 41 44 Z"
            fill={ORANGE_DEEP}
            stroke={INK}
            strokeWidth="4.4"
            strokeLinejoin="round"
          />
          <path d="M 42 12 C 52 7 62 5 72 6" fill="none" stroke={ORANGE_LIGHT} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="65" cy="13" rx="3" ry="1.7" fill={INK} transform="rotate(-10 65 13)" />
        </g>
      </g>
    </svg>
  )
}
