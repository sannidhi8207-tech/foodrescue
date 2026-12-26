import { Link } from 'react-router-dom'
import { Clock, MapPin, Package, User } from 'lucide-react'
import type { FoodDonation } from '../types'
import { availabilityLabel, availabilityStyle, getAvailability } from '../utils/food'
import { timeLeft } from '../utils/format'
import FoodImage from './FoodImage'

interface FoodCardProps {
  food: FoodDonation
  onRequest: (food: FoodDonation) => void
}

// One food donation shown as a card. Props = the data passed in from the parent.
function FoodCard({ food, onRequest }: FoodCardProps) {
  const availability = getAvailability(food)
  const canRequest = availability === 'available' || availability === 'expiring'

  return (
    <article className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-lift">
      <Link to={`/food/${food.id}`} className="relative block aspect-[4/3] overflow-hidden">
        <FoodImage
          src={food.imageUrl}
          alt={food.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="badge absolute left-3 top-3 bg-white/95 text-cherry shadow">{food.category}</span>
        <span className={`badge absolute right-3 top-3 shadow ${availabilityStyle[availability]}`}>
          {availabilityLabel[availability]}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/food/${food.id}`}>
          <h3 className="text-xl font-bold leading-snug transition group-hover:text-brick">{food.name}</h3>
        </Link>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <User size={14} /> {food.donorName}
        </p>

        <ul className="mt-4 space-y-2 text-sm text-muted">
          <li className="flex items-center gap-2">
            <Package size={16} className="shrink-0 text-brick" />
            <span>
              <strong className="text-ink">{food.quantity}</strong> {food.unit} available
            </span>
          </li>
          <li className="flex items-center gap-2">
            <MapPin size={16} className="shrink-0 text-brick" /> {food.area}, Bengaluru
          </li>
          <li className="flex items-center gap-2">
            <Clock size={16} className="shrink-0 text-brick" /> {timeLeft(food.availableUntil)}
          </li>
        </ul>

        <div className="mt-5 flex gap-3 pt-1">
          <Link to={`/food/${food.id}`} className="btn-secondary flex-1 !px-3">
            Details
          </Link>
          <button
            onClick={() => onRequest(food)}
            disabled={!canRequest}
            className="btn-primary flex-1 !px-3"
          >
            {canRequest ? 'Request Food' : availabilityLabel[availability]}
          </button>
        </div>
      </div>
    </article>
  )
}

// Grey placeholder shown while data is "loading"
export function FoodCardSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden">
      <div className="aspect-[4/3] bg-line/60" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 rounded bg-line/60" />
        <div className="h-4 w-1/2 rounded bg-line/60" />
        <div className="h-4 w-2/3 rounded bg-line/60" />
        <div className="h-10 rounded-xl bg-line/60" />
      </div>
    </div>
  )
}

export default FoodCard
