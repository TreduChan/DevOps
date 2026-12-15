import { useId } from 'react'

// Drawn picture of a room. Each room type has its own colours, and the
// room number decides which side the window is on, so cards look varied.

type Palette = { wallTop: string; wallBottom: string; floor: string; bedding: string; headboard: string }

const palettes: Record<string, Palette> = {
  single: { wallTop: '#e4f0ea', wallBottom: '#c9dfd4', floor: '#c29a76', bedding: '#5e8c7a', headboard: '#3f6b5b' },
  double: { wallTop: '#f8e8da', wallBottom: '#efd3bd', floor: '#a97e5b', bedding: '#c96f53', headboard: '#8f4a35' },
  suite: { wallTop: '#e8e3f5', wallBottom: '#d3cbea', floor: '#8d6b51', bedding: '#6b5ca5', headboard: '#463a7a' },
}

function hash(text: string) {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

export default function RoomArt({ type, seed = '', className = '' }: { type: string; seed?: string; className?: string }) {
  const id = useId().replace(/:/g, '')
  const p = palettes[type] ?? palettes.double
  const flip = hash(seed) % 2 === 1
  const bedWidth = type === 'single' ? 150 : type === 'suite' ? 230 : 210
  const cx = 200
  const left = cx - bedWidth / 2
  const pillows = type === 'single' ? 1 : 2
  const pillowWidth = pillows === 1 ? 74 : bedWidth / 2 - 16

  return (
    <svg viewBox="0 0 400 380" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${type} room`}>
      <defs>
        <linearGradient id={`wall${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.wallTop} />
          <stop offset="1" stopColor={p.wallBottom} />
        </linearGradient>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8d8f0" />
          <stop offset="1" stopColor="#eef8fd" />
        </linearGradient>
      </defs>

      <g transform={flip ? 'translate(400 0) scale(-1 1)' : undefined}>
        {/* wall and floor */}
        <rect width="400" height="380" fill={`url(#wall${id})`} />
        <rect y="292" width="400" height="88" fill={p.floor} />
        <rect y="292" width="400" height="6" fill="#000" opacity="0.08" />
        <ellipse cx="200" cy="334" rx="160" ry="22" fill="#fff" opacity="0.28" />

        {/* window */}
        <rect x="34" y="46" width="104" height="124" rx="8" fill={`url(#sky${id})`} />
        <circle cx="108" cy="78" r="13" fill="#ffd27a" />
        <path d="M34 150 q30 -26 52 -6 q22 -22 52 2 V170 H34z" fill="#9fcf9a" opacity="0.8" />
        <rect x="34" y="46" width="104" height="124" rx="8" fill="none" stroke="#fff" strokeWidth="7" />
        <path d="M86 46v124M34 108h104" stroke="#fff" strokeWidth="5" />

        {/* picture on the wall */}
        <rect x="270" y="72" width="76" height="56" rx="4" fill="#fff" opacity="0.9" />
        <path d="M278 120l18-22 14 14 10-10 18 18z" fill={p.bedding} opacity="0.55" />

        {/* bed */}
        <rect x={left - 8} y="176" width={bedWidth + 16} height="78" rx="14" fill={p.headboard} />
        <rect x={left} y="226" width={bedWidth} height="68" rx="10" fill="#fbfaf7" />
        {Array.from({ length: pillows }, (_, i) => {
          const x = pillows === 1 ? cx - pillowWidth / 2 : left + 10 + i * (pillowWidth + 12)
          return <rect key={i} x={x} y="206" width={pillowWidth} height="28" rx="12" fill="#fff" stroke="#000" strokeOpacity="0.06" />
        })}
        <rect x={left} y="248" width={bedWidth} height="46" rx="9" fill={p.bedding} />
        <rect x={left} y="248" width={bedWidth} height="9" rx="4" fill="#fff" opacity="0.25" />
        <rect x={left + 6} y="294" width="10" height="10" rx="2" fill={p.headboard} />
        <rect x={left + bedWidth - 16} y="294" width="10" height="10" rx="2" fill={p.headboard} />

        {/* bedside table and lamp */}
        <rect x={left + bedWidth + 14} y="252" width="42" height="44" rx="5" fill={p.headboard} opacity="0.85" />
        <rect x={left + bedWidth + 33} y="226" width="4" height="26" fill="#5b5b5b" />
        <path d={`M${left + bedWidth + 21} 228 h28 l-6 -24 h-16z`} fill="#fff4d6" />

        {/* plant, suites only */}
        {type === 'suite' && (
          <g>
            <rect x={left - 52} y="262" width="30" height="32" rx="5" fill="#d9c3a5" />
            <ellipse cx={left - 44} cy="240" rx="10" ry="24" fill="#5f9a63" transform={`rotate(-18 ${left - 44} 240)`} />
            <ellipse cx={left - 30} cy="236" rx="10" ry="26" fill="#4d8752" transform={`rotate(16 ${left - 30} 236)`} />
            <ellipse cx={left - 37} cy="228" rx="8" ry="22" fill="#6eac70" />
          </g>
        )}
      </g>
    </svg>
  )
}
