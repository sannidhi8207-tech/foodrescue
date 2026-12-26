import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { DEMO_DONOR, DEMO_RECEIVER } from '../data/sampleFood'
import AuthLayout from '../components/AuthLayout'

function Login() {
  const { login, user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  // If the user was sent here from a protected page, go back there after login
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})

  // Already logged in? No need to see this page.
  if (user) return <Navigate to="/" replace />

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const newErrors: typeof errors = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) newErrors.email = 'Enter a valid email address.'
    if (password.length < 6) newErrors.password = 'Password must be at least 6 characters.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    const result = login(email, password)
    if (!result.ok) {
      setErrors({ form: result.error })
      return
    }
    showToast('Welcome back to FoodRescue!', 'success')
    navigate(from, { replace: true })
  }

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setErrors({})
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your donations and requests.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {errors.form && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</p>
        )}

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" className={`input ${errors.email ? '!border-brick' : ''}`} />
          {errors.email && <p className="mt-1.5 text-sm text-brick">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" className={`input ${errors.password ? '!border-brick' : ''}`} />
          {errors.password && <p className="mt-1.5 text-sm text-brick">{errors.password}</p>}
        </div>

        <button type="submit" className="btn-primary w-full">Log in</button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-4">
        <p className="text-sm font-semibold">Try a demo account</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => fillDemo(DEMO_DONOR.email, DEMO_DONOR.password)} className="btn-secondary !px-4 !py-2 !text-xs">
            Demo Donor
          </button>
          <button type="button" onClick={() => fillDemo(DEMO_RECEIVER.email, DEMO_RECEIVER.password)} className="btn-secondary !px-4 !py-2 !text-xs">
            Demo Receiver
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        New to FoodRescue?{' '}
        <Link to="/signup" className="font-semibold text-brick hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  )
}

export default Login
