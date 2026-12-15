import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth } from '../AuthContext'
import { api, type Room } from '../api'
import RoomArt from '../components/RoomArt'
import { euro, formatDate, formatRange, typeLabel } from '../format'

type Booking = {
    id: number
    check_in: string
    check_out: string
    status: string
    guests: number
    special_request: string | null
    total_price: string | number
    paid: number | boolean
    user_name: string
    user_email: string
    room_number: string
}

const emptyForm = { room_number: '', type: 'single', price_per_night: '', capacity: '', description: '', available_from: '', available_until: '' }

const th = 'px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted'
const td = 'px-4 py-3 align-middle'

function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="card p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-ink">{value}</p>
        </div>
    )
}

export default function AdminView() {
    const { user } = useAuth()
    const token = user?.token ?? ''
    const [rooms, setRooms] = useState<Room[]>([])
    const [bookings, setBookings] = useState<Booking[]>([])
    const [form, setForm] = useState(emptyForm)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const load = useCallback(async () => {
        try {
            setRooms(await api<Room[]>('/api/rooms', token))
            setBookings(await api<Booking[]>('/api/admin/bookings', token))
        } catch (err) {
            setError((err as Error).message)
        }
    }, [token])

    useEffect(() => {
        load()
    }, [load])

    const change = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm({ ...form, [e.target.name]: e.target.value })

    const reset = () => {
        setEditingId(null)
        setForm(emptyForm)
    }

    const startEdit = (r: Room) => {
        setEditingId(r.id)
        setForm({
            room_number: r.room_number,
            type: r.type,
            price_per_night: String(r.price_per_night),
            capacity: String(r.capacity),
            description: r.description ?? '',
            available_from: r.available_from ?? '',
            available_until: r.available_until ?? '',
        })
        setError('')
        setMessage('')
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const save = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setMessage('')
        try {
            await api(editingId ? `/api/admin/rooms/${editingId}` : '/api/admin/rooms', token, {
                method: editingId ? 'PUT' : 'POST',
                body: form,
            })
            setMessage(editingId ? 'Room updated' : 'Room added')
            reset()
            load()
        } catch (err) {
            setError((err as Error).message)
        }
    }

    const remove = async (r: Room) => {
        if (!window.confirm(`Delete room ${r.room_number}?`)) return
        setError('')
        setMessage('')
        try {
            await api(`/api/admin/rooms/${r.id}`, token, { method: 'DELETE' })
            setMessage('Room deleted')
            load()
        } catch (err) {
            setError((err as Error).message)
        }
    }

    const cancelBooking = async (b: Booking) => {
        if (!window.confirm(`Cancel booking #${b.id}?`)) return
        setError('')
        setMessage('')
        try {
            await api(`/api/bookings/${b.id}/cancel`, token, { method: 'PATCH' })
            setMessage('Booking cancelled')
            load()
        } catch (err) {
            setError((err as Error).message)
        }
    }

    const revenue = bookings.reduce((sum, b) => sum + Number(b.total_price), 0)

    return (
        <div className="container-page space-y-8 py-10 pb-20">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-ink">Admin</h1>
                <p className="mt-1 text-muted">Manage rooms and see every booking.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <Stat label="Rooms" value={rooms.length} />
                <Stat label="Bookings" value={bookings.length} />
                <Stat label="Booked revenue" value={euro(revenue)} />
            </div>

            {error && <p className="notice-bad">{error}</p>}
            {message && <p className="notice-good">{message}</p>}

            <section className="card p-6">
                <h2 className="mb-5 text-lg font-semibold text-ink">{editingId ? 'Edit room' : 'Add a room'}</h2>
                <form onSubmit={save} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label>
                        <span className="field-label">Room number</span>
                        <input className="field" name="room_number" placeholder="e.g. 101" value={form.room_number} onChange={change} required />
                    </label>
                    <label>
                        <span className="field-label">Type</span>
                        <select className="field" name="type" value={form.type} onChange={change}>
                            <option value="single">Single</option>
                            <option value="double">Double</option>
                            <option value="suite">Suite</option>
                        </select>
                    </label>
                    <label>
                        <span className="field-label">Price per night (€)</span>
                        <input className="field" name="price_per_night" type="number" min="0.01" step="0.01" placeholder="89" value={form.price_per_night} onChange={change} required />
                    </label>
                    <label>
                        <span className="field-label">Guests</span>
                        <input className="field" name="capacity" type="number" min="1" step="1" placeholder="2" value={form.capacity} onChange={change} required />
                    </label>
                    <label className="sm:col-span-2 lg:col-span-4">
                        <span className="field-label">Description <span className="font-normal text-muted">(optional)</span></span>
                        <input className="field" name="description" placeholder="Double room with a canal view" value={form.description} onChange={change} />
                    </label>
                    <label className="lg:col-span-2">
                        <span className="field-label">Available from <span className="font-normal text-muted">(first check-in)</span></span>
                        <input className="field" name="available_from" type="date" value={form.available_from} onChange={change} />
                    </label>
                    <label className="lg:col-span-2">
                        <span className="field-label">Available until <span className="font-normal text-muted">(last check-out)</span></span>
                        <input className="field" name="available_until" type="date" min={form.available_from || undefined} value={form.available_until} onChange={change} />
                    </label>
                    <div className="flex gap-3 sm:col-span-2 lg:col-span-4">
                        <button className="btn-primary" type="submit">{editingId ? 'Save changes' : 'Add room'}</button>
                        {editingId && <button type="button" onClick={reset} className="btn-secondary">Cancel edit</button>}
                    </div>
                </form>
            </section>

            <section className="card overflow-hidden">
                <h2 className="px-6 pb-2 pt-6 text-lg font-semibold text-ink">Rooms</h2>
                {rooms.length === 0 ? (
                    <p className="px-6 pb-6 text-muted">No rooms yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-ink">
                            <thead>
                            <tr>
                                <th className={th}>Room</th><th className={th}>Price</th><th className={th}>Guests</th>
                                <th className={th}>Available</th><th className={th}><span className="sr-only">Actions</span></th>
                            </tr>
                            </thead>
                            <tbody>
                            {rooms.map((r) => (
                                <tr key={r.id} className={`border-t border-line ${editingId === r.id ? 'bg-accent-soft' : ''}`}>
                                    <td className={td}>
                                        <div className="flex items-center gap-3">
                                            <RoomArt type={r.type} seed={r.room_number} className="h-12 w-16 shrink-0 rounded-lg" />
                                            <div>
                                                <p className="font-semibold">Room {r.room_number} · {typeLabel(r.type)}</p>
                                                <p className="line-clamp-1 text-muted">{r.description}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className={td}>{euro(r.price_per_night)}</td>
                                    <td className={td}>{r.capacity}</td>
                                    <td className={`${td} whitespace-nowrap`}>
                                        {r.available_from || r.available_until
                                            ? `${r.available_from ? formatDate(r.available_from) : 'Any'} – ${r.available_until ? formatDate(r.available_until) : 'any'}`
                                            : 'Always'}
                                    </td>
                                    <td className={`${td} whitespace-nowrap text-right`}>
                                        <button className="rounded-lg px-3 py-1.5 font-semibold hover:bg-subtle" onClick={() => startEdit(r)}>Edit</button>
                                        <button className="rounded-lg px-3 py-1.5 font-semibold text-bad hover:bg-bad-soft" onClick={() => remove(r)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="card overflow-hidden">
                <h2 className="px-6 pb-2 pt-6 text-lg font-semibold text-ink">All bookings</h2>
                {bookings.length === 0 ? (
                    <p className="px-6 pb-6 text-muted">No bookings yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-ink">
                            <thead>
                            <tr>
                                <th className={th}>#</th><th className={th}>Guest</th><th className={th}>Room</th>
                                <th className={th}>Dates</th><th className={th}>Guests</th><th className={th}>Total</th>
                                <th className={th}>Payment</th><th className={th}>Request</th><th className={th}><span className="sr-only">Actions</span></th>
                            </tr>
                            </thead>
                            <tbody>
                            {bookings.map((b) => (
                                <tr key={b.id} className="border-t border-line">
                                    <td className={`${td} text-muted`}>{b.id}</td>
                                    <td className={td}>
                                        <p className="font-semibold">{b.user_name}</p>
                                        <p className="text-muted">{b.user_email}</p>
                                    </td>
                                    <td className={td}>{b.room_number}</td>
                                    <td className={`${td} whitespace-nowrap`}>{formatRange(b.check_in, b.check_out)}</td>
                                    <td className={td}>{b.guests}</td>
                                    <td className={`${td} font-semibold`}>{euro(b.total_price)}</td>
                                    <td className={td}>
                                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${b.paid ? 'bg-good-soft text-good' : 'bg-subtle text-ink'}`}>
                                            {b.paid ? 'Paid' : 'At hotel'}
                                        </span>
                                    </td>
                                    <td className={`${td} max-w-48 truncate text-muted`}>{b.special_request}</td>
                                    <td className={`${td} text-right`}>
                                        {b.status === 'confirmed' && (
                                            <button className="whitespace-nowrap rounded-lg px-3 py-1.5 font-semibold text-bad hover:bg-bad-soft" onClick={() => cancelBooking(b)}>
                                                Cancel
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    )
}
