import { useEffect, useState, type FormEvent } from 'react'
import { api, type Room } from '../api'
import { euro, formatDate, nightsBetween, todayISO, typeLabel } from '../format'
import RoomArt from './RoomArt'

type Props = {
  room: Room
  token: string
  initial: { check_in: string; check_out: string; guests: string }
  onClose: () => void
  onBooked: (message: string) => void
}

type Availability = {
  available_from: string | null
  available_until: string | null
  booked: { check_in: string; check_out: string }[]
}

// Returns a message if the chosen dates do not fit, otherwise an empty string
function findProblem(a: Availability | null, checkIn: string, checkOut: string) {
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

function availabilityText(a: Availability) {
  if (!a.available_from && !a.available_until) return 'Open for any dates'
  const from = a.available_from ? `from ${formatDate(a.available_from)}` : ''
  const until = a.available_until ? `until ${formatDate(a.available_until)}` : ''
  return `Open ${[from, until].filter(Boolean).join(' ')}`
}

export default function BookingDialog({ room, token, initial, onClose, onBooked }: Props) {
  const [checkIn, setCheckIn] = useState(initial.check_in)
  const [checkOut, setCheckOut] = useState(initial.check_out)
  const [guests, setGuests] = useState(initial.guests || '1')
  const [request, setRequest] = useState('')
  const [payNow, setPayNow] = useState(true)
  const [availability, setAvailability] = useState<Availability | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api<Availability>(`/api/rooms/${room.id}/availability`, token)
        .then(setAvailability)
        .catch(() => setAvailability(null))
  }, [room.id, token])

  // Close with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const today = todayISO()
  const price = Number(room.price_per_night)
  const nights = nightsBetween(checkIn, checkOut)
  const total = nights * price
  const problem = findProblem(availability, checkIn, checkOut)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    if (nights < 1) {
      setError('Choose check-in and check-out dates (check-out after check-in)')
      return
    }
    setLoading(true)
    try {
      await api('/api/bookings', token, {
        method: 'POST',
        body: {
          room_id: room.id,
          check_in: checkIn,
          check_out: checkOut,
          guests: Number(guests),
          special_request: request,
          pay_now: payNow,
        },
      })
      onBooked(`Room ${room.room_number} is booked${payNow ? ' and paid' : ''}. Enjoy your stay!`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const cell = 'flex flex-col px-4 py-2.5'
  const cellLabel = 'text-[11px] font-bold uppercase tracking-wide text-ink'
  const cellInput = 'w-full bg-transparent text-sm text-ink outline-none'
  const payOption = (active: boolean) =>
      `flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${
          active ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink'
      }`

  return (
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
        <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Book room ${room.room_number}`}
            className="max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl"
        >
          <div className="relative">
            <RoomArt type={room.type} seed={room.room_number} className="h-44 w-full" />
            <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow hover:bg-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="space-y-5 p-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-ink">
                Room {room.room_number} · {typeLabel(room.type)}
              </h2>
              {room.description && <p className="mt-0.5 text-sm text-muted">{room.description}</p>}
              <p className="mt-2 text-ink">
                <span className="text-lg font-semibold">{euro(price)}</span> night · up to {room.capacity}{' '}
                {room.capacity === 1 ? 'guest' : 'guests'}
              </p>
            </div>

            <div className="rounded-xl bg-subtle p-4 text-sm">
              {availability === null ? (
                  <p className="text-muted">Checking availability...</p>
              ) : (
                  <>
                    <p className="font-semibold text-ink">{availabilityText(availability)}</p>
                    {availability.booked.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="text-muted">Already booked:</span>
                          {availability.booked.map((b, i) => (
                              <span key={i} className="rounded-full bg-surface px-2.5 py-0.5 text-xs text-ink">
                                {formatDate(b.check_in)} – {formatDate(b.check_out)}
                              </span>
                          ))}
                        </div>
                    ) : (
                        <p className="text-muted">No bookings yet, every date is free.</p>
                    )}
                  </>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-line">
              <div className="grid grid-cols-2 divide-x divide-line">
                <label className={cell}>
                  <span className={cellLabel}>Check-in</span>
                  <input className={cellInput} type="date" min={today} value={checkIn}
                         onChange={(e) => setCheckIn(e.target.value)} required />
                </label>
                <label className={cell}>
                  <span className={cellLabel}>Check-out</span>
                  <input className={cellInput} type="date" min={checkIn || today} value={checkOut}
                         onChange={(e) => setCheckOut(e.target.value)} required />
                </label>
              </div>
              <label className={`${cell} border-t border-line`}>
                <span className={cellLabel}>Guests (max {room.capacity})</span>
                <input className={cellInput} type="number" min="1" max={room.capacity} value={guests}
                       onChange={(e) => setGuests(e.target.value)} required />
              </label>
            </div>

            {problem && <p className="notice-bad">{problem}</p>}

            <label className="block">
              <span className="field-label">Special requests <span className="font-normal text-muted">(optional)</span></span>
              <textarea className="field" rows={2} maxLength={200} value={request}
                        placeholder="Late arrival, extra pillows..."
                        onChange={(e) => setRequest(e.target.value)} />
              <span className="mt-1 block text-right text-xs text-muted">{request.length}/200</span>
            </label>

            <fieldset className="space-y-2">
              <legend className="field-label">Payment</legend>
              <label className={payOption(payNow)}>
                <input type="radio" name="payment" className="mt-0.5 accent-[var(--accent)]" checked={payNow}
                       onChange={() => setPayNow(true)} />
                <span>
                  <span className="block font-semibold text-ink">Pay now</span>
                  <span className="text-muted">Demo payment, no card details needed</span>
                </span>
              </label>
              <label className={payOption(!payNow)}>
                <input type="radio" name="payment" className="mt-0.5 accent-[var(--accent)]" checked={!payNow}
                       onChange={() => setPayNow(false)} />
                <span>
                  <span className="block font-semibold text-ink">Pay at the hotel</span>
                  <span className="text-muted">Pay when you check in</span>
                </span>
              </label>
            </fieldset>

            {nights > 0 ? (
                <div className="space-y-2 text-ink">
                  <div className="flex justify-between">
                    <span className="underline">{euro(price)} × {nights} {nights === 1 ? 'night' : 'nights'}</span>
                    <span>{euro(total)}</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-3 font-bold">
                    <span>Total</span>
                    <span>{euro(total)}</span>
                  </div>
                </div>
            ) : (
                <p className="text-sm text-muted">Choose your dates to see the total.</p>
            )}

            {error && <p className="notice-bad">{error}</p>}

            <button type="submit" disabled={loading || nights < 1 || problem !== ''} className="btn-primary w-full text-base">
              {loading ? 'Please wait...' : payNow && nights > 0 ? `Reserve and pay ${euro(total)}` : 'Reserve'}
            </button>
            <p className="text-center text-xs text-muted">You can cancel any time from Trips.</p>
          </div>
        </form>
      </div>
  )
}
