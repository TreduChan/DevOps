import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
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

// Browsing rooms is open to everyone, no login needed
const loadRooms = (s: Search) => api<Room[]>(`/api/rooms?${toParams(s)}`, '')

export default function BookingView() {
    const [params, setParams] = useSearchParams()
    const [search, setSearch] = useState<Search>(() => ({
        check_in: params.get('check_in') ?? '',
        check_out: params.get('check_out') ?? '',
        guests: params.get('guests') ?? '',
        type: params.get('type') ?? '',
    }))
    const [rooms, setRooms] = useState<Room[] | null>(null)
    const [openRoom, setOpenRoom] = useState<Room | null>(null)
    const [error, setError] = useState('')

    // Load the rooms once, with the search from the address bar
    const [firstSearch] = useState(search)
    useEffect(() => {
        loadRooms(firstSearch).then(setRooms).catch((err: Error) => setError(err.message))
    }, [firstSearch])

    const runSearch = async (s: Search) => {
        setSearch(s)
        setParams(toParams(s), { replace: true })
        setError('')
        try {
            setRooms(await loadRooms(s))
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

            {error && <p className="notice-bad">{error}</p>}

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
                        aria-label={`Room ${r.room_number}, ${euro(r.price_per_night)} a night`}
                        onClick={() => setOpenRoom(r)}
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

            {openRoom && (
                <BookingDialog
                    room={openRoom}
                    initial={{ check_in: search.check_in, check_out: search.check_out, guests: search.guests }}
                    onClose={() => setOpenRoom(null)}
                />
            )}
        </div>
    )
}
