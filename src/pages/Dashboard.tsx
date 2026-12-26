import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Inbox,
  ListChecks,
  Pencil,
  PlusCircle,
  RotateCcw,
  Search,
  Trash2,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react'
import type { FoodDonation, FoodRequest, RequestStatus } from '../types'
import { useAuth } from '../context/AuthContext'
import { useFood } from '../context/FoodContext'
import { useToast } from '../context/ToastContext'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { availabilityLabel, availabilityStyle, getAvailability, requestStatusStyle } from '../utils/food'
import { formatDateTime, timeAgo } from '../utils/format'
import Sidebar from '../components/Sidebar'
import type { DashboardTab } from '../components/Sidebar'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'

// ----- A very simple bar chart made with plain divs and Tailwind -----
interface ChartDatum {
  label: string
  value: number
}

function BarChart({ data }: { data: ChartDatum[] }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  const hasData = data.some((d) => d.value > 0)

  if (!hasData) {
    return <p className="py-10 text-center text-sm text-muted">No data to show yet.</p>
  }

  return (
    <div className="flex h-52 items-end gap-3">
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-xs font-semibold text-ink">{d.value}</span>
          <div
            className="w-full max-w-[56px] rounded-t-lg bg-gradient-to-t from-cherry to-brick transition-all duration-700"
            style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value > 0 ? 6 : 2 }}
          />
          <span className="line-clamp-2 text-center text-[11px] leading-tight text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={`badge capitalize ${requestStatusStyle[status]}`}>{status}</span>
}

interface ActivityItem {
  id: string
  text: string
  time: string
  icon: typeof Activity
}

