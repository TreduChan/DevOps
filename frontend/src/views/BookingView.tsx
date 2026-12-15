import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { api, type Room } from '../api'
import BookingDialog from '../components/BookingDialog'
import RoomArt from '../components/RoomArt'
import SearchBar, { type SearchValues } from '../components/SearchBar'
import { euro, formatRange, nightsBetween, typeLabel } from '../format'

type Search = SearchValues & { type: string }

const types = [
    { value: '', label: 'All rooms' },
    { value: 'single', label: 'Single' },
    { value: 'double', label: 'Double' },
    { value: 'suite', label: 'Suite' },
]

function toParams(s: Search) {
    const p = new URLSearchParams()
    Object.entries(s).forEach(([key, value]) => value && p.set(key, value))
    return p
}

export default function BookingView() {
    const { user } = useAuth()
    const token = user?.token ?? ''
    const navigate = useNavigate()
    const location = useLocation()
    const [params, setParams] = useSearchParams()
    const [search, setSearch] = useState<Search>(() => ({
        check_in: params.get('check_in') ?? '',
        check_out: params.get('check_out') ?? '',
        guests: params.get('guests') ?? '',
        type: params.get('type') ?? '',
    }))
    const [rooms, setRooms] = useState<Room[] | null>(null)
    const [bookingRoom, setBookingRoom] = useState<Room | null>(null)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const loadRooms = useCallback(
        async (s: Search) => {
            setRooms(await api<Room[]>(`/api/rooms?${toParams(s)}`, token))
        },
        [token]
    )

    // Load the rooms once, with the search from the address bar
    const [firstSearch] = useState(search)
    useEffect(() => {
        loadRooms(firstSearch).catch((err: Error) => setError(err.message))
    }, [loadRooms, firstSearch])

    const runSearch = async (s: Search) => {
        setSearch(s)
        setParams(toParams(s), { replace: true })
        setError('')
        setMessage('')
        try {
            await loadRooms(s)
        } catch (err) {
            setError((err as Error).message)
        }
    }

    const hasDates = Boolean(search.check_in && search.check_out)
    const nights = nightsBetween(search.check_in, search.check_out)

    return (
        <div className="container-page space-y-8 py-8 pb-20">
            <div className="mx-auto max-w-3xl">
                <SearchBar
                    value={search}
                    onChange={(v) => setSearch({ ...search, ...v })}
                    onSubmit={() => runSearch(search)}
                />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Room type">
                {types.map((t) => {
                    const active = search.type === t.value
                    return (
                        <button
                            key={t.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => runSearch({ ...search, type: t.value })}
                            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                                active ? 'border-ink bg-ink text-page' : 'border-line bg-surface text-ink hover:border-ink'
                            }`}
                        >
                            {t.label}
                        </button>
                    )
                })}
            </div>

            {!user && (
                <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-subtle px-4 py-3 text-sm text-ink">
                    <span>You can look around freely. Log in when you find a room you want to book.</span>
                    <Link to="/login" state={{ from: location.pathname + location.search }} className="btn-link">Log in</Link>
                </p>
            )}
            {error && <p className="notice-bad">{error}</p>}
            {message && (
                <p className="notice-good flex flex-wrap items-center justify-between gap-2">
                    <span>{message}</span>
                    <Link to="/user" className="underline underline-offset-2">View your trips</Link>
                </p>
            )}

            <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                    {rooms === null
                        ? 'Loading rooms...'
                        : `${rooms.length} ${rooms.length === 1 ? 'room' : 'rooms'} ${hasDates ? 'available' : ''}`}
                </h1>
                {hasDates && <p className="mt-1 text-muted">{formatRange(search.check_in, search.check_out)}</p>}
            </div>

            {rooms !== null && rooms.length === 0 && (
                <div className="card p-10 text-center">
                    <h2 className="text-lg font-semibold text-ink">No rooms match your search</h2>
                    <p className="mt-1 text-muted">Try other dates, fewer guests or another room type.</p>
                </div>
            )}

            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {rooms?.map((r) => (
                    <button
                        key={r.id}
                        type="button"
                        className="group text-left"
                        aria-label={`Book room ${r.room_number}`}
                        onClick={() => {
                            // Browsing is open to everyone, booking needs a login
                            if (!user) {
                                navigate('/login', { state: { from: location.pathname + location.search } })
                                return
                            }
                            setError('')
                            setMessage('')
                            setBookingRoom(r)
                        }}
                    >
                        <div className="overflow-hidden rounded-2xl">
                            <RoomArt type={r.type} seed={r.room_number}
                                     className="aspect-[20/19] w-full transition duration-300 group-hover:scale-105" />
                        </div>
                        <div className="mt-3 flex items-start justify-between gap-2">
                            <h2 className="font-semibold text-ink">Room {r.room_number}</h2>
                            <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-ink">
                                {typeLabel(r.type)}
                            </span>
                        </div>
                        <p className="line-clamp-1 text-sm text-muted">{r.description || `${typeLabel(r.type)} room`}</p>
                        <p className="text-sm text-muted">Up to {r.capacity} {r.capacity === 1 ? 'guest' : 'guests'}</p>
                        <p className="mt-1.5 text-ink">
                            <span className="font-semibold">{euro(r.price_per_night)}</span> night
                            {nights > 0 && (
                                <span className="text-muted"> · <span className="underline">{euro(nights * Number(r.price_per_night))} total</span></span>
                            )}
                        </p>
                    </button>
                ))}
            </div>

            {bookingRoom && (
                <BookingDialog
                    room={bookingRoom}
                    token={token}
                    initial={{ check_in: search.check_in, check_out: search.check_out, guests: search.guests }}
                    onClose={() => setBookingRoom(null)}
                    onBooked={async (msg) => {
                        setBookingRoom(null)
                        setMessage(msg)
                        try {
                            await loadRooms(search)
                        } catch (err) {
                            setError((err as Error).message)
                        }
                    }}
                />
            )}
        </div>
    )
}
