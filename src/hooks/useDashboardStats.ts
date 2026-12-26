import { useMemo } from 'react'
import type { DashboardStats, User } from '../types'
import { useFood } from '../context/FoodContext'
import { isExpired } from '../utils/format'

// Calculates the 4 dashboard numbers for the logged-in user.
// useMemo means the maths only re-runs when the data actually changes.
export function useDashboardStats(user: User | null): DashboardStats {
  const { donations, requests } = useFood()

  return useMemo(() => {
    if (!user) {
      return { totalDonations: 0, activeListings: 0, completedRescues: 0, pendingRequests: 0 }
    }

    if (user.role === 'donor') {
      const mine = donations.filter((d) => d.donorId === user.id)
      const myRequests = requests.filter((r) => r.donorId === user.id)
      return {
        totalDonations: mine.length,
        activeListings: mine.filter((d) => d.quantity > 0 && !isExpired(d.availableUntil)).length,
        completedRescues: myRequests.filter((r) => r.status === 'completed').length,
        pendingRequests: myRequests.filter((r) => r.status === 'pending').length,
      }
    }

    // receiver: stats about their own requests
    const mine = requests.filter((r) => r.requesterId === user.id)
    return {
      totalDonations: mine.length, // shown as "Total Requests" for receivers
      activeListings: mine.filter((r) => r.status === 'approved').length,
      completedRescues: mine.filter((r) => r.status === 'completed').length,
      pendingRequests: mine.filter((r) => r.status === 'pending').length,
    }
  }, [user, donations, requests])
}
