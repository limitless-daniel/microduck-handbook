import '../../styles/art.css'

const INK = '#17191e'
const INK_SOFT = '#3d4049'
const CREAM = '#fffdf7'
const YELLOW = '#ffd43b'
const ORANGE = '#ff6b3d'
const ORANGE_LIGHT = '#ffd0bd'
const PEACH = '#ffe3d7'
const TEAL = '#0e8a77'

function Sparkle({ x, y, r, fill, stroke = INK, sw = 5.5, rotate = -8, className = '' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <g className={`duck-hero__spark ${className}`.trim()}>
        <path
          d={`M 0 ${-r} C ${r * 0.22} ${-r * 0.22} ${r * 0.22} ${-r * 0.22} ${r} 0 C ${r * 0.22} ${r * 0.22} ${r * 0.22} ${r * 0.22} 0 ${r} C ${-r * 0.22} ${r * 0.22} ${-r * 0.22} ${r * 0.22} ${-r} 0 C ${-r * 0.22} ${-r * 0.22} ${-r * 0.22} ${-r * 0.22} 0 ${-r} Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      </g>
    </g>
  )
}

/* A chunky orange robot foot with a duck-yellow sole, drawn around its own
   ankle. Used for both the planted foot and the lifted stepping foot. */
function Foot({ x, y, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {/* chunky duck-yellow sole */}
      <rect x="-60" y="16" width="130" height="32" rx="16" fill={YELLOW} stroke={INK} strokeWidth="7" />
      <path d="M -42 40 C -20 42 22 42 48 39" fill="none" stroke="#f2b705" strokeWidth="6" strokeLinecap="round" opacity=".9" />
      {/* orange upper */}
      <path
        d="M -52 30 C -59 21 -58 8 -46 2 L -20 -19 C -12 -28 0 -32 12 -31 L 26 -29 C 38 -27 48 -19 54 -5 L 64 14 C 68 22 66 30 58 32 L -42 32 C -47 32 -50 32 -52 30 Z"
        fill={ORANGE}
        stroke={INK}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      {/* highlight on the toe */}
      <path d="M -32 5 C -22 -7 -5 -15 12 -17" fill="none" stroke={ORANGE_LIGHT} strokeWidth="6" strokeLinecap="round" opacity=".9" />
      {/* webbed toe crease */}
      <path d="M 42 8 C 48 12 52 18 52 24" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity=".75" />
      {/* rivets */}
      <circle cx="-18" cy="15" r="3.4" fill={CREAM} opacity=".85" />
      <circle cx="2" cy="17" r="3.4" fill={CREAM} opacity=".85" />
      <circle cx="22" cy="17" r="3.4" fill={CREAM} opacity=".85" />
    </g>
  )
}

export default function DuckHero({ className = '', style, idPrefix = 'md-hero' }) {
  const id = (name) => `${idPrefix}-${name}`
  return (
    <svg
      className={`duck-hero ${className}`.trim()}
      style={style}
      viewBox="0 0 760 760"
      role="img"
      aria-label="一只正在迈步的 MicroDuck 机器鸭：白色大圆角头壳、橙色喙、摄像头大眼、外露舵机关节腿与橙黄大脚"
    >
      <defs>
        <clipPath id={id('head')}>
          <rect x="-172" y="-106" width="344" height="212" rx="88" />
        </clipPath>
        <clipPath id={id('lens')}>
          <circle cx="92" cy="-24" r="35" />
        </clipPath>
        <clipPath id={id('torso')}>
          <rect x="-68" y="-68" width="136" height="142" rx="54" />
        </clipPath>
      </defs>

      {/* ---------- backdrop: dotted orbit + yellow disc with hard shadow ---------- */}
      <g aria-hidden="true">
        <circle
          cx="375"
          cy="320"
          r="274"
          fill="none"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="0.5 17"
          opacity="0.36"
        />
        <circle cx="386" cy="332" r="236" fill={INK} />
        <circle cx="375" cy="320" r="236" fill={YELLOW} stroke={INK} strokeWidth="7" />
        <path
          d="M 176 262 A 208 208 0 0 1 272 136"
          fill="none"
          stroke={CREAM}
          strokeWidth="13"
          strokeLinecap="round"
          opacity="0.6"
        />
      </g>

      {/* ---------- ground shadow (stays on the paper while the duck bobs) ---------- */}
      <g className="duck-hero__shadow" aria-hidden="true">
        <ellipse cx="392" cy="692" rx="198" ry="15" fill={INK} opacity="0.13" />
        <ellipse cx="382" cy="691" rx="126" ry="8" fill={INK} opacity="0.11" />
      </g>

      {/* ================= character ================= */}
      <g className="duck-hero__float">
        {/* ---- planted back leg ---- */}
        <g>
          <path d="M 330 528 L 294 584" stroke={INK} strokeWidth="28" strokeLinecap="round" />
          <path d="M 324 536 L 300 570" stroke={INK_SOFT} strokeWidth="7" strokeLinecap="round" />
          <path d="M 294 584 L 314 626" stroke={INK} strokeWidth="22" strokeLinecap="round" />
          <path d="M 299 590 L 309 614" stroke={INK_SOFT} strokeWidth="6" strokeLinecap="round" />
          <circle cx="294" cy="584" r="14" fill={ORANGE} stroke={INK} strokeWidth="6" />
          <circle cx="294" cy="584" r="4.5" fill={INK} />
          <Foot x={310} y={642} />
          <circle cx="314" cy="626" r="12" fill={ORANGE} stroke={INK} strokeWidth="6" />
          <circle cx="314" cy="626" r="4" fill={INK} />
        </g>

        {/* ---- duck tail ---- */}
        <g>
          <path
            d="M 306 428 C 284 410 250 394 224 400 C 212 403 210 415 218 426 C 240 448 268 466 292 478 Z"
            fill={ORANGE}
            stroke={INK}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path d="M 280 424 C 264 414 246 407 231 406" fill="none" stroke={ORANGE_LIGHT} strokeWidth="6" strokeLinecap="round" opacity=".9" />
        </g>

        {/* ---- small torso with sticker ---- */}
        <g transform="translate(352 462) rotate(4)">
          <rect x="-68" y="-68" width="136" height="142" rx="54" fill={CREAM} stroke={INK} strokeWidth="7" />
          <g clipPath={`url(#${id('torso')})`}>
            <rect x="-72" y="46" width="144" height="38" fill={INK} />
            <path d="M -72 48 L 72 48" stroke={INK} strokeWidth="6" />
            <path d="M -50 59 L -34 59" stroke={INK_SOFT} strokeWidth="5" strokeLinecap="round" />
            <circle cx="40" cy="59" r="4" fill={CREAM} opacity=".9" />
            <circle cx="24" cy="59" r="4" fill={CREAM} opacity=".9" />
          </g>
          <rect x="-68" y="-68" width="136" height="142" rx="54" fill="none" stroke={INK} strokeWidth="7" />
          <path d="M -46 -42 C -32 -54 -12 -59 8 -59" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity=".9" />
          {/* big teal bolt sticker */}
          <g transform="translate(8 -12) rotate(-8)">
            <circle r="27" fill={CREAM} stroke={INK} strokeWidth="5.5" />
            <circle r="20" fill={TEAL} />
            <path d="M 5 -13 L -8 2 L -1 2 L -5 14 L 10 -3 L 2 -3 Z" fill={CREAM} />
            <path d="M -13 -14 A 19 19 0 0 1 -2 -19" fill="none" stroke="#7fd6c8" strokeWidth="4" strokeLinecap="round" />
          </g>
          {/* tiny orange star sticker */}
          <g transform="translate(-37 22) rotate(10)">
            <circle r="11" fill={ORANGE} stroke={INK} strokeWidth="5" />
            <path d="M 0 -5 L 1.5 -1.5 L 5 0 L 1.5 1.5 L 0 5 L -1.5 1.5 L -5 0 L -1.5 -1.5 Z" fill={CREAM} />
          </g>
        </g>

        {/* ---- lifted front leg ---- */}
        <g>
          <path d="M 392 528 L 446 566" stroke={INK} strokeWidth="28" strokeLinecap="round" />
          <path d="M 399 535 L 438 561" stroke={INK_SOFT} strokeWidth="7" strokeLinecap="round" />
          <path d="M 446 566 L 498 546" stroke={INK} strokeWidth="22" strokeLinecap="round" />
          <path d="M 454 560 L 490 546" stroke={INK_SOFT} strokeWidth="6" strokeLinecap="round" />
          <circle cx="446" cy="566" r="14" fill={ORANGE} stroke={INK} strokeWidth="6" />
          <circle cx="446" cy="566" r="4.5" fill={INK} />
          <Foot x={512} y={560} rotate={-16} />
          <circle cx="498" cy="546" r="12" fill={ORANGE} stroke={INK} strokeWidth="6" />
          <circle cx="498" cy="546" r="4" fill={INK} />
        </g>

        {/* ---- hip servos ---- */}
        <g>
          <circle cx="330" cy="528" r="15" fill={ORANGE} stroke={INK} strokeWidth="7" />
          <circle cx="330" cy="528" r="5" fill={INK} />
          <path d="M 322 521 A 11 11 0 0 1 330 516" fill="none" stroke={ORANGE_LIGHT} strokeWidth="4" strokeLinecap="round" />
          <circle cx="392" cy="528" r="15" fill={ORANGE} stroke={INK} strokeWidth="7" />
          <circle cx="392" cy="528" r="5" fill={INK} />
          <path d="M 384 521 A 11 11 0 0 1 392 516" fill="none" stroke={ORANGE_LIGHT} strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* ---- neck ---- */}
        <g>
          <rect x="328" y="326" width="52" height="92" rx="18" fill={INK} />
          <path d="M 340 348 L 340 388" stroke={INK_SOFT} strokeWidth="6" strokeLinecap="round" />
          <rect x="318" y="368" width="72" height="24" rx="12" fill={ORANGE} stroke={INK} strokeWidth="6" />
          <path d="M 334 380 L 352 380" stroke={ORANGE_LIGHT} strokeWidth="5" strokeLinecap="round" opacity=".9" />
        </g>

        {/* ================= head ================= */}
        <g transform="translate(350 242) rotate(-8)">
          {/* shell */}
          <rect x="-172" y="-106" width="344" height="212" rx="88" fill={CREAM} stroke={INK} strokeWidth="7" />
          {/* orange chin rim */}
          <g clipPath={`url(#${id('head')})`}>
            <path d="M -180 54 C -120 68 -50 72 20 68 C 90 64 144 54 180 36 L 180 130 L -180 130 Z" fill={ORANGE} />
            <path
              d="M -180 54 C -120 68 -50 72 20 68 C 90 64 144 54 180 36"
              fill="none"
              stroke={INK}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path d="M -150 80 C -104 88 -58 90 -14 88" fill="none" stroke={ORANGE_LIGHT} strokeWidth="6" strokeLinecap="round" opacity=".9" />
          </g>
          <rect x="-172" y="-106" width="344" height="212" rx="88" fill="none" stroke={INK} strokeWidth="7" />
          {/* shell gloss */}
          <path d="M -132 -84 C -106 -98 -68 -102 -30 -102" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity=".95" />

          {/* side hinge (orange servo cap) */}
          <g transform="translate(-128 32)">
            <circle r="31" fill={ORANGE} stroke={INK} strokeWidth="7" />
            <circle cx="0" cy="-17" r="4.6" fill={INK} />
            <circle cx="16" cy="-5" r="4.6" fill={INK} />
            <circle cx="10" cy="14" r="4.6" fill={INK} />
            <circle cx="-10" cy="14" r="4.6" fill={INK} />
            <circle cx="-16" cy="-5" r="4.6" fill={INK} />
            <circle r="4.4" fill={INK} />
            <path d="M -21 -17 A 26 26 0 0 1 -5 -26" fill="none" stroke={ORANGE_LIGHT} strokeWidth="5" strokeLinecap="round" opacity=".9" />
          </g>

          {/* ToF / sensor bar on the forehead */}
          <g transform="translate(32 -96)">
            <rect width="48" height="22" rx="11" fill={INK} />
            <circle cx="15" cy="11" r="5.4" fill={TEAL} />
            <circle cx="13.4" cy="9.4" r="1.7" fill={CREAM} />
            <circle cx="33" cy="11" r="5.4" fill={YELLOW} />
            <circle cx="31.4" cy="9.4" r="1.6" fill={CREAM} />
          </g>

          {/* cheek blush */}
          <ellipse cx="40" cy="40" rx="23" ry="12" fill={PEACH} opacity=".95" />

          {/* camera-lens eye */}
          <g>
            <circle cx="92" cy="-24" r="49" fill={ORANGE} stroke={INK} strokeWidth="7" />
            <circle cx="92" cy="-24" r="35" fill="#14161b" stroke={INK} strokeWidth="5" />
            <g clipPath={`url(#${id('lens')})`}>
              <circle cx="92" cy="-24" r="29" fill="#0d0f13" />
              <path d="M 104 4 A 22 22 0 0 0 116 -12" fill="none" stroke={TEAL} strokeWidth="6" strokeLinecap="round" opacity=".95" />
              <circle cx="79" cy="-39" r="10.5" fill={CREAM} />
              <circle cx="104" cy="-11" r="4.6" fill={CREAM} />
              <circle cx="112" cy="-36" r="2.8" fill={CREAM} opacity=".9" />
              {/* shutter lid: closes for the blink */}
              <rect className="duck-hero__lid" x="56" y="-60" width="72" height="72" fill={CREAM} />
            </g>
            {/* closed-eye arc, only visible while the shutter is shut */}
            <path
              className="duck-hero__blink-line"
              d="M 76 -25 Q 92 -15 108 -25"
              fill="none"
              stroke={INK}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* ring highlight */}
            <path d="M 56 -43 A 49 49 0 0 1 73 -64" fill="none" stroke={ORANGE_LIGHT} strokeWidth="6" strokeLinecap="round" opacity=".95" />
          </g>

          {/* beak: dark mouth gap, upper bill, lower bill */}
          <path d="M 106 66 C 140 72 178 74 212 68 C 216 78 208 88 196 91 C 164 98 132 96 112 87 Z" fill={INK} />
          <path
            d="M 100 34 C 134 18 178 12 214 22 C 238 29 248 44 236 56 C 204 68 152 72 102 68 Z"
            fill={ORANGE}
            stroke={INK}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path
            d="M 112 86 C 148 92 186 88 212 76 C 224 80 228 94 214 102 C 184 114 144 113 114 103 Z"
            fill="#ef592c"
            stroke={INK}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* bill highlights + nostril */}
          <path d="M 124 35 C 148 27 174 24 196 26" fill="none" stroke={ORANGE_LIGHT} strokeWidth="6" strokeLinecap="round" opacity=".95" />
          <path d="M 126 92 C 146 97 166 97 184 93" fill="none" stroke={CREAM} strokeWidth="5" strokeLinecap="round" opacity=".55" />
          <ellipse cx="181" cy="33" rx="7" ry="4" fill={INK} transform="rotate(-10 181 33)" />
        </g>
      </g>

      {/* ---------- motion marks ---------- */}
      <g aria-hidden="true" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.85">
        <path d="M 207 646 C 221 635 237 630 253 628" />
        <path d="M 218 668 C 230 660 244 656 258 655" />
      </g>
      <path
        d="M 462 650 C 500 640 540 634 578 638"
        fill="none"
        stroke={TEAL}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeDasharray="0.5 13"
        opacity="0.9"
        aria-hidden="true"
      />

      {/* ---------- sparkles & dots ---------- */}
      <g aria-hidden="true">
        <Sparkle x={132} y={158} r={22} fill={CREAM} sw={6} rotate={-10} />
        <Sparkle x={604} y={168} r={15} fill={ORANGE} sw={5.5} rotate={8} className="duck-hero__spark--2" />
        <Sparkle x={146} y={424} r={13} fill={TEAL} sw={5} rotate={14} className="duck-hero__spark--3" />
        <Sparkle x={630} y={606} r={12} fill={YELLOW} sw={5} rotate={-6} className="duck-hero__spark--4" />
        <circle cx="170" cy="330" r="6.5" fill={ORANGE} stroke={INK} strokeWidth="4.5" />
        <circle cx="618" cy="454" r="6" fill={CREAM} stroke={INK} strokeWidth="4.5" />
        <circle cx="636" cy="214" r="4.5" fill={INK} opacity=".55" />
        <circle cx="126" cy="286" r="4.5" fill={INK} opacity=".45" />
      </g>
    </svg>
  )
}
