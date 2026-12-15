import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { api, type Room } from '../api'
import AuthForm from '../components/AuthForm'
import RoomArt from '../components/RoomArt'
import { findProblem, loadAvailability, type Availability } from '../booking'
import { euro, formatRange, nightsBetween, todayISO, typeLabel } from '../format'

// Checkout: anyone can get here and see the price. A login is only asked
// for in step 2, right before the booking is confirmed.

function Step({ number, title, open, done, summary, onEdit, children }: {
    number: number
    title: string
    open: boolean
    done?: boolean
    summary?: ReactNode
    onEdit?: () => void
    children?: ReactNode
}) {
    return (
        <section className={`card ${open ? 'p-6 shadow-[0_6px_20px_rgba(0,0,0,0.08)] sm:p-8' : 'px-6 py-5 sm:px-8'}`}>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className={`font-semibold ${open ? 'text-xl text-ink' : 'text-lg'} ${!open && !done ? 'text-muted' : 'text-ink'}`}>
                        {number}. {title}
                    </h2>
                    {!open && done && summary && <div className="mt-1 text-sm text-muted">{summary}</div>}
                </div>
                {!open && done && onEdit && (
                    <button type="button" onClick={onEdit} className="rounded-lg bg-subtle px-4 py-2 text-sm font-semibold text-ink hover:bg-line">
                        Change
                    </button>
                )}
            </div>
            {open && <div className="mt-5">{children}</div>}
        </section>
    )
}

function PayOption({ checked, onChange, title, text }: { checked: boolean; onChange: () => void; title: string; text: string }) {
    return (
        <label className="flex cursor-pointer items-center justify-between gap-4 border-b border-line py-4 last:border-b-0">
            <span>
                <span className="block text-ink">{title}</span>
                <span className="text-sm text-muted">{text}</span>
            </span>
            <input type="radio" name="payment" checked={checked} onChange={onChange}
                   className="h-6 w-6 shrink-0 accent-[var(--ink)]" />
        </label>
    )
}

