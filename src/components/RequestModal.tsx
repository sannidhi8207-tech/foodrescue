import { useState } from 'react'
import type { FormEvent } from 'react'
import { X } from 'lucide-react'
import type { FoodDonation } from '../types'
import { useAuth } from '../context/AuthContext'
import { useFood } from '../context/FoodContext'
import { useToast } from '../context/ToastContext'

interface RequestModalProps {
  food: FoodDonation
  onClose: () => void
}

// Pop-up form where a receiver chooses how much food to request.
function RequestModal({ food, onClose }: RequestModalProps) {
  const { user } = useAuth()
  const { requestFood } = useFood()
  const { showToast } = useToast()

  const [quantity, setQuantity] = useState('1')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault() // stop the page from reloading
    if (!user) return

    const result = requestFood(food, user, Number(quantity), message)
    if (!result.ok) {
      setError(result.error ?? 'Something went wrong.')
      return
    }
    showToast(`Request sent for ${quantity} ${food.unit} of ${food.name}!`, 'success')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-mahogany/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Request ${food.name}`}
        className="animate-fade-up w-full max-w-md rounded-2xl bg-white p-6 shadow-lift"
        onClick={(e) => e.stopPropagation()} // clicking inside should not close it
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold">Request Food</h2>
            <p className="mt-1 text-sm text-muted">
              {food.name} · {food.quantity} {food.unit} left
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-muted hover:bg-cream hover:text-ink">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="req-qty" className="label">Quantity ({food.unit})</label>
            <input
              id="req-qty"
              type="number"
              min={1}
              max={food.quantity}
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value)
                setError('')
              }}
              className="input"
            />
            {error && <p className="mt-1.5 text-sm text-brick">{error}</p>}
          </div>
          <div>
            <label htmlFor="req-msg" className="label">Message to donor (optional)</label>
            <textarea
              id="req-msg"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the donor who the food is for and when you can pick it up."
              className="input resize-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Send Request</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RequestModal
