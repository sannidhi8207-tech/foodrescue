import type { ReactNode } from 'react'
import { HeartHandshake, Leaf, Users, Utensils } from 'lucide-react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

// Split screen used by both the Login and Signup pages.
function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Brand panel (hidden on small screens) */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-mahogany via-mahogany-2 to-cherry p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brick/30 blur-3xl" />
        <div className="relative">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brick">
            <HeartHandshake size={28} />
          </span>
          <h2 className="mt-8 text-4xl font-bold leading-tight">
            Every meal you share<br />
            <span className="text-[#f4b6b9]">is a life touched.</span>
          </h2>
          <p className="mt-4 max-w-md text-white/70">
            Join donors and receivers across Bengaluru who are turning surplus food into hope.
          </p>
        </div>
        <ul className="relative space-y-4 text-sm">
          <li className="flex items-center gap-3"><Utensils size={18} className="text-[#f4b6b9]" /> Share surplus food in under two minutes</li>
          <li className="flex items-center gap-3"><Users size={18} className="text-[#f4b6b9]" /> Connect with NGOs, shelters and families</li>
          <li className="flex items-center gap-3"><Leaf size={18} className="text-[#f4b6b9]" /> Reduce waste and protect the planet</li>
        </ul>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="animate-fade-up w-full max-w-md">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