export default function CheckoutView() {
    const { roomId } = useParams()
    const [params, setParams] = useSearchParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [room, setRoom] = useState<Room | null | undefined>(undefined) // undefined = loading, null = not found
    const [availability, setAvailability] = useState<Availability | null>(null)
    const [checkIn, setCheckIn] = useState(params.get('check_in') ?? '')
    const [checkOut, setCheckOut] = useState(params.get('check_out') ?? '')
    const [guests, setGuests] = useState(params.get('guests') || '1')
    const [editing, setEditing] = useState<'dates' | 'guests' | null>(() =>
        nightsBetween(params.get('check_in') ?? '', params.get('check_out') ?? '') < 1 ? 'dates' : null
    )
    const [payNow, setPayNow] = useState(true)
    const [step, setStep] = useState(1)
    const [request, setRequest] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [booked, setBooked] = useState(false)

    useEffect(() => {
        api<Room[]>('/api/rooms', '')
            .then((rooms) => setRoom(rooms.find((r) => String(r.id) === roomId) ?? null))
            .catch(() => setRoom(null))
        loadAvailability(roomId ?? '').then(setAvailability).catch(() => setAvailability(null))
    }, [roomId])

    // Keep the address bar in step with the chosen dates and guests
    const update = (next: { check_in?: string; check_out?: string; guests?: string }) => {
        const values = { check_in: checkIn, check_out: checkOut, guests, ...next }
        if (next.check_in !== undefined) setCheckIn(next.check_in)
        if (next.check_out !== undefined) setCheckOut(next.check_out)
        if (next.guests !== undefined) setGuests(next.guests)
        setParams(new URLSearchParams(values), { replace: true })
    }

    if (room === undefined) return <p className="container-page py-16 text-muted">Loading...</p>
    if (room === null) {
        return (
            <div className="container-page py-16">
                <h1 className="text-2xl font-bold text-ink">Room not found</h1>
                <Link to="/booking" className="btn-secondary mt-6">Back to rooms</Link>
            </div>
        )
    }

    const today = todayISO()
    const price = Number(room.price_per_night)
    const nights = nightsBetween(checkIn, checkOut)
    const total = nights * price
    const problem =
        findProblem(availability, checkIn, checkOut) ||
        (Number(guests) > room.capacity ? `This room fits up to ${room.capacity} guests` : '') ||
        (Number(guests) < 1 ? 'Add at least 1 guest' : '')
    const ready = nights > 0 && !problem

    // Logged in during step 2? Then go straight on to step 3.
    const current = step === 2 && user ? 3 : step

    const confirm = async () => {
        if (!user) return
        setError('')
        setLoading(true)
        try {
            await api('/api/bookings', user.token, {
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
            setBooked(true)
            window.scrollTo({ top: 0 })
        } catch (err) {
            setError((err as Error).message)
        } finally {
            setLoading(false)
        }
    }

    if (booked) {
        return (
            <div className="container-page flex justify-center py-16 pb-24">
                <div className="card w-full max-w-lg overflow-hidden text-center shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
                    <RoomArt type={room.type} seed={room.room_number} className="h-48 w-full" />
                    <div className="p-8">
                        <span className="relative mx-auto -mt-16 flex h-14 w-14 items-center justify-center rounded-full border-4 border-surface bg-good text-white">
                            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                                <path d="M5 12.5 10 17 19 7" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>
                        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">You're booked!</h1>
                        <p className="mt-2 text-muted">
                            Room {room.room_number} · {typeLabel(room.type)} · {formatRange(checkIn, checkOut)}
                        </p>
                        <p className="mt-1 text-ink">
                            {payNow ? `Paid ${euro(total)}` : `${euro(total)} to pay at the hotel`}
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <Link to="/user" className="btn-primary">View your trips</Link>
                            <Link to="/booking" className="btn-secondary">Find another room</Link>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    const row = 'flex items-start justify-between gap-4 border-b border-line py-5'
    const changeBtn = 'rounded-lg bg-subtle px-4 py-2 text-sm font-semibold text-ink hover:bg-line'

    return (
        <div className="container-page py-8 pb-24">
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={() => navigate(`/booking?${new URLSearchParams({ check_in: checkIn, check_out: checkOut, guests })}`)}
                    aria-label="Back to rooms"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-subtle text-ink hover:bg-line"
                >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
                <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Confirm and book</h1>
            </div>

            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_420px] lg:gap-16">
                {/* summary card */}
                <aside className="card p-6 lg:sticky lg:top-28 lg:order-2">
                    <div className="flex gap-4 border-b border-line pb-5">
                        <RoomArt type={room.type} seed={room.room_number} className="h-24 w-28 shrink-0 rounded-xl" />
                        <div>
                            <h2 className="text-lg font-semibold leading-snug text-ink">Room {room.room_number} · {typeLabel(room.type)}</h2>
                            {room.description && <p className="mt-1 text-sm text-muted">{room.description}</p>}
                        </div>
                    </div>

                    <div className="border-b border-line py-5">
                        <p className="font-semibold text-ink">Free cancellation</p>
                        <p className="text-sm text-muted">Cancel any time from Trips, at no cost.</p>
                    </div>

                    <div className={row}>
                        <div className="flex-1">
                            <p className="font-semibold text-ink">Dates</p>
                            {editing === 'dates' ? (
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    <label className="text-xs text-muted">Check-in
                                        <input className="field mt-1 px-3 py-2 text-sm" type="date" min={today} value={checkIn}
                                               onChange={(e) => update({ check_in: e.target.value })} />
                                    </label>
                                    <label className="text-xs text-muted">Check-out
                                        <input className="field mt-1 px-3 py-2 text-sm" type="date" min={checkIn || today} value={checkOut}
                                               onChange={(e) => update({ check_out: e.target.value })} />
                                    </label>
                                </div>
                            ) : (
                                <p className="text-muted">{nights > 0 ? formatRange(checkIn, checkOut) : 'Add your dates'}</p>
                            )}
                        </div>
                        <button type="button" className={changeBtn} onClick={() => setEditing(editing === 'dates' ? null : 'dates')}>
                            {editing === 'dates' ? 'Done' : 'Change'}
                        </button>
                    </div>

                    <div className={row}>
                        <div className="flex-1">
                            <p className="font-semibold text-ink">Guests</p>
                            {editing === 'guests' ? (
                                <input className="field mt-2 w-28 px-3 py-2 text-sm" type="number" min="1" max={room.capacity} value={guests}
                                       onChange={(e) => update({ guests: e.target.value })} aria-label="Guests" />
                            ) : (
                                <p className="text-muted">{guests} {guests === '1' ? 'guest' : 'guests'} <span className="text-xs">(max {room.capacity})</span></p>
                            )}
                        </div>
                        <button type="button" className={changeBtn} onClick={() => setEditing(editing === 'guests' ? null : 'guests')}>
                            {editing === 'guests' ? 'Done' : 'Change'}
                        </button>
                    </div>

                    {problem && <p className="notice-bad mt-5">{problem}</p>}

                    <div className="space-y-3 border-b border-line py-5 text-ink">
                        <p className="font-semibold">Price details</p>
                        {nights > 0 ? (
                            <div className="flex justify-between">
                                <span>{nights} {nights === 1 ? 'night' : 'nights'} × {euro(price)}</span>
                                <span>{euro(total)}</span>
                            </div>
                        ) : (
                            <p className="text-sm text-muted">{euro(price)} a night. Add your dates to see the total.</p>
                        )}
                    </div>

                    <div className="space-y-2 pt-5 text-ink">
                        <div className="flex justify-between font-semibold">
                            <span>Total</span>
                            <span>{euro(total)}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                            <span>Due today</span>
                            <span>{euro(payNow ? total : 0)}</span>
                        </div>
                        {!payNow && (
                            <div className="flex justify-between text-muted">
                                <span>Pay at check-in</span>
                                <span>{euro(total)}</span>
                            </div>
                        )}
                    </div>
                </aside>

                {/* steps */}
                <div className="space-y-5 lg:order-1">
                    <Step
                        number={1}
                        title="Choose when to pay"
                        open={current === 1}
                        done={current > 1}
                        summary={payNow ? `Pay ${euro(total)} now` : 'Pay at the hotel'}
                        onEdit={() => setStep(1)}
                    >
                        <PayOption checked={payNow} onChange={() => setPayNow(true)}
                                   title={`Pay ${euro(total)} now`}
                                   text="Demo payment, no card details needed." />
                        <PayOption checked={!payNow} onChange={() => setPayNow(false)}
                                   title={`Pay ${euro(0)} now`}
                                   text={`Pay ${euro(total)} at the hotel when you check in.`} />
                        <div className="mt-6 flex justify-end">
                            <button type="button" className="rounded-xl bg-ink px-8 py-3 font-semibold text-page transition hover:opacity-90"
                                    onClick={() => setStep(2)}>
                                Next
                            </button>
                        </div>
                    </Step>

                    <Step
                        number={2}
                        title={user ? 'Your account' : 'Log in or sign up'}
                        open={current === 2}
                        done={current > 2 || (current !== 2 && Boolean(user))}
                        summary={user && `Booking as ${user.name} (${user.email})`}
                    >
                        <p className="mb-5 text-sm text-muted">Log in or create an account to finish your booking. Your dates and price are kept.</p>
                        <AuthForm submitLabel="Continue" />
                    </Step>

                    <Step number={3} title="Review and confirm" open={current === 3}>
                        <label className="block">
                            <span className="field-label">Special requests <span className="font-normal text-muted">(optional)</span></span>
                            <textarea className="field" rows={3} maxLength={200} value={request}
                                      placeholder="Late arrival, extra pillows..."
                                      onChange={(e) => setRequest(e.target.value)} />
                            <span className="mt-1 block text-right text-xs text-muted">{request.length}/200</span>
                        </label>

                        <p className="mt-4 text-sm text-muted">
                            By confirming, you book Room {room.room_number}
                            {nights > 0 ? ` for ${formatRange(checkIn, checkOut)}` : ''}. You can cancel any time from Trips.
                        </p>

                        {error && <p className="notice-bad mt-4">{error}</p>}

                        <button type="button" className="btn-primary mt-6 w-full text-base sm:w-auto sm:px-10"
                                disabled={!ready || loading || !user} onClick={confirm}>
                            {loading ? 'Please wait...' : !ready ? 'Check your dates' : payNow ? `Confirm and pay ${euro(total)}` : 'Confirm booking'}
                        </button>
                    </Step>
                </div>
            </div>
        </div>
    )
}
