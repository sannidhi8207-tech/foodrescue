import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Activity, CheckCircle2, CheckCheck, Clock, Inbox, UtensilsCrossed, XCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useFood } from '../context/FoodContext'
import { useToast } from '../context/ToastContext'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { requestStatusStyle } from '../utils/food'
import { timeAgo } from '../utils/format'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import DonateFood from './DonateFood'

// Home page for DONORS: the donation form on the left, incoming requests on the right.
function DonorHome() {
  const { user } = useAuth()
  const { requests, updateRequestStatus } = useFood()
  const { showToast } = useToast()
  const stats = useDashboardStats(user)

  // Requests that still need the donor's attention (pending first, then approved)
  const incoming = useMemo(
    () =>
      requests
        .filter((r) => r.donorId === user?.id && (r.status === 'pending' || r.status === 'approved'))
        .sort((a, b) => (a.status === b.status ? 0 : a.status === 'pending' ? -1 : 1)),
    [requests, user?.id],
  )

  if (!user) return null

  return (
    <div className="container-page space-y-8 py-8">
      <section className="rounded-3xl bg-gradient-to-r from-mahogany via-cherry to-brick p-6 text-white sm:p-8">
        <span className="badge bg-white/15 text-white">Donor account</span>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Hello, {user.name.split(' ')[0]}. Ready to share some food?</h1>
        <p className="mt-2 max-w-2xl text-white/80">
          Fill in the form below to list your food. Receivers nearby will see it straight away, and their requests will show up on the right.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={UtensilsCrossed} label="Total donations" value={stats.totalDonations} hint="All time" />
        <StatCard icon={Activity} label="Active listings" value={stats.activeListings} hint="Available right now" />
        <StatCard icon={CheckCircle2} label="Completed rescues" value={stats.completedRescues} hint="Picked up" />
        <StatCard icon={Clock} label="Pending requests" value={stats.pendingRequests} hint="Need your reply" />
      </section>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div>
          <h2 className="mb-4 text-2xl font-bold">Donate food</h2>
          <DonateFood embedded />
        </div>

        <aside className="space-y-4 xl:sticky xl:top-24">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Incoming requests</h2>
            <Link to="/dashboard" className="text-sm font-semibold text-brick hover:underline">View all</Link>
          </div>

          {incoming.length === 0 ? (
            <EmptyState icon={Inbox} title="No requests right now" message="When a receiver asks for your food, you can approve it here." />
          ) : (
            <ul className="space-y-3">
              {incoming.map((r) => (
                <li key={r.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{r.requesterName}</p>
                      <p className="text-sm text-muted">
                        wants <strong className="text-ink">{r.quantity}</strong> of {r.foodName}
                      </p>
                    </div>
                    <span className={`badge capitalize ${requestStatusStyle[r.status]}`}>{r.status}</span>
                  </div>
                  {r.message && <p className="mt-2 rounded-lg bg-cream px-3 py-2 text-xs text-muted">“{r.message}”</p>}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-muted">{timeAgo(r.createdAt)}</span>
                    <div className="flex gap-2">
                      {r.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => { updateRequestStatus(r.id, 'approved'); showToast(`Approved ${r.requesterName}'s request.`) }}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>
                          <button
                            onClick={() => { updateRequestStatus(r.id, 'rejected'); showToast('Request rejected, quantity restored.', 'info') }}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => { updateRequestStatus(r.id, 'completed'); showToast('Marked as picked up. Thank you!') }}
                          className="inline-flex items-center gap-1 rounded-lg bg-brick px-3 py-1.5 text-xs font-semibold text-white hover:bg-wine"
                        >
                          <CheckCheck size={14} /> Mark picked up
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  )
}

export default DonorHome
