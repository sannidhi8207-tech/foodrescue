import { Link } from 'react-router-dom'
import { HeartHandshake, Mail, MapPin, Phone } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { navLinksFor } from '../utils/roles'

function Footer() {
  const { user } = useAuth()
  const links = user
    ? navLinksFor(user.role)
    : [{ to: '/login', label: 'Log in' }, { to: '/signup', label: 'Sign up' }]
  return (
    <footer className="mt-20 bg-mahogany text-white/70">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Link to="/" className="flex items-center gap-2 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brick">
              <HeartHandshake size={20} />
            </span>
            <span className="font-display text-xl font-bold">FoodRescue</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed">
            Save Food, Share Hope. We connect people with surplus food to the people and
            organisations who need it most.
          </p>
        </div>

        <div>
          <h4 className="mb-4 font-sans text-sm font-semibold uppercase tracking-wider text-white">Quick links</h4>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.to}><Link className="transition hover:text-white" to={l.to}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-sans text-sm font-semibold uppercase tracking-wider text-white">Our Goals</h4>
          <ul className="space-y-2 text-sm">
            <li>SDG 2: Zero Hunger</li>
            <li>SDG 12: Responsible Consumption and Production</li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-sans text-sm font-semibold uppercase tracking-wider text-white">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><MapPin size={16} className="text-[#f4b6b9]" /> Bengaluru, Karnataka</li>
            <li className="flex items-center gap-2"><Mail size={16} className="text-[#f4b6b9]" /> hello@foodrescue.in</li>
            <li className="flex items-center gap-2"><Phone size={16} className="text-[#f4b6b9]" /> +91 80000 00000</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs">
        © {new Date().getFullYear()} FoodRescue. A college frontend project built with React, TypeScript and Tailwind CSS.
      </div>
    </footer>
  )
}

export default Footer
