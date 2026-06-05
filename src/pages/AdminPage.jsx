import { useState, useEffect, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { useLanguage } from '../hooks/useLanguage'
import { supabase } from '../lib/supabase'
import { branches as BRANCHES_DATA, ALL_SERVICES } from '../data/branches'

// ─── Auth gate ────────────────────────────────────────────────────────────────
function LoginForm({ onLogin }) {
  const { t } = useLanguage()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password })
      if (err) throw err
      onLogin()
    } catch (err) {
      setError(t('admin.login.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-sot-gray flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-sot-dark">{t('admin.login.title')}</h1>
          <p className="text-gray-400 text-sm mt-1">{t('admin.login.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-sot-dark mb-2">{t('admin.login.email')}</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@sunopticaltechnologies.com"
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-sot-dark mb-2">{t('admin.login.password')}</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 disabled:opacity-60"
          >
            {loading ? <><div className="spinner w-4 h-4" /> Signing in…</> : t('admin.login.button')}
          </button>
        </form>
      </div>
    </div>
  )
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    confirmed:  'badge-primary',
    completed:  'badge-success',
    cancelled:  'badge-danger',
  }
  return <span className={`badge ${map[status] || 'badge-warning'} capitalize`}>{status}</span>
}

// ─── Bookings tab ─────────────────────────────────────────────────────────────
function BookingsTab() {
  const { t } = useLanguage()
  const [bookings, setBookings]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [filterBranch, setFilterBranch] = useState('')
  const [filterService, setFilterService] = useState('')
  const [filterStatus, setFilterStatus]   = useState('')
  const [updating, setUpdating]       = useState(null)

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })

      if (filterBranch)  query = query.eq('branch_id', filterBranch)
      if (filterService) query = query.eq('service', filterService)
      if (filterStatus)  query = query.eq('status', filterStatus)

      const { data, error } = await query
      if (error) throw error
      setBookings(data || [])
    } catch (e) {
      console.warn('[SOT Admin] Could not load bookings:', e)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [filterBranch, filterService, filterStatus])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  async function updateStatus(id, newStatus) {
    setUpdating(id)
    try {
      await supabase.from('bookings').update({ status: newStatus }).eq('id', id)
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b))
    } catch (e) {
      console.warn('[SOT Admin] Update failed:', e)
    } finally {
      setUpdating(null)
    }
  }

  const branchName = (id) => BRANCHES_DATA.find(b => b.id === id)?.name || id

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold text-sot-dark">{t('admin.bookings.title')}</h2>
        <button onClick={fetchBookings} className="btn-ghost text-sm py-2 px-4">
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <select className="input-field text-sm" value={filterBranch} onChange={e => setFilterBranch(e.target.value)}>
          <option value="">All Branches</option>
          {BRANCHES_DATA.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select className="input-field text-sm" value={filterService} onChange={e => setFilterService(e.target.value)}>
          <option value="">All Services</option>
          {ALL_SERVICES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
        <select className="input-field text-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {['confirmed', 'completed', 'cancelled'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-gray-400">
          <div className="spinner w-6 h-6" />
          <span>Loading bookings…</span>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/>
          </svg>
          <p className="font-medium">No bookings found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-400 mb-3">{bookings.length} booking{bookings.length !== 1 ? 's' : ''} found</p>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-sot-gray border-b border-gray-100">
                <tr>
                  {['Ref', 'Customer', 'Service', 'Branch', 'Date & Time', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-sot-gray/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{b.booking_ref || b.id?.slice(0,8)}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-sot-dark">{b.customer_name}</div>
                      <div className="text-gray-400 text-xs">{b.customer_phone}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 capitalize">{b.service?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-gray-600">{branchName(b.branch_id)}</td>
                    <td className="px-4 py-3">
                      <div className="text-sot-dark">{b.date}</div>
                      <div className="text-gray-400 text-xs">{b.time_slot}</div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">
                      {updating === b.id ? (
                        <div className="spinner w-4 h-4" />
                      ) : (
                        <select
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-sot-dark bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                          value={b.status}
                          onChange={e => updateStatus(b.id, e.target.value)}
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {bookings.map(b => (
              <div key={b.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="font-bold text-sot-dark">{b.customer_name}</div>
                    <div className="text-xs text-gray-400 font-mono">{b.booking_ref || b.id?.slice(0,8)}</div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="text-sm text-gray-500 space-y-1 mb-3">
                  <div className="capitalize">{b.service?.replace(/_/g, ' ')}</div>
                  <div>{branchName(b.branch_id)}</div>
                  <div>{b.date} · {b.time_slot}</div>
                </div>
                <select
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 text-sot-dark bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                  value={b.status}
                  onChange={e => updateStatus(b.id, e.target.value)}
                  disabled={updating === b.id}
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Branches tab ─────────────────────────────────────────────────────────────
function BranchesTab() {
  const [selected, setSelected] = useState(null)

  return (
    <div>
      <h2 className="text-xl font-bold text-sot-dark mb-6">Branch Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {BRANCHES_DATA.map(branch => (
          <div
            key={branch.id}
            className={`bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all ${
              selected === branch.id ? 'border-primary shadow-sm' : 'border-gray-100 hover:border-primary/40'
            }`}
            onClick={() => setSelected(selected === branch.id ? null : branch.id)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  selected === branch.id ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
                }`}>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                </div>
                <div>
                  <div className="font-bold text-sot-dark text-sm">{branch.name}</div>
                  <div className="text-gray-400 text-xs">{branch.address}</div>
                </div>
              </div>
              <span className="text-xs bg-sot-gray text-gray-500 px-2 py-1 rounded-full shrink-0">
                {branch.services?.length || 0} services
              </span>
            </div>

            {selected === branch.id && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Services Offered</div>
                <div className="flex flex-wrap gap-1.5">
                  {(branch.services || []).map(s => (
                    <span key={s} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">
                      {s.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                  <a href={`tel:${branch.phone}`} className="flex items-center gap-1 hover:text-primary">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                    {branch.phone}
                  </a>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-4 text-center">
        To edit branch details, update <code className="bg-gray-100 px-1 rounded">/src/data/branches.js</code> or manage via your Supabase dashboard.
      </p>
    </div>
  )
}

// ─── Stats cards ──────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-sot-dark">{value}</div>
      <div className="text-sm text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const { t } = useLanguage()
  const [session, setSession] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [activeTab, setActiveTab] = useState('bookings')
  const [stats, setStats] = useState({ total: 0, confirmed: 0, completed: 0, cancelled: 0 })

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setCheckingAuth(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    supabase.from('bookings').select('status').then(({ data }) => {
      if (!data) return
      setStats({
        total:     data.length,
        confirmed: data.filter(b => b.status === 'confirmed').length,
        completed: data.filter(b => b.status === 'completed').length,
        cancelled: data.filter(b => b.status === 'cancelled').length,
      })
    })
  }, [session])

  async function logout() {
    await supabase.auth.signOut()
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-sot-gray flex items-center justify-center">
        <div className="spinner w-8 h-8" />
      </div>
    )
  }

  if (!session) {
    return <LoginForm onLogin={() => {}} />
  }

  const tabs = [
    { id: 'bookings', label: t('admin.nav.bookings'), icon: '📋' },
    { id: 'branches', label: t('admin.nav.branches'), icon: '📍' },
  ]

  return (
    <>
      <Helmet>
        <title>Admin Dashboard — Sun Optical Technologies</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-sot-gray">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
          <div className="container-sot py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                </svg>
              </div>
              <div>
                <div className="font-bold text-sot-dark text-sm leading-tight">SOT Admin</div>
                <div className="text-xs text-gray-400 leading-tight hidden sm:block">{session.user.email}</div>
              </div>
            </div>
            <button onClick={logout} className="btn-ghost text-sm py-2 px-4 text-red-500 hover:bg-red-50">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
              </svg>
              {t('admin.nav.logout')}
            </button>
          </div>
        </header>

        <div className="container-sot py-8">

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            <StatCard
              icon={<svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>}
              label="Total Bookings" value={stats.total} color="bg-primary/10"
            />
            <StatCard
              icon={<svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>}
              label="Confirmed" value={stats.confirmed} color="bg-blue-50"
            />
            <StatCard
              icon={<svg className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>}
              label="Completed" value={stats.completed} color="bg-green-50"
            />
            <StatCard
              icon={<svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/></svg>}
              label="Cancelled" value={stats.cancelled} color="bg-red-50"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white rounded-2xl border border-gray-100 p-1.5 mb-6 w-fit shadow-sm">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-gray-500 hover:text-sot-dark hover:bg-sot-gray'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
            {activeTab === 'bookings' && <BookingsTab />}
            {activeTab === 'branches' && <BranchesTab />}
          </div>

        </div>
      </div>
    </>
  )
}