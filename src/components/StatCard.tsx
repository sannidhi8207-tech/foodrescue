import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number | string
  hint?: string
}

// A small card used on the dashboard (and the home page) to show one number.
function StatCard({ icon: Icon, label, value, hint }: StatCardProps) {
  return (
    <div className="card group p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cherry to-brick text-white">
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  )
}

export default StatCard
