import { startTransition, useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { api } from '../api'
import RoomArt from '../components/RoomArt'
import { euro, formatRange, nightsBetween, todayISO, typeLabel } from '../format'

type Reservation = {
    id: number
    check_in: string
    check_out: string
    status: string
    guests: number
    special_request: string | null
    total_price: string | number
    paid: number | boolean
    room_number: string
    type: string
}

function TripCard({ trip, onCancel }: { trip: Reservation; onCancel?: () => void }) {
    const nights = nightsBetween(trip.check_in, trip.check_out)
    return (
        <article className="card flex flex-col gap-4 p-4 sm:flex-row">
            <RoomArt type={trip.type} seed={trip.room_number} className="aspect-[4/3] w-full shrink-0 rounded-xl sm:w-44" />
            <div className="flex flex-1 flex-col">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                        <h3 className="font-semibold text-ink">Room {trip.room_number} · {typeLabel(trip.type)}</h3>
                        <p className="text-sm text-muted">{formatRange(trip.check_in, trip.check_out)}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${trip.paid ? 'bg-good-soft text-good' : 'bg-subtle text-ink'}`}>
                        {trip.paid ? 'Paid' : 'Pay at hotel'}
                    </span>
                </div>
                <p className="mt-2 text-sm text-ink">
                    {nights} {nights === 1 ? 'night' : 'nights'} · {trip.guests} {trip.guests === 1 ? 'guest' : 'guests'} ·{' '}
                    <span className="font-semibold">{euro(trip.total_price)}</span>
                </p>
                {trip.special_request && <p className="mt-1 text-sm italic text-muted">“{trip.special_request}”</p>}
                {onCancel && (
                    <div className="mt-auto pt-3 sm:text-right">
                        <button type="button" onClick={onCancel} className="text-sm font-semibold text-bad underline underline-offset-2">
                            Cancel reservation
                        </button>
                    </div>
                )}
            </div>
        </article>
    )
}

export default function UserView() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const token = user?.token ?? ''
    const [reservations, setReservations] = useState<Reservation[] | null>(null)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const loadReservations = useCallback(async () => {
        setReservations(await api<Reservation[]>('/api/bookings/mine', token))
    }, [token])

    useEffect(() => {
        loadReservations().catch((err: Error) => setError(err.message))
    }, [loadReservations])

    const cancel = async (reservation: Reservation) => {
        if (!window.confirm(`Cancel your reservation for room ${reservation.room_number}?`)) return
        setError('')
        setMessage('')
        try {
            await api(`/api/bookings/${reservation.id}/cancel`, token, { method: 'PATCH' })
            setMessage('Reservation cancelled')
            await loadReservations()
        } catch (err) {
            setError((err as Error).message)
        }
    }

    const today = todayISO()
    const byDate = [...(reservations ?? [])].sort((a, b) => a.check_in.localeCompare(b.check_in))
    const upcoming = byDate.filter((r) => r.check_out >= today)
    const past = byDate.filter((r) => r.check_out < today).reverse()

    return (
        <div className="container-page py-10 pb-20">
            <h1 className="text-3xl font-bold tracking-tight text-ink">Trips</h1>

            <div className="mt-8 grid gap-10 lg:grid-cols-[300px_1fr]">
                <aside className="card h-fit p-6 text-center shadow-[0_6px_20px_rgba(0,0,0,0.06)]">
                    <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-ink text-3xl font-bold text-page">
                        {user?.name.charAt(0).toUpperCase()}
                    </span>
                    <h2 className="mt-4 text-xl font-bold text-ink">{user?.name}</h2>
                    <p className="text-sm text-muted">{user?.email}</p>
                    <span className="mt-2 inline-block rounded-full bg-subtle px-3 py-1 text-xs font-medium capitalize text-ink">
                        {user?.role}
                    </span>
                    <button onClick={() => startTransition(() => { logout(); navigate('/', { replace: true }) })} className="btn-secondary mt-6 w-full">Log out</button>
                </aside>

                <div className="space-y-8">
                    {error && <p className="notice-bad">{error}</p>}
                    {message && <p className="notice-good">{message}</p>}

                    {reservations === null ? (
                        <p className="text-muted">Loading your trips...</p>
                    ) : reservations.length === 0 ? (
                        <div className="card p-8">
                            <h2 className="text-xl font-semibold text-ink">No trips booked... yet!</h2>
                            <p className="mt-1 text-muted">Time to dust off your bags and start planning your next stay.</p>
                            <Link to="/booking" className="btn-secondary mt-5">Start searching</Link>
                        </div>
                    ) : (
                        <>
                            <section>
                                <h2 className="mb-4 text-xl font-semibold text-ink">Upcoming</h2>
                                {upcoming.length === 0 ? (
                                    <p className="text-muted">No upcoming trips.</p>
                                ) : (
                                    <div className="space-y-4">
                                        {upcoming.map((r) => <TripCard key={r.id} trip={r} onCancel={() => cancel(r)} />)}
                                    </div>
                                )}
                            </section>
                            {past.length > 0 && (
                                <section>
                                    <h2 className="mb-4 text-xl font-semibold text-ink">Past trips</h2>
                                    <div className="space-y-4 opacity-80">
                                        {past.map((r) => <TripCard key={r.id} trip={r} />)}
                                    </div>
                                </section>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
