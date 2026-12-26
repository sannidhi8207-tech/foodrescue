import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import type { ReactNode } from 'react'
import type { FoodDonation, FoodRequest, RequestStatus, User } from '../types'
import { buildInitialFood, buildSampleRequests } from '../data/sampleFood'
import { STORAGE_KEYS } from '../data/constants'
import { loadFromStorage, saveToStorage } from '../utils/storage'
import { generateId, isExpired } from '../utils/format'

// ---------- State + reducer ----------
// A reducer is one function that decides how the state changes for each "action".
// It's great when several pieces of state change together (e.g. a request also
// changes the food quantity).

interface FoodState {
  donations: FoodDonation[]
  requests: FoodRequest[]
}

type FoodAction =
  | { type: 'ADD_DONATION'; donation: FoodDonation }
  | { type: 'UPDATE_DONATION'; id: string; changes: Partial<FoodDonation> }
  | { type: 'DELETE_DONATION'; id: string }
  | { type: 'ADD_REQUEST'; request: FoodRequest }
  | { type: 'SET_REQUEST_STATUS'; id: string; status: RequestStatus }
  | { type: 'RESET' }

function createInitialState(): FoodState {
  return {
    donations: loadFromStorage<FoodDonation[]>(STORAGE_KEYS.food, buildInitialFood()),
    requests: loadFromStorage<FoodRequest[]>(STORAGE_KEYS.requests, buildSampleRequests()),
  }
}

function foodReducer(state: FoodState, action: FoodAction): FoodState {
  switch (action.type) {
    case 'ADD_DONATION':
      return { ...state, donations: [action.donation, ...state.donations] }

    case 'UPDATE_DONATION':
      return {
        ...state,
        donations: state.donations.map((d) => {
          if (d.id !== action.id) return d
          const updated = { ...d, ...action.changes }
          // if the donor raised the quantity above the original total, grow the total too
          updated.totalQuantity = Math.max(updated.totalQuantity, updated.quantity)
          return updated
        }),
      }

    case 'DELETE_DONATION':
      return {
        donations: state.donations.filter((d) => d.id !== action.id),
        // open requests for a deleted listing are cancelled
        requests: state.requests.map((r) =>
          r.foodId === action.id && (r.status === 'pending' || r.status === 'approved')
            ? { ...r, status: 'cancelled' as RequestStatus }
            : r,
        ),
      }

    case 'ADD_REQUEST':
      return {
        requests: [action.request, ...state.requests],
        // reserve the requested quantity straight away
        donations: state.donations.map((d) =>
          d.id === action.request.foodId
            ? { ...d, quantity: d.quantity - action.request.quantity }
            : d,
        ),
      }

    case 'SET_REQUEST_STATUS': {
      const target = state.requests.find((r) => r.id === action.id)
      if (!target) return state

      const wasOpen = target.status === 'pending' || target.status === 'approved'
      const givesBack = action.status === 'rejected' || action.status === 'cancelled'

      return {
        requests: state.requests.map((r) =>
          r.id === action.id ? { ...r, status: action.status } : r,
        ),
        // rejected or cancelled -> put the quantity back
        donations:
          wasOpen && givesBack
            ? state.donations.map((d) =>
                d.id === target.foodId
                  ? { ...d, quantity: Math.min(d.quantity + target.quantity, d.totalQuantity) }
                  : d,
              )
            : state.donations,
      }
    }

    case 'RESET':
      return { donations: buildInitialFood(), requests: buildSampleRequests() }

    default:
      return state
  }
}

// ---------- Context ----------

interface ActionResult {
  ok: boolean
  error?: string
}

interface FoodContextValue {
  donations: FoodDonation[]
  requests: FoodRequest[]
  isLoading: boolean
  getDonationById: (id: string) => FoodDonation | undefined
  addDonation: (data: Omit<FoodDonation, 'id' | 'createdAt' | 'totalQuantity'>) => FoodDonation
  updateDonation: (id: string, changes: Partial<FoodDonation>) => void
  deleteDonation: (id: string) => void
  requestFood: (food: FoodDonation, requester: User, quantity: number, message: string) => ActionResult
  updateRequestStatus: (id: string, status: RequestStatus) => void
  resetDemoData: () => void
}

const FoodContext = createContext<FoodContextValue | undefined>(undefined)

export function FoodProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(foodReducer, undefined, createInitialState)
  const [isLoading, setIsLoading] = useState(true)

  // Fake a short loading time so the loading skeletons are visible
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  // Save to localStorage whenever the data changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.food, state.donations)
  }, [state.donations])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.requests, state.requests)
  }, [state.requests])

  const getDonationById = useCallback(
    (id: string) => state.donations.find((d) => d.id === id),
    [state.donations],
  )

  const addDonation = useCallback(
    (data: Omit<FoodDonation, 'id' | 'createdAt' | 'totalQuantity'>): FoodDonation => {
      const donation: FoodDonation = {
        ...data,
        id: generateId('food'),
        totalQuantity: data.quantity,
        createdAt: new Date().toISOString(),
      }
      dispatch({ type: 'ADD_DONATION', donation })
      return donation
    },
    [],
  )

  const updateDonation = useCallback((id: string, changes: Partial<FoodDonation>) => {
    dispatch({ type: 'UPDATE_DONATION', id, changes })
  }, [])

  const deleteDonation = useCallback((id: string) => {
    dispatch({ type: 'DELETE_DONATION', id })
  }, [])

  const requestFood = useCallback(
    (food: FoodDonation, requester: User, quantity: number, message: string): ActionResult => {
      if (requester.role !== 'receiver') {
        return { ok: false, error: 'Only receiver accounts can request food.' }
      }
      if (isExpired(food.availableUntil)) {
        return { ok: false, error: 'This donation has expired.' }
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { ok: false, error: 'Enter a quantity of at least 1.' }
      }
      if (quantity > food.quantity) {
        return { ok: false, error: `Only ${food.quantity} ${food.unit} left.` }
      }
      const request: FoodRequest = {
        id: generateId('req'),
        foodId: food.id,
        foodName: food.name,
        donorId: food.donorId,
        requesterId: requester.id,
        requesterName: requester.name,
        quantity,
        message: message.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      dispatch({ type: 'ADD_REQUEST', request })
      return { ok: true }
    },
    [],
  )

  const updateRequestStatus = useCallback((id: string, status: RequestStatus) => {
    dispatch({ type: 'SET_REQUEST_STATUS', id, status })
  }, [])

  const resetDemoData = useCallback(() => dispatch({ type: 'RESET' }), [])

  const value = useMemo(
    () => ({
      donations: state.donations,
      requests: state.requests,
      isLoading,
      getDonationById,
      addDonation,
      updateDonation,
      deleteDonation,
      requestFood,
      updateRequestStatus,
      resetDemoData,
    }),
    [
      state.donations,
      state.requests,
      isLoading,
      getDonationById,
      addDonation,
      updateDonation,
      deleteDonation,
      requestFood,
      updateRequestStatus,
      resetDemoData,
    ],
  )

  return <FoodContext.Provider value={value}>{children}</FoodContext.Provider>
}

export function useFood(): FoodContextValue {
  const ctx = useContext(FoodContext)
  if (!ctx) throw new Error('useFood must be used inside <FoodProvider>')
  return ctx
}
