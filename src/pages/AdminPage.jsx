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
    } catch {
      setError(t('admin.login.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-sot-gray flex items-center justify-center px-4">
      <div className="w-full max-w-md">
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
            <input type="email" className="input-field" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="admin@sunopticaltechnologies.com" required autoComplete="email" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-sot-dark mb-2">{t('admin.login.password')}</label>
            <input type="password" className="input-field" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required autoComplete="current-password" />
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">{error}</div>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 disabled:opacity-60">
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
    confirmed: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-600',
    pending:   'bg-yellow-100 text-yellow-700',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

// ─── Bookings table (shared by both roles) ────────────────────────────────────
function BookingsTab({ forceBranchId = null, isBranchAdmin = false }) {
  const { t } = useLanguage()
  const [bookings, setBookings]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [filterBranch, setFilterBranch]   = useState(forceBranchId || '')
  const [filterService, setFilterService] = useState('')
  const [filterStatus, setFilterStatus]   = useState('')
  const [updating, setUpdating]           = useState(null)

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .order('date', { ascending: true })
        .order('time_slot', { ascending: true })

      const branchFilter = forceBranchId || filterBranch
      if (branchFilter)  query = query.eq('branch_id', branchFilter)
      if (filterService) query = query.eq('service', filterService)
      if (filterStatus)  query = query.eq('status', filterStatus)

      const { data, error } = await query
      if (error) throw error
      setBookings(data || [])
    } catch (e) {
      console.error('[SOT Admin] Could not load bookings:', e)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [forceBranchId, filterBranch, filterService, filterStatus])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  async function updateStatus(id, newStatus) {
    setUpdating(id)
    try {
      const { error } = await supabase.from('bookings').update({ status: newStatus }).eq('id', id)
      if (error) throw error
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b))
    } catch (e) {
      console.error('[SOT Admin] Update failed:', e)
      alert('Failed to update status. Please try again.')
    } finally {
      setUpdating(null)
    }
  }

  const branchName = (id) => BRANCHES_DATA.find(b => b.id === id)?.name || id

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-sot-dark">{t('admin.bookings.title')}</h2>
          {isBranchAdmin && (
            <p className="text-sm text-gray-400 mt-0.5">
              Showing bookings for <span className="font-semibold text-primary">{branchName(forceBranchId)}</span>
            </p>
          )}
        </div>
        <button onClick={fetchBookings} className="btn-ghost text-sm py-2 px-4">
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className={`grid grid-cols-1 gap-3 mb-6 ${isBranchAdmin ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
        {/* Branch filter — hidden for branch admins (they only see their branch) */}
        {!isBranchAdmin && (
          <select className="input-field text-sm" value={filterBranch} onChange={e => setFilterBranch(e.target.value)}>
            <option value="">All Branches</option>
            {BRANCHES_DATA.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        )}
        <select className="input-field text-sm" value={filterService} onChange={e => setFilterService(e.target.value)}>
          <option value="">All Services</option>
          {ALL_SERVICES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
        {/* FIX: added 'pending' to the status filter to match StatusBadge */}
        <select className="input-field text-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending', 'confirmed', 'completed', 'cancelled'].map(s => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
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
                  {['Ref', 'Customer', 'Service', ...(isBranchAdmin ? [] : ['Branch']), 'Date & Time', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-sot-gray/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{b.booking_ref || b.id?.slice(0, 8)}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-sot-dark">{b.customer_name}</div>
                      <div className="text-gray-400 text-xs">{b.customer_phone}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 capitalize">{b.service?.replace(/_/g, ' ')}</td>
                    {!isBranchAdmin && (
                      <td className="px-4 py-3 text-gray-600 text-xs">{branchName(b.branch_id)}</td>
                    )}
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
                          <option value="pending">Pending</option>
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
                    <div className="text-xs text-gray-400 font-mono">{b.booking_ref || b.id?.slice(0, 8)}</div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="text-sm text-gray-500 space-y-1 mb-3">
                  <div className="capitalize">{b.service?.replace(/_/g, ' ')}</div>
                  {!isBranchAdmin && <div>{branchName(b.branch_id)}</div>}
                  <div>{b.date} · {b.time_slot}</div>
                  <div>{b.customer_phone}</div>
                </div>
                <select
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 text-sot-dark bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                  value={b.status}
                  onChange={e => updateStatus(b.id, e.target.value)}
                  disabled={updating === b.id}
                >
                  <option value="pending">Pending</option>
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

// ─── Branches overview tab (super admin only) ─────────────────────────────────
function BranchesTab({ onViewBookings }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-sot-dark mb-2">Branch Overview</h2>
      <p className="text-gray-400 text-sm mb-6">Click a branch to view its appointments.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {BRANCHES_DATA.map(branch => (
          <button
            key={branch.id}
            onClick={() => onViewBookings(branch.id)}
            className="text-left bg-white rounded-2xl border-2 border-gray-100 hover:border-primary/50 hover:shadow-sm p-5 transition-all group"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-all">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                </div>
                <div>
                  <div className="font-bold text-sot-dark text-sm">{branch.name}</div>
                  <div className="text-gray-400 text-xs">{branch.address}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs bg-sot-gray text-gray-500 px-2 py-1 rounded-full">
                  {branch.services?.length || 0} services
                </span>
                <svg className="w-4 h-4 text-gray-300 group-hover:text-primary transition-colors" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Branch bookings drilldown (super admin clicking a branch) ────────────────
function BranchBookingsTab({ branchId, onBack }) {
  const branch = BRANCHES_DATA.find(b => b.id === branchId)
  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-6 transition-colors">
        <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd"/>
        </svg>
        Back to all branches
      </button>
      <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
        <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-sot-dark">{branch?.name}</h2>
          <p className="text-gray-400 text-sm">{branch?.address}</p>
        </div>
      </div>
      <BookingsTab forceBranchId={branchId} isBranchAdmin={false} />
    </div>
  )
}

// ─── Sub-admin management tab (super admin only) ──────────────────────────────
function SubAdminsTab() {
  const [subAdmins, setSubAdmins]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [showForm, setShowForm]     = useState(false)
  const [formData, setFormData]     = useState({ email: '', password: '', branchId: '' })
  const [formError, setFormError]   = useState(null)
  const [creating, setCreating]     = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  const fetchSubAdmins = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('branch_admins')
        .select('id, user_id, branch_id, email, created_at')
        .order('created_at', { ascending: false })
      if (error) throw error
      setSubAdmins(data || [])
    } catch (e) {
      console.error('[SOT Admin] Could not load sub-admins:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSubAdmins() }, [fetchSubAdmins])

  async function createBranchAdmin(e) {
    e.preventDefault()
    setFormError(null)
    setSuccessMsg(null)

    if (!formData.email || !formData.password || !formData.branchId) {
      setFormError('All fields are required.')
      return
    }
    if (formData.password.length < 8) {
      setFormError('Password must be at least 8 characters.')
      return
    }

    setCreating(true)
    try {
      // Get the current session token to authenticate the Edge Function call
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated.')

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-branch-admin`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            email:    formData.email,
            password: formData.password,
            branchId: formData.branchId,
          }),
        }
      )

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to create branch admin.')

      setSuccessMsg(`Account created for ${formData.email} — they can now log in.`)
      setFormData({ email: '', password: '', branchId: '' })
      setShowForm(false)
      await fetchSubAdmins()
    } catch (e) {
      setFormError(e.message || 'Something went wrong. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  async function removeSubAdmin(id, userId) {
    if (!confirm('Remove this branch admin? They will lose access immediately.')) return
    setDeletingId(id)
    try {
      // Remove from branch_admins table
      const { error } = await supabase.from('branch_admins').delete().eq('id', id)
      if (error) throw error
      setSubAdmins(prev => prev.filter(a => a.id !== id))
    } catch (e) {
      console.error('[SOT Admin] Delete failed:', e)
      alert('Failed to remove admin. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  const branchName = (id) => BRANCHES_DATA.find(b => b.id === id)?.name || id

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-sot-dark">Branch Admins</h2>
          <p className="text-gray-400 text-sm mt-0.5">Each branch admin can only see and manage their own branch.</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setFormError(null); setSuccessMsg(null) }}
          className="btn-primary text-sm py-2.5 px-5"
        >
          {showForm ? 'Cancel' : '+ Add Admin'}
        </button>
      </div>

      {/* Success message */}
      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
          </svg>
          {successMsg}
        </div>
      )}

      {/* Create form */}
      {showForm && (
        <div className="bg-sot-gray rounded-2xl border border-gray-200 p-6 mb-6">
          <h3 className="font-bold text-sot-dark mb-1">New Branch Admin</h3>
          <p className="text-gray-400 text-sm mb-4">Fill in the details below — the account will be created instantly.</p>

          <form onSubmit={createBranchAdmin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-sot-dark mb-1.5">Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="branchadmin@sunopticaltechnologies.com"
                value={formData.email}
                onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-sot-dark mb-1.5">Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={e => setFormData(prev => ({ ...prev, password: e.target.value }))}
                required
                minLength={8}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-sot-dark mb-1.5">Assign to Branch</label>
              <select
                className="input-field"
                value={formData.branchId}
                onChange={e => setFormData(prev => ({ ...prev, branchId: e.target.value }))}
                required
              >
                <option value="">Select a branch…</option>
                {BRANCHES_DATA.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">{formError}</div>
            )}
            <button type="submit" disabled={creating} className="btn-primary disabled:opacity-60">
              {creating
                ? <><div className="spinner w-4 h-4" /> Creating account…</>
                : 'Create Branch Admin'}
            </button>
          </form>
        </div>
      )}

      {/* Sub-admins list */}
      {loading ? (
        <div className="flex items-center justify-center py-12 gap-3 text-gray-400">
          <div className="spinner w-5 h-5" />
          <span>Loading admins…</span>
        </div>
      ) : subAdmins.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
          </svg>
          <p className="font-medium">No branch admins yet</p>
          <p className="text-sm mt-1">Add your first branch admin above</p>
        </div>
      ) : (
        <div className="space-y-3">
          {subAdmins.map(admin => (
            <div key={admin.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-sot-dark text-sm">{branchName(admin.branch_id)}</div>
                  <div className="text-xs text-gray-400">{admin.email || `${admin.user_id?.slice(0, 16)}…`}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">
                  Branch Admin
                </span>
                <button
                  onClick={() => removeSubAdmin(admin.id, admin.user_id)}
                  disabled={deletingId === admin.id}
                  className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors disabled:opacity-50"
                  title="Remove admin"
                >
                  {deletingId === admin.id
                    ? <div className="spinner w-4 h-4" />
                    : <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/>
                      </svg>
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Stats cards ──────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>{icon}</div>
      <div className="text-2xl font-bold text-sot-dark">{value}</div>
      <div className="text-sm text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const { t } = useLanguage()
  const [session, setSession]                 = useState(null)
  const [checkingAuth, setCheckingAuth]       = useState(true)
  const [role, setRole]                       = useState(null)  // 'super' | 'branch'
  const [branchAdminData, setBranchAdminData] = useState(null) // { branch_id }
  const [activeTab, setActiveTab]             = useState('bookings')
  const [selectedBranch, setSelectedBranch]   = useState(null)
  const [stats, setStats]                     = useState({ total: 0, confirmed: 0, completed: 0, cancelled: 0 })

  // ── Auth listener ──────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setCheckingAuth(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) { setRole(null); setBranchAdminData(null) }
    })
    return () => subscription.unsubscribe()
  }, [])

  // ── Role detection ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!session) return
    supabase
      .from('branch_admins')
      .select('branch_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setRole('branch')
          setBranchAdminData(data)
          setActiveTab('bookings')
        } else {
          setRole('super')
          setActiveTab('bookings')
        }
      })
  }, [session])

  // ── Stats ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!session || !role) return
    let query = supabase.from('bookings').select('status, branch_id')
    if (role === 'branch' && branchAdminData) {
      query = query.eq('branch_id', branchAdminData.branch_id)
    }
    query.then(({ data }) => {
      if (!data) return
      setStats({
        total:     data.length,
        confirmed: data.filter(b => b.status === 'confirmed').length,
        completed: data.filter(b => b.status === 'completed').length,
        cancelled: data.filter(b => b.status === 'cancelled').length,
      })
    })
  }, [session, role, branchAdminData])

  async function logout() {
    await supabase.auth.signOut()
  }

  if (checkingAuth || (session && !role)) {
    return (
      <div className="min-h-screen bg-sot-gray flex items-center justify-center">
        <div className="spinner w-8 h-8" />
      </div>
    )
  }

  if (!session) return <LoginForm onLogin={() => {}} />

  // ── Tab config by role ─────────────────────────────────────────────────────
  const superAdminTabs = [
    { id: 'bookings',   label: t('admin.nav.bookings'), icon: '📋' },
    { id: 'branches',   label: t('admin.nav.branches'), icon: '📍' },
    { id: 'subadmins',  label: 'Branch Admins',         icon: '👥' },
  ]
  const branchAdminTabs = [
    { id: 'bookings', label: t('admin.nav.bookings'), icon: '📋' },
  ]
  const tabs = role === 'super' ? superAdminTabs : branchAdminTabs

  const branchName = BRANCHES_DATA.find(b => b.id === branchAdminData?.branch_id)?.name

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
                <div className="font-bold text-sot-dark text-sm leading-tight">
                  SOT {role === 'branch' ? `${branchName || 'Branch'} Admin` : 'Super Admin'}
                </div>
                <div className="text-xs text-gray-400 leading-tight hidden sm:block">{session.user.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {role === 'super' && (
                <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold hidden sm:block">
                  Super Admin
                </span>
              )}
              {role === 'branch' && branchName && (
                <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold hidden sm:block">
                  {branchName}
                </span>
              )}
              <button onClick={logout} className="btn-ghost text-sm py-2 px-4 text-red-500 hover:bg-red-50">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                </svg>
                {t('admin.nav.logout')}
              </button>
            </div>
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
              icon={<svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>}
              label="Confirmed" value={stats.confirmed} color="bg-blue-50"
            />
            <StatCard
              icon={<svg className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>}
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
                onClick={() => { setActiveTab(tab.id); setSelectedBranch(null) }}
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
            {activeTab === 'bookings' && role === 'branch' && (
              <BookingsTab forceBranchId={branchAdminData?.branch_id} isBranchAdmin={true} />
            )}
            {activeTab === 'bookings' && role === 'super' && (
              <BookingsTab forceBranchId={null} isBranchAdmin={false} />
            )}

            {activeTab === 'branches' && !selectedBranch && (
              <BranchesTab onViewBookings={(branchId) => setSelectedBranch(branchId)} />
            )}
            {activeTab === 'branches' && selectedBranch && (
              <BranchBookingsTab branchId={selectedBranch} onBack={() => setSelectedBranch(null)} />
            )}

            {activeTab === 'subadmins' && <SubAdminsTab />}
          </div>

        </div>
      </div>
    </>
  )
}