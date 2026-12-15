// Small helpers for showing dates and prices

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function toDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(iso: string) {
  return toDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// "1 Mar – 4 Mar 2027", or with both years when they differ
export function formatRange(from: string, to: string) {
  const a = toDate(from)
  const b = toDate(to)
  if (a.getFullYear() !== b.getFullYear()) return `${formatDate(from)} – ${formatDate(to)}`
  const short = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return `${short(a)} – ${short(b)} ${b.getFullYear()}`
}

export function nightsBetween(from: string, to: string) {
  if (!from || !to) return 0
  const n = Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86400000)
  return n > 0 ? n : 0
}

// 99 -> "99 €", 99.5 -> "99.50 €"
export function euro(value: string | number) {
  return `${Number(value).toFixed(2).replace(/\.00$/, '')} €`
}

export function typeLabel(type: string) {
  return type.charAt(0).toUpperCase() + type.slice(1)
}
