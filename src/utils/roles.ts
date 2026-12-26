import type { UserRole } from '../types'

// The "home" page of each role. After login everyone is sent here.
export function homeFor(role: UserRole): string {
  return role === 'donor' ? '/donor' : '/receiver'
}

export interface NavItem {
  to: string
  label: string
}

// Each role sees different links in the navigation bar.
export function navLinksFor(role: UserRole): NavItem[] {
  if (role === 'donor') {
    return [
      { to: '/donor', label: 'Home' },
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/history', label: 'My Donations' },
      { to: '/reviews', label: 'Reviews' },
      { to: '/about', label: 'About' },
    ]
  }
  return [
    { to: '/receiver', label: 'Home' },
    { to: '/explore', label: 'Explore Food' },
    { to: '/history', label: 'Received Food' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/reviews', label: 'Reviews' },
    { to: '/about', label: 'About' },
  ]
}
