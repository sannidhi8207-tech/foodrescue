import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarClock,
  Clock,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  SearchX,
  ShieldCheck,
  Tag,
  User,
} from 'lucide-react'
import { useFood } from '../context/FoodContext'
import { useAuth } from '../context/AuthContext'
import { useRequestFlow } from '../hooks/useRequestFlow'
import { availabilityLabel, availabilityStyle, getAvailability } from '../utils/food'
import { formatDateTime, formatDate, initials, timeLeft } from '../utils/format'
import FoodCard from '../components/FoodCard'
import FoodImage from '../components/FoodImage'
import RequestModal from '../components/RequestModal'
import EmptyState from '../components/EmptyState'

function FoodDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { donations, getDonationById, isLoading } = useFood()
  const { user } = useAuth()
  const { target, openRequest, closeRequest } = useRequestFlow()

  const food = id ? getDonationById(id) : undefined

  // Similar = same category (or same area), other than this one, still available
  const similar = useMemo(() => {
    if (!food) return []
    return donations
      .filter((d) => {
        const status = getAvailability(d)
        return (
          d.id !== food.id &&
          (status === 'available' || status === 'expiring') &&
          (d.category === food.category || d.area === food.area)
        )
      })
      .slice(0, 3)
  }, [donations, food])

  if (isLoading && !food) {
    return (
      <div className="container-page py-10">
        <div className="grid animate-pulse gap-8 lg:grid-cols-2">
          <div className="aspect-[4/3] rounded-2xl bg-line/60" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 rounded bg-line/60" />
            <div className="h-4 w-full rounded bg-line/60" />
            <div className="h-4 w-5/6 rounded bg-line/60" />
            <div className="h-32 rounded-2xl bg-line/60" />
          </div>
        </div>
      </div>
    )
  }

  if (!food) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={SearchX}
          title="Donation not found"
          message="This donation may have been removed by the donor."
          action={<Link to="/explore" className="btn-primary">Browse other food</Link>}
        />
      </div>
    )
  }

  const availability = getAvailability(food)
  const canRequest = availability === 'available' || availability === 'expiring'
  const isOwner = user?.id === food.donorId
  const percentLeft = Math.round((food.quantity / food.totalQuantity) * 100)

  const info = [
    { icon: Package, label: 'Quantity left', value: `${food.quantity} of ${food.totalQuantity} ${food.unit}` },
    { icon: Tag, label: 'Category', value: food.category },
    { icon: ShieldCheck, label: 'Condition', value: food.condition },
    { icon: CalendarClock, label: 'Available until', value: formatDateTime(food.availableUntil) },
  ]

  return (
    <>
      <div className="container-page py-8">
        <button onClick={() => navigate(-1)} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-brick">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Image */}
          <div className="relative overflow-hidden rounded-3xl shadow-lift">
            <FoodImage src={food.imageUrl} alt={food.name} className="aspect-[4/3] w-full object-cover" />
            <span className={`badge absolute left-4 top-4 shadow ${availabilityStyle[availability]}`}>
              {availabilityLabel[availability]}
            </span>
          </div>

          {/* Info */}
          <div>
            <span className="badge bg-brick/10 text-brick">{food.category}</span>
            <h1 className="mt-3 text-4xl font-bold">{food.name}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <Clock size={16} /> {timeLeft(food.availableUntil)} · Listed {formatDate(food.createdAt)}
            </p>
            <p className="mt-5 leading-relaxed text-muted">{food.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {info.map(({ icon: Icon, label, value }) => (
                <div key={label} className="card flex items-start gap-3 p-4">
                  <Icon size={20} className="mt-0.5 shrink-0 text-brick" />
                  <div>
                    <p className="text-xs text-muted">{label}</p>
                    <p className="text-sm font-semibold">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* quantity bar */}
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs text-muted">
                <span>Remaining</span>
                <span>{percentLeft}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-gradient-to-r from-cherry to-brick transition-all duration-500" style={{ width: `${percentLeft}%` }} />
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white p-4 shadow-card">
              <MapPin className="mt-0.5 shrink-0 text-brick" size={20} />
              <div>
                <p className="text-xs text-muted">Pickup location</p>
                <p className="text-sm font-semibold">{food.location}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {isOwner ? (
                <Link to={`/donate/${food.id}`} className="btn-primary">
                  <Pencil size={16} /> Edit this donation
                </Link>
              ) : (
                <button onClick={() => openRequest(food)} disabled={!canRequest} className="btn-primary !px-8">
                  {canRequest ? 'Request Food' : availabilityLabel[availability]}
                </button>
              )}
              <Link to="/explore" className="btn-secondary">More donations</Link>
            </div>
          </div>
        </div>

        {/* Donor */}
        <section className="card mt-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cherry to-brick font-display text-xl font-bold text-white">
            {initials(food.donorName)}
          </span>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-brick">Donor</p>
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <User size={20} className="text-muted" /> {food.donorName}
            </h2>
          </div>
          <div className="space-y-2 text-sm text-muted">
            <p className="flex items-center gap-2"><Phone size={16} className="text-brick" /> {food.donorPhone}</p>
            <p className="flex items-center gap-2"><Mail size={16} className="text-brick" /> {food.donorEmail}</p>
          </div>
        </section>

        {/* Similar */}
        {similar.length > 0 && (
          <section className="mt-14">
            <h2 className="section-title !text-3xl">Similar donations</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((d) => (
                <FoodCard key={d.id} food={d} onRequest={openRequest} />
              ))}
            </div>
          </section>
        )}
      </div>

      {target && <RequestModal food={target} onClose={closeRequest} />}
    </>
  )
}

export default FoodDetails
