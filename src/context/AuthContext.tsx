import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import type { User, UserRole } from '../types'
import { seedUsers } from '../data/sampleFood'
import { STORAGE_KEYS } from '../data/constants'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId } from '../utils/format'

interface AuthResult {
  ok: boolean
  error?: string
}

interface SignupData {
  name: string
  email: string
  password: string
  role: UserRole
  phone?: string
}

interface AuthContextValue {
  user: User | null
  users: User[] // every account
  isLoggedIn: boolean
  login: (email: string, password: string) => AuthResult
  signup: (data: SignupData) => AuthResult
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  // All registered users + the id of whoever is logged in (both saved in localStorage)
  const [users, setUsers] = useLocalStorage<User[]>(STORAGE_KEYS.users, seedUsers)
  const [sessionId, setSessionId] = useLocalStorage<string | null>(STORAGE_KEYS.session, null)

  // If this browser saved users from an older version, add the missing sample
  // accounts (and drop the old admin account) once when the app starts.
  useEffect(() => {
    const missing = seedUsers.filter((seed) => !users.some((u) => u.id === seed.id))
    const hasOldAdmin = users.some((u) => (u.role as string) === 'admin') // from an older version
    if (missing.length > 0 || hasOldAdmin) {
      setUsers((prev) => [...prev.filter((u) => (u.role as string) !== 'admin'), ...missing])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const user = useMemo(
    () => users.find((u) => u.id === sessionId && (u.role as string) !== 'admin') ?? null,
    [users, sessionId],
  )

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const found = users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
      )
      if (!found) return { ok: false, error: 'No account found with this email.' }
      if (found.password !== password) return { ok: false, error: 'Incorrect password.' }
      setSessionId(found.id)
      return { ok: true }
    },
    [users, setSessionId],
  )

  const signup = useCallback(
    (data: SignupData): AuthResult => {
      const exists = users.some(
        (u) => u.email.toLowerCase() === data.email.trim().toLowerCase(),
      )
      if (exists) return { ok: false, error: 'An account with this email already exists.' }

      const newUser: User = {
        id: generateId('user'),
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        role: data.role,
        phone: data.phone?.trim(),
        joinedAt: new Date().toISOString(),
      }
      setUsers((prev) => [...prev, newUser])
      setSessionId(newUser.id)
      return { ok: true }
    },
    [users, setUsers, setSessionId],
  )

  const logout = useCallback(() => setSessionId(null), [setSessionId])

  const value = useMemo(
    () => ({ user, users, isLoggedIn: user !== null, login, signup, logout }),
    [user, users, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
