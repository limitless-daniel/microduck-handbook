import { useId } from 'react'
import '../../styles/art.css'

const INK = '#17191e'
const CREAM = '#fffdf7'
const YELLOW = '#ffd43b'
const ORANGE = '#ff6b3d'

/* Brand mark: a yellow rounded tile with the MicroDuck head in profile.
   Built from the same parts as the hero mascot (white rounded-box head,
   orange chin rim + bill, camera-lens eye) and simplified to stay legible
   at 34px. */
export default function DuckMark({ className = '', style }) {
  const rawId = useId()
  const uid = `mark-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg
      className={`duck-mark ${className}`.trim()}
      style={style}
      viewBox="0 0 64 64"
      role="img"
      aria-label="MicroDuck 手搓手册标志"
    >
      <defs>
        <clipPath id={`${uid}-head`}>
          <rect x="7" y="11" width="41" height="30" rx="12.5" />
        </clipPath>
      </defs>

      {/* yellow tile */}
      <rect width="64" height="64" rx="16" fill={YELLOW} />
      <path d="M 47 61 C 56 59 61 53 62 44" fill="none" stroke="#f2b705" strokeWidth="3" strokeLinecap="round" opacity=".7" />

      <g transform="rotate(-6 31 32)">
        {/* little legs + feet under the body */}
        <rect x="13.5" y="50.5" width="17" height="9" rx="4.5" fill={ORANGE} stroke={INK} strokeWidth="3.6" />
        <rect x="34" y="50.5" width="17" height="9" rx="4.5" fill={ORANGE} stroke={INK} strokeWidth="3.6" />
        {/* small torso peeking under the head */}
        <rect x="22.5" y="36" width="19" height="17" rx="8" fill={CREAM} stroke={INK} strokeWidth="4" />
        <circle cx="32" cy="44.5" r="4.3" fill={CREAM} stroke={INK} strokeWidth="1.6" />
        <circle cx="32" cy="44.5" r="2.8" fill="#0e8a77" />
        <path d="M 32.6 42.6 L 30.8 44.8 L 32 44.8 L 31.5 46.6 L 33.5 44.2 L 32.3 44.2 Z" fill={CREAM} />

        {/* head */}
        <rect x="7" y="11" width="41" height="30" rx="12.5" fill={CREAM} stroke={INK} strokeWidth="4.4" />
        <g clipPath={`url(#${uid}-head)`}>
          <path d="M 4 32 C 14 35 28 36 48 32 L 48 45 L 4 45 Z" fill={ORANGE} />
          <path d="M 4 32 C 14 35 28 36 48 32" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
        </g>
        <rect x="7" y="11" width="41" height="30" rx="12.5" fill="none" stroke={INK} strokeWidth="4.4" />

        {/* camera-lens eye */}
        <circle cx="36" cy="24.5" r="7.6" fill={ORANGE} stroke={INK} strokeWidth="3.4" />
        <circle cx="36" cy="24.5" r="4.6" fill={INK} />
        <circle cx="34.2" cy="22.7" r="1.8" fill={CREAM} />
        <circle cx="38" cy="26.4" r="0.9" fill={CREAM} />

        {/* orange bill */}
        <path
          d="M 45 25 C 50 21.5 57 22 60.5 26.5 C 62.5 29.5 61 33 57 33.5 L 46 36 Z"
          fill={ORANGE}
          stroke={INK}
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        <path d="M 50 25.8 C 54 24.4 57 25 59 27" fill="none" stroke="#ffd0bd" strokeWidth="2.4" strokeLinecap="round" />

        {/* hinge bolt */}
        <circle cx="15" cy="33.4" r="4.2" fill={ORANGE} stroke={INK} strokeWidth="3" />
        <circle cx="15" cy="33.4" r="1.3" fill={INK} />
      </g>
    </svg>
  )
}
