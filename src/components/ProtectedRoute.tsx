import { useRef } from 'react'
import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import type { UserRole } from '../types'
import { useAuth } from '../context/AuthContext'
import { homeFor } from '../utils/roles'
import EmptyState from './EmptyState'

interface ProtectedRouteProps {
  children: ReactNode
  roles?: UserRole[] // if given, only these roles may see the page
}

// Wrap a page with this to make it login-only (and optionally role-only).
function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user } = useAuth()
  const location = useLocation()

  // If someone was logged in and then disappears, they just logged out.
  const hadUser = useRef(false)
  if (user) hadUser.current = true

  if (!user) {
    return hadUser.current ? (
      <Navigate to="/login" replace />
    ) : (
      <Navigate to="/login" state={{ from: location.pathname }} replace />
    )
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={ShieldAlert}
          title="This page is not available for your account"
          message={`You are logged in as a ${user.role}. Use your own home page instead.`}
          action={<Link to={homeFor(user.role)} className="btn-primary">Go to my home</Link>}
        />
      </div>
    )
  }

  return <>{children}</>
}

export default ProtectedRoute
