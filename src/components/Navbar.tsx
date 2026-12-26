import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { HeartHandshake, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { initials } from '../utils/format'
import { homeFor, navLinksFor } from '../utils/roles'

function Navbar() {
  const [open, setOpen] = useState(false) // mobile menu open/closed
  const { user, isLoggedIn, logout } = useAuth()
  const { showToast } = useToast()

  // Each role gets its own links (see utils/roles.ts). Logged out = no links.
  const links = user ? navLinksFor(user.role) : []

  const closeMenu = () => setOpen(false)

  const handleLogout = () => {
    logout()
    closeMenu()
    showToast('You have been logged out.', 'info')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-gradient-to-r from-mahogany via-mahogany-2 to-cherry shadow-lg">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to={user ? homeFor(user.role) : '/login'} onClick={closeMenu} className="flex items-center gap-2 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brick">
            <HeartHandshake size={20} />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            Food<span className="text-[#f4b6b9]">Rescue</span>
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop auth area */}
        <div className="hidden items-center gap-3 md:flex">
          {isLoggedIn && user ? (
            <>
              <div className="flex items-center gap-2 text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brick text-xs font-bold">
                  {initials(user.name)}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs capitalize text-white/60">{user.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                className="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-white/80 transition hover:text-white">
                Log in
              </Link>
              <Link to="/signup" className="rounded-xl bg-brick px-4 py-2 text-sm font-semibold text-white transition hover:bg-wine">
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="rounded-lg p-2 text-white md:hidden"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="animate-fade-up border-t border-white/10 bg-mahogany md:hidden">
          <nav className="container-page flex flex-col gap-1 py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                onClick={closeMenu}
                className={linkClass}
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-3 border-t border-white/10 pt-3">
              {isLoggedIn && user ? (
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10"
                >
                  <LogOut size={16} /> Log out ({user.name})
                </button>
              ) : (
                <div className="flex gap-3">
                  <Link to="/login" onClick={closeMenu} className="btn-light flex-1">
                    Log in
                  </Link>
                  <Link to="/signup" onClick={closeMenu} className="btn-primary flex-1">
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navbar
