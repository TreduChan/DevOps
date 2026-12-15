import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import RoomArt from '../components/RoomArt'
import SearchBar, { type SearchValues } from '../components/SearchBar'

const roomTypes = [
  { type: 'single', title: 'Single rooms', text: 'A calm, cosy room for solo travellers.' },
  { type: 'double', title: 'Double rooms', text: 'Room for two, for couples and friends.' },
  { type: 'suite', title: 'Suites', text: 'Extra space and comfort for families.' },
]

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">{icon}</span>
      <div>
        <h3 className="font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-sm text-muted">{children}</p>
      </div>
    </div>
  )
}

const iconProps = { viewBox: '0 0 24 24', className: 'h-6 w-6', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true } as const

function HomeView() {
  const navigate = useNavigate()
  const [search, setSearch] = useState<SearchValues>({ check_in: '', check_out: '', guests: '' })

  const goSearch = () => {
    const params = new URLSearchParams()
    Object.entries(search).forEach(([key, value]) => value && params.set(key, value))
    navigate(`/booking${params.size ? `?${params}` : ''}`)
  }

  return (
    <div className="pb-20">
      {/* hero */}
      <section className="container-page grid items-center gap-10 py-10 md:grid-cols-2 md:py-16">
        <div>
          <p className="mb-4 inline-flex rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent">
            Book in under a minute
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Find a room that feels like home
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Search free rooms for your dates, see the full price up front and manage your stay in one place.
          </p>
          <div className="mt-8">
            <SearchBar value={search} onChange={setSearch} onSubmit={goSearch} />
          </div>
        </div>

        <div className="hidden h-[420px] grid-cols-2 grid-rows-2 gap-3 md:grid lg:h-[500px]">
          <RoomArt type="double" seed="1" className="row-span-2 h-full w-full rounded-3xl" />
          <RoomArt type="suite" seed="2" className="h-full w-full rounded-3xl" />
          <RoomArt type="single" seed="3" className="h-full w-full rounded-3xl" />
        </div>
      </section>

      {/* room types */}
      <section className="container-page py-10">
        <h2 className="text-2xl font-bold tracking-tight text-ink">Rooms for every trip</h2>
        <div className="mt-6 grid gap-8 sm:grid-cols-3">
          {roomTypes.map((r) => (
            <Link key={r.type} to={`/booking?type=${r.type}`} className="group block">
              <div className="overflow-hidden rounded-2xl">
                <RoomArt type={r.type} seed={r.type} className="aspect-[4/3] w-full transition duration-300 group-hover:scale-105" />
              </div>
              <h3 className="mt-3 font-semibold text-ink">{r.title}</h3>
              <p className="text-sm text-muted">{r.text}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* why book here */}
      <section className="container-page py-10">
        <div className="card grid gap-8 p-8 sm:grid-cols-3 sm:p-10">
          <Feature
            title="Free cancellation"
            icon={<svg {...iconProps}><path d="M5 12.5 10 17 19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          >
            Plans changed? Cancel your reservation any time from Trips.
          </Feature>
          <Feature
            title="Pay now or at the hotel"
            icon={<svg {...iconProps}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18" /></svg>}
          >
            You see the full price before you book. No hidden fees.
          </Feature>
          <Feature
            title="Instant confirmation"
            icon={<svg {...iconProps}><path d="M13 3 5 14h6l-1 7 8-11h-6z" strokeLinejoin="round" /></svg>}
          >
            Your room is confirmed right away and can never be double booked.
          </Feature>
        </div>
      </section>
    </div>
  )
}

export default HomeView