function Dashboard() {
  const { user, logout } = useAuth()
  const { donations, requests, updateRequestStatus, deleteDonation, resetDemoData } = useFood()
  const { showToast } = useToast()
  const stats = useDashboardStats(user)

  const [tab, setTab] = useState<DashboardTab>('overview')
  const [deleteTarget, setDeleteTarget] = useState<FoodDonation | null>(null)

  const isDonor = user?.role === 'donor'

  // Data that belongs to the logged-in user
  const myDonations = useMemo(
    () => donations.filter((d) => d.donorId === user?.id),
    [donations, user?.id],
  )
  const myRequests = useMemo(
    () =>
      requests.filter((r) => (isDonor ? r.donorId === user?.id : r.requesterId === user?.id)),
    [requests, user?.id, isDonor],
  )

  // Recent activity feed
  const activities = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = []
    if (isDonor) {
      myDonations.forEach((d) =>
        items.push({ id: `d-${d.id}`, text: `You listed ${d.name}`, time: d.createdAt, icon: UtensilsCrossed }),
      )
      myRequests.forEach((r) =>
        items.push({
          id: `r-${r.id}`,
          text: `${r.requesterName} requested ${r.quantity} of ${r.foodName} (${r.status})`,
          time: r.createdAt,
          icon: Inbox,
        }),
      )
    } else {
      myRequests.forEach((r) =>
        items.push({
          id: `r-${r.id}`,
          text: `You requested ${r.quantity} of ${r.foodName} (${r.status})`,
          time: r.createdAt,
          icon: ClipboardList,
        }),
      )
    }
    return items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 6)
  }, [isDonor, myDonations, myRequests])

  // Chart data
  const chartData = useMemo<ChartDatum[]>(() => {
    if (isDonor) {
      const categories = Array.from(new Set(myDonations.map((d) => d.category)))
      return categories.map((c) => ({
        label: c,
        value: myDonations.filter((d) => d.category === c).reduce((sum, d) => sum + d.totalQuantity, 0),
      }))
    }
    const statuses: RequestStatus[] = ['pending', 'approved', 'completed', 'rejected', 'cancelled']
    return statuses.map((s) => ({
      label: s.charAt(0).toUpperCase() + s.slice(1),
      value: myRequests.filter((r) => r.status === s).length,
    }))
  }, [isDonor, myDonations, myRequests])

  if (!user) return null // ProtectedRoute already handles this, TypeScript just needs the check

  const handleLogout = () => {
    logout()
    showToast('You have been logged out.', 'info')
  }

  const handleStatus = (request: FoodRequest, status: RequestStatus, message: string) => {
    updateRequestStatus(request.id, status)
    showToast(message, status === 'rejected' || status === 'cancelled' ? 'info' : 'success')
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    deleteDonation(deleteTarget.id)
    showToast(`"${deleteTarget.name}" was deleted.`, 'info')
    setDeleteTarget(null)
  }

  const handleReset = () => {
    resetDemoData()
    showToast('Sample data has been restored.', 'success')
  }

  // ----- Tables -----

  const requestsTable = (
    <div className="card overflow-hidden">
      {myRequests.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={Inbox}
            title={isDonor ? 'No requests yet' : 'You have not requested any food'}
            message={isDonor ? 'When receivers request your food, it will show up here.' : 'Browse available food and send your first request.'}
            action={!isDonor ? <Link to="/explore" className="btn-primary">Find Food</Link> : undefined}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Food</th>
                <th className="px-5 py-3">{isDonor ? 'Requested by' : 'Quantity'}</th>
                {isDonor && <th className="px-5 py-3">Quantity</th>}
                <th className="px-5 py-3">When</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {myRequests.map((r) => (
                <tr key={r.id} className="transition hover:bg-cream/60">
                  <td className="px-5 py-4 font-semibold">
                    <Link to={`/food/${r.foodId}`} className="hover:text-brick">{r.foodName}</Link>
                    {r.message && <p className="mt-0.5 max-w-xs truncate text-xs font-normal text-muted">“{r.message}”</p>}
                  </td>
                  <td className="px-5 py-4">{isDonor ? r.requesterName : r.quantity}</td>
                  {isDonor && <td className="px-5 py-4">{r.quantity}</td>}
                  <td className="px-5 py-4 text-muted">{timeAgo(r.createdAt)}</td>
                  <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {isDonor && r.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatus(r, 'approved', `Request from ${r.requesterName} approved.`)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>
                          <button
                            onClick={() => handleStatus(r, 'rejected', 'Request rejected and quantity restored.')}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </>
                      )}
                      {isDonor && r.status === 'approved' && (
                        <button
                          onClick={() => handleStatus(r, 'completed', 'Marked as picked up. Thank you for rescuing food!')}
                          className="inline-flex items-center gap-1 rounded-lg bg-brick px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-wine"
                        >
                          <ListChecks size={14} /> Mark picked up
                        </button>
                      )}
                      {!isDonor && r.status === 'pending' && (
                        <button
                          onClick={() => handleStatus(r, 'cancelled', 'Request cancelled and quantity restored.')}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      )}
                      {(r.status === 'completed' || r.status === 'rejected' || r.status === 'cancelled' || (!isDonor && r.status === 'approved')) && (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  const listingsTable = (
    <div className="card overflow-hidden">
      {myDonations.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={UtensilsCrossed}
            title="No donations yet"
            message="Share your first surplus meal and make someone's day."
            action={<Link to="/donor" className="btn-primary"><PlusCircle size={16} /> Donate Food</Link>}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wider text-muted">
              <tr>
                
                <th className="px-5 py-3">Quantity left</th>
                <th className="px-5 py-3">Food</th>
                <th className="px-5 py-3">Available until</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {myDonations.map((d) => {
                const status = getAvailability(d)
                return (
                  <tr key={d.id} className="transition hover:bg-cream/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold">{d.name}</p>
                      <p className="text-xs text-muted">{d.category} · {d.area}</p>
                    </td>
                    <td className="px-5 py-4">{d.quantity} / {d.totalQuantity} {d.unit}</td>
                    <td className="px-5 py-4 text-muted">{formatDateTime(d.availableUntil)}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${availabilityStyle[status]}`}>{availabilityLabel[status]}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <Link to={`/food/${d.id}`} aria-label={`View ${d.name}`} className="rounded-lg p-2 text-muted transition hover:bg-cream hover:text-brick">
                          <Eye size={17} />
                        </Link>
                        <Link to={`/donate/${d.id}`} aria-label={`Edit ${d.name}`} className="rounded-lg p-2 text-muted transition hover:bg-cream hover:text-brick">
                          <Pencil size={17} />
                        </Link>
                        <button onClick={() => setDeleteTarget(d)} aria-label={`Delete ${d.name}`} className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  // Labels change depending on the role
  const statCards = isDonor
    ? [
        { icon: UtensilsCrossed, label: 'Total donations', value: stats.totalDonations, hint: 'All time' },
        { icon: Activity, label: 'Active listings', value: stats.activeListings, hint: 'Available right now' },
        { icon: CheckCircle2, label: 'Completed rescues', value: stats.completedRescues, hint: 'Picked up' },
        { icon: Clock, label: 'Pending requests', value: stats.pendingRequests, hint: 'Need your reply' },
      ]
    : [
        { icon: ClipboardList, label: 'Total requests', value: stats.totalDonations, hint: 'All time' },
        { icon: Activity, label: 'Approved', value: stats.activeListings, hint: 'Ready for pickup' },
        { icon: CheckCircle2, label: 'Completed rescues', value: stats.completedRescues, hint: 'Picked up' },
        { icon: Clock, label: 'Pending requests', value: stats.pendingRequests, hint: 'Awaiting donor' },
      ]

  return (
    <div className="container-page py-8">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <Sidebar role={user.role} active={tab} onChange={setTab} onLogout={handleLogout} />

        <div className="min-w-0 space-y-6">
          {/* Welcome */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-wine to-brick p-6 text-white sm:p-8">
            <div>
              <span className="badge bg-white/15 capitalize text-white">{user.role} account</span>
              <h1 className="mt-3 text-3xl font-bold">Welcome back, {user.name.split(' ')[0]}!</h1>
              <p className="mt-1 text-white/80">
                {isDonor
                  ? 'Here is how your donations are making a difference.'
                  : 'Find food near you and track your requests.'}
              </p>
            </div>
            {isDonor ? (
              <Link to="/donor" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-wine transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="inline-flex items-center gap-2"><PlusCircle size={18} /> New Donation</span>
              </Link>
            ) : (
              <Link to="/explore" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-wine transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="inline-flex items-center gap-2"><Search size={18} /> Find Food</span>
              </Link>
            )}
          </section>

          {/* Stats (always visible) */}
          <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {statCards.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </section>

          {tab === 'overview' && (
            <>
              <div className="grid gap-6 xl:grid-cols-2">
                <section className="card p-6">
                  <h2 className="text-xl font-bold">{isDonor ? 'Units listed by category' : 'Your requests by status'}</h2>
                  <p className="mb-6 text-sm text-muted">A quick look at your activity.</p>
                  <BarChart data={chartData} />
                </section>

                <section className="card p-6">
                  <h2 className="text-xl font-bold">Recent activity</h2>
                  <p className="mb-4 text-sm text-muted">The latest updates on your account.</p>
                  {activities.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted">Nothing to show yet.</p>
                  ) : (
                    <ul className="space-y-4">
                      {activities.map(({ id, text, time, icon: Icon }) => (
                        <li key={id} className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brick/10 text-brick">
                            <Icon size={16} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm">{text}</p>
                            <p className="text-xs text-muted">{timeAgo(time)}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              {isDonor ? (
                <section>
                  <h2 className="mb-4 text-xl font-bold">Manage your donations</h2>
                  {listingsTable}
                </section>
              ) : (
                <section>
                  <h2 className="mb-4 text-xl font-bold">Your requests</h2>
                  {requestsTable}
                </section>
              )}

              <div className="text-center">
                <button onClick={handleReset} className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-brick">
                  <RotateCcw size={14} /> Restore sample data (demo)
                </button>
              </div>
            </>
          )}

          {tab === 'listings' && isDonor && (
            <section>
              <h2 className="mb-4 text-xl font-bold">My donations</h2>
              {listingsTable}
            </section>
          )}

          {tab === 'requests' && (
            <section>
              <h2 className="mb-4 text-xl font-bold">{isDonor ? 'Incoming requests' : 'My requests'}</h2>
              {requestsTable}
            </section>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-mahogany/60 p-4 backdrop-blur-sm" onClick={() => setDeleteTarget(null)}>
          <div
            role="alertdialog"
            aria-modal="true"
            className="animate-fade-up w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </span>
            <h2 className="mt-4 text-xl font-bold">Delete this donation?</h2>
            <p className="mt-2 text-sm text-muted">
              “{deleteTarget.name}” will be removed and any open requests for it will be cancelled. This cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary flex-1">Keep it</button>
              <button onClick={confirmDelete} className="flex-1 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
