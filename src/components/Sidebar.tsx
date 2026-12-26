import { Link } from 'react-router-dom'
import { ClipboardList, LayoutDashboard, LogOut, PlusCircle, Search, UtensilsCrossed } from 'lucide-react'
import type { UserRole } from '../types'

export type DashboardTab = 'overview' | 'listings' | 'requests'

interface SidebarProps {
  role: UserRole
  active: DashboardTab
  onChange: (tab: DashboardTab) => void
  onLogout: () => void
}

function Sidebar({ role, active, onChange, onLogout }: SidebarProps) {
  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
    ...(role === 'donor'
      ? [{ id: 'listings' as const, label: 'My Donations', icon: UtensilsCrossed }]
      : []),
    {
      id: 'requests' as const,
      label: role === 'donor' ? 'Incoming Requests' : 'My Requests',
      icon: ClipboardList,
    },
  ]

  const itemClass = (isActive: boolean) =>
    `flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
      isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
    }`

  return (
    <aside className="rounded-2xl bg-gradient-to-b from-mahogany to-cherry p-3 lg:sticky lg:top-24 lg:p-4">
      {/* On mobile this row scrolls sideways; on desktop it becomes a column */}
      <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => onChange(id)} className={itemClass(active === id)}>
            <Icon size={18} /> {label}
          </button>
        ))}

        <div className="mx-2 hidden border-t border-white/10 lg:my-2 lg:block" />

        {role === 'donor' ? (
          <Link to="/donor" className={itemClass(false)}>
            <PlusCircle size={18} /> New Donation
          </Link>
        ) : (
          <Link to="/explore" className={itemClass(false)}>
            <Search size={18} /> Find Food
          </Link>
        )}
        <button onClick={onLogout} className={itemClass(false)}>
          <LogOut size={18} /> Log out
        </button>
      </nav>
    </aside>
  )
}

export default Sidebar
