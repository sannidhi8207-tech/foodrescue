import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardList, Clock, Package, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useFood } from '../context/FoodContext'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { useRequestFlow } from '../hooks/useRequestFlow'
import { getAvailability } from '../utils/food'
import FoodCard, { FoodCardSkeleton } from '../components/FoodCard'
import RequestModal from '../components/RequestModal'
import StatCard from '../components/StatCard'

const quickRanges = [
  { hours: 2, label: 'Within 2 hours' },
  { hours: 6, label: 'Within 6 hours' },
  { hours: 12, label: 'Within 12 hours' },
  { hours: 24, label: 'Within 24 hours' },
]

// Home page for RECEIVERS: the food that is available right now.
function ReceiverHome() {
  const { user } = useAuth()
  const { donations, isLoading } = useFood()
  const stats = useDashboardStats(user)
  const { target, openRequest, closeRequest } = useRequestFlow()

  const available = useMemo(
    () =>
      donations.filter((d) => {
        const a = getAvailability(d)
        return a === 'available' || a === 'expiring'
      }),
    [donations],
  )

  if (!user) return null

  return (
    <div className="container-page space-y-10 py-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-mahogany via-mahogany-2 to-cherry p-6 text-white sm:p-10">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brick/30 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="badge bg-white/10 text-[#f4b6b9]">Receiver account</span>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">
            Hi {user.name.split(' ')[0]}, here is the food available near you.
          </h1>
          <p className="mt-3 text-lg text-white/75">
            {available.length} donations can be requested right now. Pick a time range to find food you can collect on time.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/explore" className="btn-primary !px-7"><Search size={18} /> Search all food</Link>
            {quickRanges.map((r) => (
              <Link key={r.hours} to={`/explore?within=${r.hours}`} className="btn-light">
                <Clock size={16} /> {r.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={ClipboardList} label="My requests" value={stats.totalDonations} hint="All time" />
        <StatCard icon={Package} label="Approved" value={stats.activeListings} hint="Ready for pickup" />
        <StatCard icon={CheckCircle2} label="Food received" value={stats.completedRescues} hint="Picked up" />
        <StatCard icon={Clock} label="Pending" value={stats.pendingRequests} hint="Awaiting donor" />
      </section>

      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brick">Available now</p>
            <h2 className="section-title mt-1">Food you can request</h2>
          </div>
          <Link to="/explore" className="btn-secondary">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {isLoading
            ? [1, 2, 3, 4].map((n) => <FoodCardSkeleton key={n} />)
            : available.slice(0, 8).map((food) => <FoodCard key={food.id} food={food} onRequest={openRequest} />)}
        </div>
      </section>

      {target && <RequestModal food={target} onClose={closeRequest} />}
    </div>
  )
}

export default ReceiverHome
