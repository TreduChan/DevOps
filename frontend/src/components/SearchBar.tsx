import type { FormEvent } from 'react'
import { todayISO } from '../format'

export type SearchValues = { check_in: string; check_out: string; guests: string }

type Props = {
  value: SearchValues
  onChange: (value: SearchValues) => void
  onSubmit: () => void
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  )
}

// Rounded search bar: check-in | check-out | guests | search button
export default function SearchBar({ value, onChange, onSubmit }: Props) {
  const today = todayISO()

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit()
  }

  const segment = 'flex flex-1 flex-col rounded-full px-6 py-2.5 transition hover:bg-subtle focus-within:bg-subtle'
  const label = 'text-xs font-bold text-ink'
  const input = 'w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted'

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-1 rounded-3xl border border-line bg-surface p-2 shadow-[0_6px_20px_rgba(0,0,0,0.08)] sm:flex-row sm:items-center sm:rounded-full"
    >
      <label className={segment}>
        <span className={label}>Check-in</span>
        <input className={input} type="date" min={today} value={value.check_in}
               onChange={(e) => onChange({ ...value, check_in: e.target.value })} />
      </label>
      <span className="hidden h-8 w-px bg-line sm:block" />
      <label className={segment}>
        <span className={label}>Check-out</span>
        <input className={input} type="date" min={value.check_in || today} value={value.check_out}
               onChange={(e) => onChange({ ...value, check_out: e.target.value })} />
      </label>
      <span className="hidden h-8 w-px bg-line sm:block" />
      <label className={segment}>
        <span className={label}>Guests</span>
        <input className={input} type="number" min="1" placeholder="Add guests" value={value.guests}
               onChange={(e) => onChange({ ...value, guests: e.target.value })} />
      </label>
      <button
        type="submit"
        className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-5 font-semibold text-white transition hover:bg-accent-strong sm:w-12 sm:px-0 lg:w-auto lg:px-5"
        aria-label="Search"
      >
        <SearchIcon />
        <span className="sm:hidden lg:inline">Search</span>
      </button>
    </form>
  )
}
