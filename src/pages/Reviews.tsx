import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { MessageSquareText, Star, Trash2 } from 'lucide-react'
import type { UserRole } from '../types'
import { useAuth } from '../context/AuthContext'
import { useReviews } from '../context/ReviewContext'
import { useToast } from '../context/ToastContext'
import { formatDate, initials } from '../utils/format'
import EmptyState from '../components/EmptyState'

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="flex gap-0.5 text-amber-500" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} fill={n <= value ? 'currentColor' : 'none'} />
      ))}
    </span>
  )
}

type Filter = 'all' | UserRole

// Reviews page: donors and receivers can write a review, everyone can read them.
function Reviews() {
  const { user } = useAuth()
  const { reviews, addReview, deleteReview } = useReviews()
  const { showToast } = useToast()

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const average = useMemo(
    () => (reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0),
    [reviews],
  )
  const visible = reviews.filter((r) => filter === 'all' || r.authorRole === filter)

  if (!user) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (rating === 0) return setError('Please choose a star rating.')
    if (comment.trim().length < 10) return setError('Please write at least 10 characters.')
    addReview(user, rating, comment)
    setRating(0)
    setComment('')
    setError('')
    showToast('Thanks for your review!', 'success')
  }

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All reviews' },
    { id: 'donor', label: 'From donors' },
    { id: 'receiver', label: 'From receivers' },
  ]

  return (
    <div className="container-page grid items-start gap-8 py-8 xl:grid-cols-[420px_minmax(0,1fr)]">
      <div className="space-y-6 xl:sticky xl:top-24">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Reviews</h1>
          <p className="mt-1 text-muted">Tell the community about your FoodRescue experience.</p>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <p className="font-display text-5xl font-bold">{average.toFixed(1)}</p>
          <div>
            <Stars value={Math.round(average)} size={20} />
            <p className="mt-1 text-sm text-muted">{reviews.length} reviews</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="card space-y-4 p-5">
            <h2 className="text-xl font-bold">Write a review</h2>
            <div>
              <p className="label">Your rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => { setRating(n); setError('') }} aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    className="text-amber-500 transition hover:scale-110">
                    <Star size={30} fill={n <= rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="comment" className="label">Your review</label>
              <textarea id="comment" rows={4} value={comment} onChange={(e) => { setComment(e.target.value); setError('') }}
                placeholder={user.role === 'donor' ? 'How was donating food?' : 'How was the food and the pickup?'} className="input resize-none" />
              {error && <p className="mt-1.5 text-sm text-brick">{error}</p>}
            </div>
            <button type="submit" className="btn-primary w-full">Post review</button>
          </form>
      </div>

      <div>
        <div className="mb-5 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${filter === f.id ? 'border-brick bg-brick text-white' : 'border-line bg-white text-muted hover:border-brick hover:text-brick'}`}>
              {f.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <EmptyState icon={MessageSquareText} title="No reviews yet" message="Be the first to share your experience." />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {visible.map((r) => (
              <article key={r.id} className="card flex flex-col p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cherry to-brick text-sm font-bold text-white">
                    {initials(r.authorName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{r.authorName}</p>
                    <p className="text-xs capitalize text-muted">{r.authorRole} · {formatDate(r.createdAt)}</p>
                  </div>
                  {user.id === r.authorId && (
                    <button onClick={() => { deleteReview(r.id); showToast('Review deleted.', 'info') }} aria-label="Delete review"
                      className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="mt-3"><Stars value={r.rating} /></div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{r.comment}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Reviews
