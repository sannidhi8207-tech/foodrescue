import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { HandHeart, Utensils } from 'lucide-react'
import type { UserRole } from '../types'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import AuthLayout from '../components/AuthLayout'

interface SignupErrors {
  name?: string
  email?: string
  phone?: string
  password?: string
  confirm?: string
  form?: string
}

const roles: { value: UserRole; title: string; text: string; icon: typeof Utensils }[] = [
  { value: 'donor', title: 'Donor', text: 'I have food to share', icon: Utensils },
  { value: 'receiver', title: 'Receiver', text: 'I need food for others or myself', icon: HandHeart },
]

function Signup() {
  const { signup, user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [role, setRole] = useState<UserRole>('donor')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<SignupErrors>({})

  if (user) return <Navigate to="/" replace />

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const newErrors: SignupErrors = {}
    if (name.trim().length < 2) newErrors.name = 'Enter your name (at least 2 characters).'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) newErrors.email = 'Enter a valid email address.'
    if (phone.trim() && !/^[+]?[\d\s-]{10,15}$/.test(phone.trim())) newErrors.phone = 'Enter a valid phone number.'
    if (password.length < 6) newErrors.password = 'Password must be at least 6 characters.'
    if (confirm !== password) newErrors.confirm = 'Passwords do not match.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    const result = signup({ name, email, password, role, phone })
    if (!result.ok) {
      setErrors({ form: result.error })
      return
    }
    showToast(`Welcome to FoodRescue, ${name.trim().split(' ')[0]}!`, 'success')
    navigate('/', { replace: true })
  }

  const inputClass = (field: keyof SignupErrors) => `input ${errors[field] ? '!border-brick' : ''}`

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute to join the movement.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {errors.form && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</p>
        )}

        {/* Role selection */}
        <div>
          <p className="label">I want to join as</p>
          <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value, title, text, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                aria-pressed={role === value}
                className={`rounded-2xl border p-4 text-left transition ${
                  role === value
                    ? 'border-brick bg-brick/5 ring-2 ring-brick/20'
                    : 'border-line bg-white hover:border-brick/50'
                }`}
              >
                <Icon size={22} className={role === value ? 'text-brick' : 'text-muted'} />
                <p className="mt-2 font-semibold">{title}</p>
                <p className="text-xs text-muted">{text}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass('name')} />
          {errors.name && <p className="mt-1.5 text-sm text-brick">{errors.name}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputClass('email')} />
            {errors.email && <p className="mt-1.5 text-sm text-brick">{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="label">Phone (optional)</label>
            <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={inputClass('phone')} />
            {errors.phone && <p className="mt-1.5 text-sm text-brick">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" className={inputClass('password')} />
            {errors.password && <p className="mt-1.5 text-sm text-brick">{errors.password}</p>}
          </div>
          <div>
            <label htmlFor="confirm" className="label">Confirm password</label>
            <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" className={inputClass('confirm')} />
            {errors.confirm && <p className="mt-1.5 text-sm text-brick">{errors.confirm}</p>}
          </div>
        </div>

        <button type="submit" className="btn-primary w-full">Create account</button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brick hover:underline">Log in</Link>
      </p>
    </AuthLayout>
  )
}

export default Signup
