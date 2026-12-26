import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ClipboardList, HandHeart, MapPin, Package, Pencil, Phone, Search, UtensilsCrossed, Users } from 'lucide-react'
import type { FoodRequest, RequestStatus, User } from '../types'
import { useAuth } from '../context/AuthContext'
import { useFood } from '../context/FoodContext'
import { availabilityLabel, availabilityStyle, getAvailability, requestStatusStyle } from '../utils/food'
import { formatDate, formatDateTime } from '../utils/format'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import FoodImage from '../components/FoodImage'

const given: RequestStatus[] = ['approved', 'completed']

// ---------- DONOR: everything I have donated ----------
function DonorHistory({ user }: { user: User }) {
  const { donations, requests } = useFood()
  const [search, setSearch] = useState('')

  const mine = useMemo(() => donations.filter((d) => d.donorId === user.id), [donations, user.id])
  const myRequests = useMemo(() => requests.filter((r) => r.donorId === user.id), [requests, user.id])

  const stats = useMemo(() => {
    const handed = myRequests.filter((r) => given.includes(r.status))
    return {
      listings: mine.length,
      listedUnits: mine.reduce((sum, d) => sum + d.totalQuantity, 0),
      givenUnits: handed.reduce((sum, r) => sum + r.quantity, 0),
      helped: new Set(handed.map((r) => r.requesterId)).size,
    }
  }, [mine, myRequests])

  const visible = mine.filter((d) => d.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <>
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={UtensilsCrossed} label="Donations listed" value={stats.listings} />
        <StatCard icon={Package} label="Units listed" value={stats.listedUnits} hint="Across all donations" />
        <StatCard icon={CheckCircle2} label="Units given away" value={stats.givenUnits} hint="Approved or picked up" />
        <StatCard icon={Users} label="Receivers helped" value={stats.helped} />
      </section>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search my donations..." className="input !pl-11" aria-label="Search my donations" />
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={UtensilsCrossed} title="No donations found" message="Donations you list will appear here with every request made for them."
          action={<Link to="/donor" className="btn-primary">Donate Food</Link>} />
      ) : (
        <div className="space-y-5">
          {visible.map((d) => {
            const status = getAvailability(d)
            const reqs = myRequests.filter((r) => r.foodId === d.id)
            return (
              <article key={d.id} className="card overflow-hidden">
                <div className="flex flex-col gap-4 p-5 sm:flex-row">
                  <FoodImage src={d.imageUrl} alt={d.name} className="h-32 w-full rounded-xl object-cover sm:w-48" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-bold">{d.name}</h3>
                      <span className={`badge ${availabilityStyle[status]}`}>{availabilityLabel[status]}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{d.category} · {d.area} · Listed {formatDate(d.createdAt)}</p>
                    <p className="mt-2 text-sm">
                      <strong>{d.quantity}</strong> of {d.totalQuantity} {d.unit} left · available until {formatDateTime(d.availableUntil)}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Link to={`/food/${d.id}`} className="btn-secondary !px-4 !py-2 !text-xs">View</Link>
                      <Link to={`/donate/${d.id}`} className="btn-secondary !px-4 !py-2 !text-xs"><Pencil size={13} /> Edit</Link>
                    </div>
                  </div>
                </div>
                <div className="border-t border-line bg-cream/60 px-5 py-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Requests ({reqs.length})</p>
                  {reqs.length === 0 ? (
                    <p className="text-sm text-muted">No one has requested this yet.</p>
                  ) : (
                    <ul className="divide-y divide-line text-sm">
                      {reqs.map((r) => (
                        <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                          <span><strong>{r.requesterName}</strong> · {r.quantity} {d.unit}</span>
                          <span className="flex items-center gap-3">
                            <span className="text-xs text-muted">{formatDateTime(r.createdAt)}</span>
                            <span className={`badge capitalize ${requestStatusStyle[r.status]}`}>{r.status}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

// ---------- RECEIVER: everything I have received ----------
type Tab = 'all' | 'received' | 'progress' | 'closed'
const tabs: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'received', label: 'Received' },
  { id: 'progress', label: 'In progress' },
  { id: 'closed', label: 'Rejected / cancelled' },
]

function matchesTab(r: FoodRequest, tab: Tab) {
  if (tab === 'received') return r.status === 'completed'
  if (tab === 'progress') return r.status === 'pending' || r.status === 'approved'
  if (tab === 'closed') return r.status === 'rejected' || r.status === 'cancelled'
  return true
}

function ReceiverHistory({ user }: { user: User }) {
  const { requests, getDonationById } = useFood()
  const [tab, setTab] = useState<Tab>('all')

  const mine = useMemo(() => requests.filter((r) => r.requesterId === user.id), [requests, user.id])
  const done = mine.filter((r) => r.status === 'completed')
  const visible = mine.filter((r) => matchesTab(r, tab))

  return (
    <>
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={ClipboardList} label="Total requests" value={mine.length} />
        <StatCard icon={CheckCircle2} label="Food received" value={done.length} hint="Picked up" />
        <StatCard icon={Package} label="Units received" value={done.reduce((s, r) => s + r.quantity, 0)} />
        <StatCard icon={HandHeart} label="Donors who helped" value={new Set(done.map((r) => r.donorId)).size} />
      </section>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${tab === t.id ? 'border-brick bg-brick text-white' : 'border-line bg-white text-muted hover:border-brick hover:text-brick'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={HandHeart} title="Nothing here yet" message="Food you request and receive will be listed here."
          action={<Link to="/explore" className="btn-primary">Find Food</Link>} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {visible.map((r) => {
            const food = getDonationById(r.foodId)
            return (
              <article key={r.id} className="card flex gap-4 p-4">
                <FoodImage src={food?.imageUrl ?? ''} alt={r.foodName} className="h-28 w-28 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{r.foodName}</h3>
                    <span className={`badge capitalize ${requestStatusStyle[r.status]}`}>{r.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    <strong className="text-ink">{r.quantity}</strong> {food?.unit ?? 'units'} · from {food?.donorName ?? 'a donor'} · {formatDate(r.createdAt)}
                  </p>
                  {food ? (
                    <ul className="mt-2 space-y-1 text-xs text-muted">
                      <li className="flex items-center gap-1.5"><MapPin size={13} className="text-brick" /> {food.location}</li>
                      <li className="flex items-center gap-1.5"><Phone size={13} className="text-brick" /> {food.donorPhone}</li>
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-muted">This listing was removed by the donor.</p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

function History() {
  const { user } = useAuth()
  if (!user) return null
  const isDonor = user.role === 'donor'

  return (
    <div className="container-page space-y-6 py-8">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{isDonor ? 'My Donations' : 'Received Food'}</h1>
        <p className="mt-1 text-muted">
          {isDonor ? 'Everything you have donated, and who asked for it.' : 'Everything you have requested and received.'}
        </p>
      </div>
      {isDonor ? <DonorHistory user={user} /> : <ReceiverHistory user={user} />}
    </div>
  )
}

export default History
