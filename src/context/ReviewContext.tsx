import { createContext, useCallback, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import type { Review, User } from '../types'
import { buildSampleReviews } from '../data/sampleFood'
import { STORAGE_KEYS } from '../data/constants'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId } from '../utils/format'

interface ReviewContextValue {
  reviews: Review[]
  addReview: (author: User, rating: number, comment: string) => void
  deleteReview: (id: string) => void
}

const ReviewContext = createContext<ReviewContextValue | undefined>(undefined)

export function ReviewProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useLocalStorage<Review[]>(STORAGE_KEYS.reviews, buildSampleReviews())

  const addReview = useCallback(
    (author: User, rating: number, comment: string) => {
      const review: Review = {
        id: generateId('rev'),
        authorId: author.id,
        authorName: author.name,
        authorRole: author.role,
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      }
      setReviews((prev) => [review, ...prev]) // newest first
    },
    [setReviews],
  )

  const deleteReview = useCallback(
    (id: string) => setReviews((prev) => prev.filter((r) => r.id !== id)),
    [setReviews],
  )

  const value = useMemo(() => ({ reviews, addReview, deleteReview }), [reviews, addReview, deleteReview])
  return <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>
}

export function useReviews(): ReviewContextValue {
  const ctx = useContext(ReviewContext)
  if (!ctx) throw new Error('useReviews must be used inside <ReviewProvider>')
  return ctx
}
