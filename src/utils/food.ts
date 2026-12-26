import type { FoodDonation, RequestStatus } from '../types'
import { isExpired } from './format'

export type Availability = 'available' | 'expiring' | 'out' | 'expired'

// Works out what to show for a donation: still available? running out of time?
export function getAvailability(food: FoodDonation): Availability {
  if (isExpired(food.availableUntil)) return 'expired'
  if (food.quantity <= 0) return 'out'
  const hoursLeft = (new Date(food.availableUntil).getTime() - Date.now()) / 3600000
  return hoursLeft <= 6 ? 'expiring' : 'available'
}

export const availabilityLabel: Record<Availability, string> = {
  available: 'Available',
  expiring: 'Expiring soon',
  out: 'Fully requested',
  expired: 'Expired',
}

export const availabilityStyle: Record<Availability, string> = {
  available: 'bg-emerald-50 text-emerald-700',
  expiring: 'bg-amber-50 text-amber-700',
  out: 'bg-stone-100 text-stone-600',
  expired: 'bg-red-50 text-red-700',
}

export const requestStatusStyle: Record<RequestStatus, string> = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-sky-50 text-sky-700',
  completed: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
  cancelled: 'bg-stone-100 text-stone-600',
}
