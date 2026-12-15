import { Link } from 'react-router-dom'

export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-accent" />
      <path d="M8 15.5 16 9l8 6.5V24a1 1 0 0 1-1 1h-4.5v-5.5h-5V25H9a1 1 0 0 1-1-1z" fill="#fff" />
    </svg>
  )
}

export default function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2 rounded-lg" aria-label="VAMK Stays home">
      <LogoMark className="h-8 w-8 shrink-0" />
      <span className="hidden whitespace-nowrap text-xl font-extrabold tracking-tight text-accent min-[360px]:inline">VAMK Stays</span>
    </Link>
  )
}
