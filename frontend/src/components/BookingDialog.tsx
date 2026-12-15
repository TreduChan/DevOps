import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Room } from '../api'
import { availabilityText, findProblem, loadAvailability, type Availability } from '../booking'
import { euro, formatDate, nightsBetween, todayISO, typeLabel } from '../format'
import RoomArt from './RoomArt'

type Props = {
  room: Room
  initial: { check_in: string; check_out: string; guests: string }
  onClose: () => void
}

// Room details: pick dates and guests and see the price. Open to everyone;
// "Reserve" goes to the checkout page, which asks for a login only when needed.
export default function BookingDialog({ room, initial, onClose }: Props) {
  const navigate = useNavigate()
  const [checkIn, setCheckIn] = useState(initial.check_in)
  const [checkOut, setCheckOut] = useState(initial.check_out)
  const [guests, setGuests] = useState(initial.guests || '1')
  const [availability, setAvailability] = useState<Availability | null>(null)

  useEffect(() => {
    loadAvailability(room.id).then(setAvailability).catch(() => setAvailability(null))
  }, [room.id])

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
  const tooManyGuests = Number(guests) > room.capacity

  const reserve = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const params = new URLSearchParams({ check_in: checkIn, check_out: checkOut, guests })
    navigate(`/book/${room.id}?${params}`)
  }

  const cell = 'flex flex-col px-4 py-2.5'
  const cellLabel = 'text-[11px] font-bold uppercase tracking-wide text-ink'
  const cellInput = 'w-full bg-transparent text-sm text-ink outline-none'

  return (
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
        <form
            onSubmit={reserve}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Room ${room.room_number}`}
            className="max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl"
        >
          <div className="relative">
            <RoomArt type={room.type} seed={room.room_number} className="h-52 w-full" />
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
              <p className="mt-1 text-sm text-muted">Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}</p>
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

            <div className="card space-y-4 p-5 shadow-[0_6px_16px_rgba(0,0,0,0.08)]">
              <p className="text-ink">
                <span className="text-2xl font-semibold">{euro(price)}</span> night
              </p>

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
              {tooManyGuests && <p className="notice-bad">This room fits up to {room.capacity} guests</p>}

              <button type="submit" disabled={nights < 1 || problem !== '' || tooManyGuests} className="btn-primary w-full text-base">
                {nights < 1 ? 'Choose your dates' : 'Reserve'}
              </button>
              {nights > 0 && <p className="text-center text-sm text-muted">You won't be charged yet</p>}

              {nights > 0 && (
                  <div className="space-y-3 text-ink">
                    <div className="flex justify-between">
                      <span className="underline">{euro(price)} × {nights} {nights === 1 ? 'night' : 'nights'}</span>
                      <span>{euro(total)}</span>
                    </div>
                    <div className="flex justify-between border-t border-line pt-3 font-bold">
                      <span>Total</span>
                      <span>{euro(total)}</span>
                    </div>
                  </div>
              )}
            </div>
          </div>
        </form>
      </div>
  )
}
