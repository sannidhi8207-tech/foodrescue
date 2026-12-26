import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SearchX, Search, X } from 'lucide-react'
import { useFood } from '../context/FoodContext'
import { useAuth } from '../context/AuthContext'
import { useRequestFlow } from '../hooks/useRequestFlow'
import { AREAS, CATEGORIES } from '../data/constants'
import { getAvailability } from '../utils/food'
import { hoursFromNow, toLocalInputValue } from '../utils/format'
import FoodCard, { FoodCardSkeleton } from '../components/FoodCard'
import RequestModal from '../components/RequestModal'
import EmptyState from '../components/EmptyState'

type AvailabilityFilter = 'available' | 'expiring' | 'all'

function ExploreFood() {
  const { donations, isLoading } = useFood()
  const { user } = useAuth()
  const { target, openRequest, closeRequest } = useRequestFlow()

  // One piece of state for each filter
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [area, setArea] = useState('All')
  const [availability, setAvailability] = useState<AvailabilityFilter>('available')

  // Time range: show food whose "available until" time falls between these two times.
  // The Home page links here with ?within=6 to start with a quick range.
  const [params] = useSearchParams()
  const within = Number(params.get('within')) || 0
  const [fromTime, setFromTime] = useState(within ? toLocalInputValue(new Date().toISOString()) : '')
  const [toTime, setToTime] = useState(within ? toLocalInputValue(hoursFromNow(within)) : '')

  const applyQuickRange = (hours: number) => {
    setFromTime(toLocalInputValue(new Date().toISOString()))
    setToTime(toLocalInputValue(hoursFromNow(hours)))
  }

  // useMemo: only re-filter when the data or a filter changes
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return donations.filter((food) => {
      const status = getAvailability(food)

      const matchesSearch =
        query === '' ||
        food.name.toLowerCase().includes(query) ||
        food.description.toLowerCase().includes(query) ||
        food.donorName.toLowerCase().includes(query) ||
        food.area.toLowerCase().includes(query)
      const matchesCategory = category === 'All' || food.category === category
      const matchesArea = area === 'All' || food.area === area
      const matchesAvailability =
        availability === 'all' ||
        (availability === 'available' && (status === 'available' || status === 'expiring')) ||
        (availability === 'expiring' && status === 'expiring')

      const until = new Date(food.availableUntil).getTime()
      const matchesTime =
        (!fromTime || until >= new Date(fromTime).getTime()) &&
        (!toTime || until <= new Date(toTime).getTime())

      return matchesSearch && matchesCategory && matchesArea && matchesAvailability && matchesTime
    })
  }, [donations, search, category, area, availability, fromTime, toTime])

  const hasFilters = search !== '' || category !== 'All' || area !== 'All' || availability !== 'available' || fromTime !== '' || toTime !== ''

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setArea('All')
    setAvailability('available')
    setFromTime('')
    setToTime('')
  }

  const availabilityOptions: { value: AvailabilityFilter; label: string }[] = [
    { value: 'available', label: 'Available now' },
    { value: 'expiring', label: 'Expiring soon' },
    { value: 'all', label: 'Show all' },
  ]

  return (
    <>
      <section className="bg-gradient-to-br from-mahogany to-cherry py-14 text-white">
        <div className="container-page">
          <h1 className="text-4xl font-bold sm:text-5xl">Explore Food</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Browse surplus food shared by donors across Bengaluru and request what you need.
          </p>

          <div className="relative mt-8 max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by food, donor or area..."
              aria-label="Search food donations"
              className="w-full rounded-2xl border-0 bg-white py-4 pl-12 pr-4 text-ink shadow-lift outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-[#f4b6b9]"
            />
          </div>
        </div>
      </section>

      <div className="container-page py-10">
        {/* Filters */}
        <div className="card mb-8 space-y-5 p-5">
          <div>
            <p className="label">Category</p>
            <div className="flex flex-wrap gap-2">
              {['All', ...CATEGORIES].map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                    category === c
                      ? 'border-brick bg-brick text-white'
                      : 'border-line bg-white text-muted hover:border-brick hover:text-brick'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="area-filter" className="label">Location</label>
              <select id="area-filter" value={area} onChange={(e) => setArea(e.target.value)} className="input">
                <option value="All">All of Bengaluru</option>
                {AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="avail-filter" className="label">Availability</label>
              <select
                id="avail-filter"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as AvailabilityFilter)}
                className="input"
              >
                {availabilityOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Time range filter */}
          <div>
            <p className="label">Time range (food available until)</p>
            <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
              <div>
                <label htmlFor="from-time" className="mb-1 block text-xs text-muted">From</label>
                <input id="from-time" type="datetime-local" value={fromTime} onChange={(e) => setFromTime(e.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="to-time" className="mb-1 block text-xs text-muted">To</label>
                <input id="to-time" type="datetime-local" value={toTime} onChange={(e) => setToTime(e.target.value)} className="input" />
              </div>
              <div className="flex flex-wrap gap-2">
                {[2, 6, 12, 24].map((h) => (
                  <button key={h} type="button" onClick={() => applyQuickRange(h)}
                    className="rounded-full border border-line bg-white px-3 py-2 text-xs font-medium text-muted transition hover:border-brick hover:text-brick">
                    Next {h}h
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {isLoading ? 'Loading donations...' : (
              <>Showing <strong className="text-ink">{filtered.length}</strong> of {donations.length} donations</>
            )}
          </p>
          {hasFilters && (
            <button onClick={clearFilters} className="inline-flex items-center gap-1 text-sm font-semibold text-brick hover:underline">
              <X size={14} /> Clear filters
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => <FoodCardSkeleton key={n} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No food found"
            message="Try a different search or clear the filters to see more donations."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <button onClick={clearFilters} className="btn-secondary">Clear filters</button>
                {user?.role === 'donor' && <Link to="/donor" className="btn-primary">Donate Food</Link>}
              </div>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((food) => (
              <FoodCard key={food.id} food={food} onRequest={openRequest} />
            ))}
          </div>
        )}
      </div>

      {target && <RequestModal food={target} onClose={closeRequest} />}
    </>
  )
}

export default ExploreFood
