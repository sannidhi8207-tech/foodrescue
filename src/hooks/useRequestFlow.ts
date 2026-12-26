import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { FoodDonation } from '../types'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

// Shared logic for the "Request Food" buttons (Home, Explore, Details).
// - Not logged in  -> go to login (and come back afterwards)
// - Logged in as donor -> explain that only receivers can request
// - Receiver -> open the request pop-up
export function useRequestFlow() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [target, setTarget] = useState<FoodDonation | null>(null)

  const openRequest = useCallback(
    (food: FoodDonation) => {
      if (!user) {
        showToast('Please log in as a receiver to request food.', 'info')
        navigate('/login', { state: { from: location.pathname } })
        return
      }
      if (user.role !== 'receiver') {
        showToast('Donor accounts cannot request food. Sign up as a receiver to request.', 'error')
        return
      }
      setTarget(food)
    },
    [user, showToast, navigate, location.pathname],
  )

  const closeRequest = useCallback(() => setTarget(null), [])

  return { target, openRequest, closeRequest }
}
