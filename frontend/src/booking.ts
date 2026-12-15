// Shared booking helpers: room availability and date checks
import { formatDate } from './format'

export type Availability = {
  available_from: string | null
  available_until: string | null
  booked: { check_in: string; check_out: string }[]
}

export async function loadAvailability(roomId: number | string): Promise<Availability> {
  const res = await fetch(`/api/rooms/${roomId}/availability`)
  if (!res.ok) throw new Error('Could not load availability')
  return res.json()
}

// Returns a message if the chosen dates do not fit, otherwise an empty string
export function findProblem(a: Availability | null, checkIn: string, checkOut: string) {
  if (!a || !checkIn || !checkOut || checkOut <= checkIn) return ''
  if (a.available_from && checkIn < a.available_from) {
    return `This room is only available from ${formatDate(a.available_from)}`
  }
  if (a.available_until && checkOut > a.available_until) {
    return `This room is only available until ${formatDate(a.available_until)}`
  }
  const clash = a.booked.find((b) => b.check_in < checkOut && b.check_out > checkIn)
  if (clash) return `Already booked ${formatDate(clash.check_in)} to ${formatDate(clash.check_out)}`
  return ''
}

export function availabilityText(a: Availability) {
  if (!a.available_from && !a.available_until) return 'Open for any dates'
  const from = a.available_from ? `from ${formatDate(a.available_from)}` : ''
  const until = a.available_until ? `until ${formatDate(a.available_until)}` : ''
  return `Open ${[from, until].filter(Boolean).join(' ')}`
}
