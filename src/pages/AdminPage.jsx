import { useState, useEffect, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { useLanguage } from '../hooks/useLanguage'
import { supabase } from '../lib/supabase'
import { useBranches } from '../hooks/useBranches'
import { useServices, serviceName, ServiceIcon, getColorClasses } from '../hooks/useServices'
import ServicesTab from './ServicesTab'
import ProductsTab from './ProductsTab'
import { useProducts } from '../hooks/useProducts'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'

// ─── Dark mode hook ───────────────────────────────────────────────────────────
function useDarkMode() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('sot-admin-theme') === 'dark' } catch { return false }
  })
  useEffect(() => {
    const root = document.documentElement
    if (dark) { root.classList.add('dark') } else { root.classList.remove('dark') }
    try { localStorage.setItem('sot-admin-theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])
  return [dark, setDark]
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = {
  eye:         <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>,
  calendar:    <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/>,
  check:       <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>,
  checkCircle: <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>,
  x:           <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>,
  pin:         <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>,
  users:       <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>,
  logout:      <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>,
  refresh:     <><path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd"/></>,
  trash:       <><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></>,
  chevronR:    <><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/></>,
  chevronL:    <><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd"/></>,
  menu:        <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>,
  plus:        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/>,
  checkSuccess:<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>,
  chart:       <path d="M5 12H3v9h2v-9zm4-5H7v14h2V7zm4 3h-2v11h2V10zm4-7h-2v18h2V3z"/>,
  sun:         <path d="M12 7a5 5 0 100 10A5 5 0 0012 7zm0-5a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm0 17a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM4.22 4.22a1 1 0 011.42 0l.7.7a1 1 0 11-1.42 1.42l-.7-.7a1 1 0 010-1.42zm13.44 13.44a1 1 0 011.42 0l.7.7a1 1 0 11-1.42 1.42l-.7-.7a1 1 0 010-1.42zM3 11a1 1 0 110 2H2a1 1 0 110-2h1zm19 0a1 1 0 110 2h-1a1 1 0 110-2h1zM5.64 17.66l-.7.7a1 1 0 11-1.42-1.42l.7-.7a1 1 0 011.42 1.42zm12.02-12.02l.7-.7a1 1 0 111.42 1.42l-.7.7a1 1 0 11-1.42-1.42z"/>,
  moon:        <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>,
  list:        <path fillRule="evenodd" d="M3 5a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V5zm5 .5a1 1 0 011-1h9a1 1 0 110 2H9a1 1 0 01-1-1zM3 11a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zm5 .5a1 1 0 011-1h9a1 1 0 110 2H9a1 1 0 01-1-1zM3 17a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zm5 .5a1 1 0 011-1h9a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd"/>,
  tag:         <path d="M20.59 13.41L13.42 20.58c-.36.36-.86.58-1.41.58s-1.05-.22-1.41-.58L2 12V2h10l8.59 8.59c.78.78.78 2.04 0 2.82zM6.5 5C5.67 5 5 5.67 5 6.5S5.67 8 6.5 8 8 7.33 8 6.5 7.33 5 6.5 5z"/>,
}

function Ico({ d, size = 'w-5 h-5', vb = '0 0 24 24' }) {
  return (
    <svg className={size} viewBox={vb} fill="currentColor">
      {typeof d === 'string' ? <path d={d} /> : d}
    </svg>
  )
}

// ─── Dark mode toggle button ──────────────────────────────────────────────────
function DarkToggle({ dark, setDark }) {
  return (
    <button
      onClick={() => setDark(d => !d)}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary/40"
      style={{ background: dark ? '#29ABE2' : '#e2e8f0' }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow flex items-center justify-center transition-transform duration-300"
        style={{ transform: dark ? 'translateX(20px)' : 'translateX(0)' }}
      >
        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"
          style={{ color: dark ? '#1d6fa3' : '#f59e0b' }}>
          {dark ? <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/> : <path d="M12 7a5 5 0 100 10A5 5 0 0012 7zm0-5a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm0 17a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM4.22 4.22a1 1 0 011.42 0l.7.7a1 1 0 11-1.42 1.42l-.7-.7a1 1 0 010-1.42zm13.44 13.44a1 1 0 011.42 0l.7.7a1 1 0 11-1.42 1.42l-.7-.7a1 1 0 010-1.42zM3 11a1 1 0 110 2H2a1 1 0 110-2h1zm19 0a1 1 0 110 2h-1a1 1 0 110-2h1zM5.64 17.66l-.7.7a1 1 0 11-1.42-1.42l.7-.7a1 1 0 011.42 1.42zm12.02-12.02l.7-.7a1 1 0 111.42 1.42l-.7.7a1 1 0 11-1.42-1.42z"/>}
        </svg>
      </span>
    </button>
  )
}

// ─── Chart colours ────────────────────────────────────────────────────────────
const CHART_COLORS   = ['#6366f1','#22d3ee','#f59e0b','#10b981','#f43f5e','#a78bfa','#fb923c','#34d399']
const STATUS_COLORS  = { confirmed:'#3b82f6', completed:'#10b981', cancelled:'#ef4444', pending:'#f59e0b' }

// ─── Custom tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-xl px-3 py-2 shadow-xl border border-white/10">
      {label && <p className="font-semibold mb-1 text-gray-300">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill || '#fff' }}>
          {p.name}: <span className="font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  )
}

// ─── Auth gate ────────────────────────────────────────────────────────────────
function LoginForm({ onLogin }) {
  const { t } = useLanguage()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password })
      if (err) throw err
      onLogin()
    } catch { setError(t('admin.login.error')) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%)' }}>
      <div className="hidden lg:flex flex-col justify-between w-[440px] p-12 border-r border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
            <Ico d={Icon.eye} size="w-5 h-5" />
          </div>
          <span className="text-white font-bold tracking-tight">Sun Optical Technologies</span>
        </div>
        <div>
          <p className="text-white/30 text-xs uppercase tracking-widest mb-4 font-semibold">Operations Portal</p>
          <h2 className="text-3xl font-bold text-white leading-snug mb-3">Manage bookings<br />across all branches</h2>
          <p className="text-white/40 text-sm leading-relaxed">Real-time appointment tracking, branch-level access control, and full booking lifecycle management.</p>
        </div>
        <p className="text-white/20 text-xs">© {new Date().getFullYear()} Sun Optical Technologies</p>
      </div>
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center"><Ico d={Icon.eye} size="w-5 h-5"/></div>
            <span className="text-white font-bold">Sun Optical Technologies</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">{t('admin.login.title')}</h1>
          <p className="text-white/40 text-sm mb-8">{t('admin.login.subtitle')}</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">{t('admin.login.email')}</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@sunopticaltechnologies.com" required autoComplete="email"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-primary transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">{t('admin.login.password')}</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required autoComplete="current-password"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-primary transition-all" />
            </div>
            {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3">{error}</div>}
            <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 rounded-xl font-semibold text-sm disabled:opacity-50">
              {loading ? <span className="flex items-center justify-center gap-2"><div className="spinner w-4 h-4"/>Signing in…</span> : t('admin.login.button')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const styles = {
    confirmed: 'bg-blue-50   dark:bg-blue-900/30   text-blue-700   dark:text-blue-300   ring-1 ring-blue-200   dark:ring-blue-700',
    completed: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-700',
    cancelled: 'bg-red-50    dark:bg-red-900/30     text-red-600    dark:text-red-300     ring-1 ring-red-200    dark:ring-red-700',
    pending:   'bg-amber-50  dark:bg-amber-900/30   text-amber-700  dark:text-amber-300   ring-1 ring-amber-200  dark:ring-amber-700',
  }
  const dots = { confirmed:'bg-blue-500', completed:'bg-emerald-500', cancelled:'bg-red-500', pending:'bg-amber-500' }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${styles[status] || 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 ring-1 ring-gray-200 dark:ring-gray-600'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status] || 'bg-gray-400'}`} />
      {status}
    </span>
  )
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, accent, darkAccent }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md dark:hover:shadow-gray-900/40 transition-shadow">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${accent} ${darkAccent}`}>{icon}</div>
      <div className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-0.5">{value}</div>
      <div className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">{label}</div>
    </div>
  )
}

// ─── Analytics Tab ────────────────────────────────────────────────────────────
function AnalyticsTab({ forceBranchId = null, branches = [] }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange]     = useState('30')

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase.from('bookings').select('branch_id, service, status, date, created_at')
      if (forceBranchId) query = query.eq('branch_id', forceBranchId)
      if (range !== 'all') {
        const since = new Date(); since.setDate(since.getDate() - parseInt(range))
        query = query.gte('date', since.toISOString().split('T')[0])
      }
      const { data: rows, error } = await query
      if (error) throw error
      const branchMap = {}
      rows.forEach(r => { const name = branches.find(b => b.id === r.branch_id)?.name || r.branch_id; branchMap[name] = (branchMap[name] || 0) + 1 })
      const byBranch = Object.entries(branchMap).map(([name, count]) => ({ name: name.replace('Sun Optical ', ''), count })).sort((a,b)=>b.count-a.count)
      const serviceMap = {}
      rows.forEach(r => { const name = r.service?.replace(/_/g,' ') || 'Unknown'; serviceMap[name] = (serviceMap[name] || 0) + 1 })
      const byService = Object.entries(serviceMap).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count).slice(0,8)
      const statusMap = {}
      rows.forEach(r => { statusMap[r.status] = (statusMap[r.status] || 0) + 1 })
      const byStatus = Object.entries(statusMap).map(([name,value])=>({name,value}))
      const weekMap = {}
      rows.forEach(r => {
        if (!r.date) return
        const d = new Date(r.date); const day = d.getDay(); const diff = d.getDate() - day + (day===0?-6:1)
        const monday = new Date(d.setDate(diff)); const key = monday.toISOString().split('T')[0]
        weekMap[key] = (weekMap[key] || 0) + 1
      })
      const overTime = Object.entries(weekMap).sort((a,b)=>a[0].localeCompare(b[0])).map(([date,bookings])=>({date:date.slice(5),bookings}))
      const dayMap = { Mon:0,Tue:0,Wed:0,Thu:0,Fri:0,Sat:0,Sun:0 }
      const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
      rows.forEach(r => { if (!r.date) return; const d = new Date(r.date); dayMap[dayNames[d.getDay()]]++ })
      const byDay = Object.entries(dayMap).map(([day,count])=>({day,count}))
      setData({ byBranch, byService, byStatus, overTime, byDay, total: rows.length })
    } catch(e) { console.error('[SOT Analytics]', e) }
    finally { setLoading(false) }
  }, [forceBranchId, range, branches])

  useEffect(() => { fetchAnalytics() }, [fetchAnalytics])

  const cardCls = 'bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6'

  if (loading) return (
    <div className="flex items-center justify-center py-24 gap-3 text-gray-300 dark:text-gray-600">
      <div className="spinner w-6 h-6"/><span className="text-sm">Crunching the numbers…</span>
    </div>
  )

  if (!data || data.total === 0) return (
    <div className="text-center py-24">
      <div className="w-14 h-14 bg-gray-50 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4 text-gray-300 dark:text-gray-500">
        <Ico d={Icon.chart} size="w-7 h-7"/>
      </div>
      <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">No data yet</p>
      <p className="text-sm text-gray-400 dark:text-gray-500">Analytics will appear once bookings come in</p>
    </div>
  )

  const topBranch  = data.byBranch[0]
  const topService = data.byService[0]
  const topDay     = [...data.byDay].sort((a,b)=>b.count-a.count)[0]

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <select value={range} onChange={e => setRange(e.target.value)}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="all">All time</option>
        </select>
      </div>

      {/* Insight pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {topBranch && (
          <div className="bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800 rounded-2xl px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/60 rounded-xl flex items-center justify-center shrink-0 text-indigo-600 dark:text-indigo-400">
              <Ico d={Icon.pin} size="w-5 h-5"/>
            </div>
            <div>
              <p className="text-xs font-bold text-indigo-400 dark:text-indigo-500 uppercase tracking-wider mb-0.5">Busiest Branch</p>
              <p className="font-bold text-indigo-900 dark:text-indigo-200 text-sm">{topBranch.name}</p>
              <p className="text-xs text-indigo-500 dark:text-indigo-400">{topBranch.count} bookings</p>
            </div>
          </div>
        )}
        {topService && (
          <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-800 rounded-2xl px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/60 rounded-xl flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
              <Ico d={Icon.checkCircle} size="w-5 h-5"/>
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-400 dark:text-emerald-500 uppercase tracking-wider mb-0.5">Top Service</p>
              <p className="font-bold text-emerald-900 dark:text-emerald-200 text-sm capitalize">{topService.name}</p>
              <p className="text-xs text-emerald-500 dark:text-emerald-400">{topService.count} bookings</p>
            </div>
          </div>
        )}
        {topDay && (
          <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-800 rounded-2xl px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/60 rounded-xl flex items-center justify-center shrink-0 text-amber-600 dark:text-amber-400">
              <Ico d={Icon.calendar} size="w-5 h-5"/>
            </div>
            <div>
              <p className="text-xs font-bold text-amber-400 dark:text-amber-500 uppercase tracking-wider mb-0.5">Peak Day</p>
              <p className="font-bold text-amber-900 dark:text-amber-200 text-sm">{topDay.day}</p>
              <p className="text-xs text-amber-500 dark:text-amber-400">{topDay.count} bookings avg</p>
            </div>
          </div>
        )}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Bookings over time */}
        <div className={`${cardCls} lg:col-span-2`}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Bookings Over Time</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">Weekly booking volume</p>
          {data.overTime.length < 2 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">Not enough data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.overTime} margin={{ top:5,right:10,left:-20,bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false}/>
                <Tooltip content={<ChartTooltip/>}/>
                <Line type="monotone" dataKey="bookings" stroke="#6366f1" strokeWidth={2.5} dot={{ fill:'#6366f1',r:3 }} activeDot={{ r:5 }} name="Bookings"/>
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bookings by branch */}
        <div className={cardCls}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Bookings by Branch</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">Which location is busiest</p>
          {data.byBranch.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.byBranch} layout="vertical" margin={{ top:0,right:10,left:0,bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false}/>
                <XAxis type="number" tick={{ fontSize:11,fill:'#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false}/>
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize:11,fill:'#94a3b8' }} axisLine={false} tickLine={false}/>
                <Tooltip content={<ChartTooltip/>}/>
                <Bar dataKey="count" name="Bookings" radius={[0,6,6,0]}>
                  {data.byBranch.map((_,i) => <Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status breakdown */}
        <div className={cardCls}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Status Breakdown</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">Confirmed vs completed vs cancelled</p>
          {data.byStatus.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No data</p>
          ) : (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={data.byStatus} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" nameKey="name" paddingAngle={3}>
                    {data.byStatus.map((entry,i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || CHART_COLORS[i]}/>)}
                  </Pie>
                  <Tooltip content={<ChartTooltip/>}/>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 shrink-0">
                {data.byStatus.map((s,i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: STATUS_COLORS[s.name] || CHART_COLORS[i] }}/>
                    <span className="text-gray-500 dark:text-gray-400 capitalize">{s.name}</span>
                    <span className="font-bold text-gray-800 dark:text-gray-200 ml-auto pl-3">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top services */}
        <div className={cardCls}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Top Services</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">Most booked services</p>
          {data.byService.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No data</p>
          ) : (
            <div className="space-y-3">
              {data.byService.map((s,i) => {
                const pct = Math.round((s.count / data.total) * 100)
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300 capitalize truncate pr-2">{s.name}</span>
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 shrink-0">{s.count} <span className="text-gray-300 dark:text-gray-600 font-normal">({pct}%)</span></span>
                    </div>
                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width:`${pct}%`, background: CHART_COLORS[i%CHART_COLORS.length] }}/>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Busiest days */}
        <div className={cardCls}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Busiest Days</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">Booking volume by day of week</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data.byDay} margin={{ top:0,right:0,left:-20,bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false}/>
              <XAxis dataKey="day" tick={{ fontSize:11,fill:'#94a3b8' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11,fill:'#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip content={<ChartTooltip/>}/>
              <Bar dataKey="count" name="Bookings" radius={[4,4,0,0]}>
                {data.byDay.map((entry,i) => (
                  <Cell key={i} fill={entry.count === Math.max(...data.byDay.map(d=>d.count)) ? '#6366f1' : '#312e81'}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

// ─── Bookings Tab ─────────────────────────────────────────────────────────────
function BookingsTab({ forceBranchId = null, isBranchAdmin = false, branches = [], services = [] }) {
  const { t, language } = useLanguage()
  const [bookings, setBookings]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [filterBranch, setFilterBranch]   = useState(forceBranchId || '')
  const [filterService, setFilterService] = useState('')
  const [filterStatus, setFilterStatus]   = useState('')
  const [filterDate, setFilterDate]       = useState('')
  const [updating, setUpdating]           = useState(null)
  const [page, setPage]                   = useState(1)
  const PAGE_SIZE = 10

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase.from('bookings').select('*').order('date',{ascending:false}).order('time_slot',{ascending:false})
      const bf = forceBranchId || filterBranch
      if (bf)            query = query.eq('branch_id', bf)
      if (filterService) query = query.eq('service', filterService)
      if (filterStatus)  query = query.eq('status', filterStatus)
      if (filterDate)    query = query.eq('date', filterDate)
      const { data, error } = await query
      if (error) throw error
      setBookings(data || [])
    } catch(e) { console.error('[SOT] bookings:', e); setBookings([]) }
    finally { setLoading(false) }
  }, [forceBranchId, filterBranch, filterService, filterStatus, filterDate])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  // Reset to page 1 whenever filters change or the underlying data changes
  useEffect(() => { setPage(1) }, [forceBranchId, filterBranch, filterService, filterStatus, filterDate, bookings.length])

  const totalPages = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagedBookings = bookings.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  // Windowed page numbers: first, last, current ±1, with '…' gaps for the rest
  const pageNumbers = (() => {
    const maxButtons = 7
    if (totalPages <= maxButtons) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const nums = new Set([1, totalPages, currentPage, currentPage - 1, currentPage + 1])
    const sorted = [...nums].filter(n => n >= 1 && n <= totalPages).sort((a, b) => a - b)
    const withGaps = []
    sorted.forEach((n, i) => {
      if (i > 0 && n - sorted[i - 1] > 1) withGaps.push('…')
      withGaps.push(n)
    })
    return withGaps
  })()

  async function updateStatus(id, newStatus) {
    setUpdating(id)
    try {
      const { error } = await supabase.from('bookings').update({ status: newStatus }).eq('id', id)
      if (error) throw error
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b))
    } catch(e) { console.error('[SOT] update:', e); alert('Failed to update.') }
    finally { setUpdating(null) }
  }

  const branchName = (id) => branches.find(b => b.id === id)?.name || id
  const serviceLabel = (id) => {
    const svc = services.find(s => s.id === id)
    return svc ? serviceName(svc, language) : id?.replace(/_/g, ' ')
  }
  const sel = 'w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer'

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('admin.bookings.title')}</h2>
          {isBranchAdmin && <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">Filtered to <span className="font-semibold text-primary">{branchName(forceBranchId)}</span></p>}
        </div>
        <button onClick={fetchBookings} className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 transition-all">
          <Ico d={Icon.refresh} size="w-4 h-4" vb="0 0 20 20"/> Refresh
        </button>
      </div>

      <div className={`grid grid-cols-1 gap-3 mb-6 ${isBranchAdmin ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
        {!isBranchAdmin && (
          <select className={sel} value={filterBranch} onChange={e => setFilterBranch(e.target.value)}>
            <option value="">All Branches</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        )}
        <select className={sel} value={filterService} onChange={e => setFilterService(e.target.value)}>
          <option value="">All Services</option>
          {services.map(s => <option key={s.id} value={s.id}>{serviceName(s, language)}</option>)}
        </select>
        <select className={sel} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending','confirmed','completed','cancelled'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <div className="relative">
          <input
            type="date"
            className={`${sel} pr-8`}
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
          />
          {filterDate && (
            <button
              type="button"
              onClick={() => setFilterDate('')}
              title="Clear date filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <Ico d={Icon.x} size="w-4 h-4" vb="0 0 20 20"/>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 gap-3 text-gray-300 dark:text-gray-600"><div className="spinner w-6 h-6"/><span className="text-sm">Loading…</span></div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-14 h-14 bg-gray-50 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4 text-gray-300 dark:text-gray-500"><Ico d={Icon.calendar} size="w-7 h-7"/></div>
          <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">No bookings found</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">
            {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
            {totalPages > 1 && <> · Page {currentPage} of {totalPages}</>}
          </p>
          {/* Desktop table */}
          <div className="hidden md:block rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                  {['Reference','Customer','Service',...(isBranchAdmin?[]:['Branch']),'Date & Time','Status','Notes','Action'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                {pagedBookings.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs text-gray-400 dark:text-gray-500">{b.booking_ref || b.id?.slice(0,8)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">{b.customer_name?.charAt(0).toUpperCase()}</div>
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white text-sm">{b.customer_name}</div>
                          <div className="text-xs text-gray-400 dark:text-gray-500">{b.customer_phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300 capitalize text-sm">{serviceLabel(b.service)}</td>
                    {!isBranchAdmin && <td className="px-5 py-4"><span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-lg">{branchName(b.branch_id)}</span></td>}
                    <td className="px-5 py-4">
                      <div className="font-medium text-gray-800 dark:text-gray-200 text-sm">{b.date}</div>
                      <div className="text-xs text-gray-400 dark:text-gray-500">{b.time_slot}</div>
                    </td>
                    <td className="px-5 py-4"><StatusBadge status={b.status}/></td>
                    {(b.status === 'cancelled' && b.cancellation_reason) || b.reschedule_count > 0 ? (
                      <td className="px-5 py-4 max-w-[180px]">
                        {b.reschedule_count > 0 && (
                          <span title={`Rescheduled ${b.reschedule_count} time${b.reschedule_count !== 1 ? 's' : ''}`}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-2 py-0.5 mb-1">
                            ↻ {b.reschedule_count}×
                          </span>
                        )}
                        {b.status === 'cancelled' && b.cancellation_reason && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 truncate" title={b.cancellation_reason}>
                            {b.cancellation_reason}
                          </div>
                        )}
                      </td>
                    ) : (
                      <td className="px-5 py-4" />
                    )}
                    <td className="px-5 py-4">
                      {updating === b.id ? <div className="spinner w-4 h-4"/> : (
                        <select value={b.status} onChange={e => updateStatus(b.id, e.target.value)}
                          className="text-xs border border-gray-200 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer">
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
            {pagedBookings.map(b => (
              <div key={b.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">{b.customer_name?.charAt(0).toUpperCase()}</div>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white text-sm">{b.customer_name}</div>
                      <div className="text-xs text-gray-400 dark:text-gray-500 font-mono">{b.booking_ref || b.id?.slice(0,8)}</div>
                    </div>
                  </div>
                  <StatusBadge status={b.status}/>
                </div>
                {(b.reschedule_count > 0 || (b.status === 'cancelled' && b.cancellation_reason)) && (
                  <div className="pl-12 mb-3 -mt-2">
                    {b.reschedule_count > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-2 py-0.5 mr-1.5">
                        ↻ Rescheduled {b.reschedule_count}×
                      </span>
                    )}
                    {b.status === 'cancelled' && b.cancellation_reason && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Reason: {b.cancellation_reason}
                      </div>
                    )}
                  </div>
                )}
                <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1 mb-3 pl-12">
                  <div className="capitalize font-medium text-gray-700 dark:text-gray-300">{serviceLabel(b.service)}</div>
                  {!isBranchAdmin && <div className="text-xs">{branchName(b.branch_id)}</div>}
                  <div className="text-xs">{b.date} · {b.time_slot}</div>
                  <div className="text-xs">{b.customer_phone}</div>
                </div>
                <select value={b.status} onChange={e => updateStatus(b.id, e.target.value)} disabled={updating === b.id}
                  className="w-full text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-50 dark:disabled:hover:bg-gray-700"
              >
                <Ico d={Icon.chevronL} size="w-4 h-4" vb="0 0 20 20"/> Previous
              </button>

              <div className="hidden sm:flex items-center gap-1.5">
                {pageNumbers.map((n, i) =>
                  n === '…' ? (
                    <span key={`gap-${i}`} className="w-9 h-9 flex items-center justify-center text-sm text-gray-300 dark:text-gray-600">…</span>
                  ) : (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                        n === currentPage
                          ? 'bg-primary text-white'
                          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {n}
                    </button>
                  )
                )}
              </div>
              <div className="sm:hidden text-sm font-medium text-gray-500 dark:text-gray-400">
                {currentPage} / {totalPages}
              </div>

              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-50 dark:disabled:hover:bg-gray-700"
              >
                Next <Ico d={Icon.chevronR} size="w-4 h-4" vb="0 0 20 20"/>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ─── Branches Tab ─────────────────────────────────────────────────────────────
function BranchesTab({ onViewBookings, branches = [], loading = false }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-[76px] rounded-2xl bg-gray-100 dark:bg-gray-700 animate-pulse" />
        ))}
      </div>
    )
  }
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Branch Overview</h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">Select a branch to view its bookings and manage its services.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {branches.map(branch => (
          <button key={branch.id} onClick={() => onViewBookings(branch.id)}
            className="text-left bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-primary/40 dark:hover:border-primary/50 hover:shadow-md dark:hover:shadow-gray-900/50 p-5 transition-all group">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-gray-50 dark:bg-gray-700 group-hover:bg-primary/10 text-gray-400 dark:text-gray-500 group-hover:text-primary flex items-center justify-center shrink-0 transition-all">
                  <Ico d={Icon.pin} size="w-5 h-5"/>
                </div>
                <div>
                  <div className="font-bold text-gray-900 dark:text-white text-sm">{branch.name}</div>
                  <div className="text-gray-400 dark:text-gray-500 text-xs mt-0.5">{branch.address}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2.5 py-1 rounded-full font-medium">{branch.services?.length || 0} services</span>
                <div className="w-7 h-7 rounded-lg bg-gray-50 dark:bg-gray-700 group-hover:bg-primary group-hover:text-white text-gray-300 dark:text-gray-600 flex items-center justify-center transition-all">
                  <Ico d={Icon.chevronR} size="w-4 h-4" vb="0 0 20 20"/>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Branch Services Editor (super admin only) ────────────────────────────────
// Lets a super admin add/remove which services a branch offers. Removing a
// service that has upcoming, non-cancelled bookings triggers a confirmation
// warning first — it won't touch those bookings, but the branch stops
// appearing for that service in new bookings going forward.
function BranchServicesEditor({ branch, services = [], refetchBranches }) {
  const { language } = useLanguage()
  const [pending, setPending] = useState(null) // service id currently being toggled

  async function toggleService(serviceId, isAssigned) {
    setPending(serviceId)
    try {
      if (isAssigned) {
        const today = new Date().toISOString().split('T')[0]
        const { count, error: countError } = await supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('branch_id', branch.id)
          .eq('service', serviceId)
          .neq('status', 'cancelled')
          .gte('date', today)
        if (countError) throw countError

        if (count > 0) {
          const ok = confirm(
            `${branch.name} has ${count} upcoming booking${count !== 1 ? 's' : ''} for this service. ` +
            `Removing it won't cancel those bookings, but the branch will stop appearing for new bookings of this service. Continue?`
          )
          if (!ok) { setPending(null); return }
        }

        const { error } = await supabase
          .from('branch_services')
          .delete()
          .eq('branch_id', branch.id)
          .eq('service_id', serviceId)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('branch_services')
          .insert([{ branch_id: branch.id, service_id: serviceId }])
        if (error) throw error
      }
      await refetchBranches()
    } catch (e) {
      console.error('[SOT] toggleService:', e)
      alert('Failed to update service. Please try again.')
    } finally {
      setPending(null)
    }
  }

  const sorted = [...services].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  return (
    <div className="mb-8 pb-8 border-b border-gray-100 dark:border-gray-700">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Services Offered</h3>
      <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Toggle which services this branch offers. Changes apply immediately across the site.</p>
      {sorted.length === 0 ? (
        <p className="text-xs text-gray-400 dark:text-gray-500">No services have been created yet. Add some from the Services tab first.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {sorted.map(service => {
            const isAssigned = branch.services.includes(service.id)
            const isPending = pending === service.id
            const colors = getColorClasses(service.color_key)
            return (
              <button
                key={service.id}
                onClick={() => toggleService(service.id, isAssigned)}
                disabled={isPending}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition-all disabled:opacity-50 disabled:cursor-wait ${
                  isAssigned
                    ? 'bg-primary/10 text-primary border-primary/30 hover:bg-red-50 hover:text-red-600 hover:border-red-200 dark:hover:bg-red-900/20'
                    : 'bg-gray-50 dark:bg-gray-700 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600 hover:border-primary/40 hover:text-primary'
                }`}
                title={isAssigned ? 'Click to remove this service from the branch' : 'Click to add this service to the branch'}
              >
                {isPending ? (
                  <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : isAssigned ? (
                  <Ico d={Icon.checkSuccess} size="w-3.5 h-3.5" vb="0 0 20 20"/>
                ) : (
                  <ServiceIcon iconKey={service.icon_key} className="w-3.5 h-3.5" />
                )}
                {serviceName(service, language)}
                {!service.is_active && <span className="text-[9px] font-bold uppercase text-gray-400 dark:text-gray-500">(inactive)</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function BranchBookingsTab({ branchId, onBack, branches = [], services = [], refetchBranches }) {
  const branch = branches.find(b => b.id === branchId)
  return (
    <div>
      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 dark:text-gray-500 hover:text-primary mb-6 transition-colors">
        <Ico d={Icon.chevronL} size="w-4 h-4" vb="0 0 20 20"/> All branches
      </button>
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
        <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center shrink-0"><Ico d={Icon.pin} size="w-5 h-5"/></div>
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{branch?.name}</h2>
          <p className="text-gray-400 dark:text-gray-500 text-sm">{branch?.address}</p>
        </div>
      </div>
      {branch && <BranchServicesEditor branch={branch} services={services} refetchBranches={refetchBranches}/>}
      <BookingsTab forceBranchId={branchId} isBranchAdmin={false} branches={branches} services={services}/>
    </div>
  )
}

// ─── Sub-admins Tab ───────────────────────────────────────────────────────────
function SubAdminsTab({ branches = [] }) {
  const [subAdmins, setSubAdmins]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [showForm, setShowForm]     = useState(false)
  const [formData, setFormData]     = useState({ name:'', email:'', password:'', branchId:'' })
  const [formError, setFormError]   = useState(null)
  const [creating, setCreating]     = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  const fetchSubAdmins = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('branch_admins').select('id,user_id,branch_id,name,email,created_at').order('created_at',{ascending:false})
      if (error) throw error
      setSubAdmins(data || [])
    } catch(e) { console.error('[SOT] sub-admins:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchSubAdmins() }, [fetchSubAdmins])

  async function createBranchAdmin(e) {
    e.preventDefault(); setFormError(null); setSuccessMsg(null)
    if (!formData.name || !formData.email || !formData.password || !formData.branchId) { setFormError('All fields are required.'); return }
    if (formData.password.length < 8) { setFormError('Password must be at least 8 characters.'); return }
    setCreating(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated.')
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-branch-admin`, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${session.access_token}`},
        body: JSON.stringify({ name:formData.name, email:formData.email, password:formData.password, branchId:formData.branchId }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to create branch admin.')
      setSuccessMsg(`Account created for ${formData.name}.`)
      setFormData({ name:'', email:'', password:'', branchId:'' })
      setShowForm(false)
      await fetchSubAdmins()
    } catch(e) { setFormError(e.message || 'Something went wrong.') }
    finally { setCreating(false) }
  }

  async function removeSubAdmin(id) {
    if (!confirm('Remove this branch admin? They will lose access immediately.')) return
    setDeletingId(id)
    try {
      const { error } = await supabase.from('branch_admins').delete().eq('id', id)
      if (error) throw error
      setSubAdmins(prev => prev.filter(a => a.id !== id))
    } catch(e) { console.error('[SOT] delete:', e); alert('Failed to remove.') }
    finally { setDeletingId(null) }
  }

  const branchName = (id) => branches.find(b => b.id === id)?.name || id
  const inp = 'w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all'

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Branch Admins</h2>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-0.5">Branch admins can only view and manage their own branch.</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setFormError(null); setSuccessMsg(null) }}
          className={`inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all ${showForm ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600' : 'bg-primary text-white hover:opacity-90 shadow-sm'}`}>
          {showForm ? 'Cancel' : <><Ico d={Icon.plus} size="w-4 h-4" vb="0 0 20 20"/> Add Admin</>}
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 text-sm rounded-xl px-4 py-3 mb-6">
          <Ico d={Icon.checkSuccess} size="w-4 h-4" vb="0 0 20 20"/> {successMsg}
        </div>
      )}

      {showForm && (
        <div className="bg-gray-50 dark:bg-gray-700/40 rounded-2xl border border-gray-200 dark:border-gray-600 p-6 mb-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">New Branch Admin</h3>
          <p className="text-gray-400 dark:text-gray-500 text-sm mb-5">The account will be created instantly. Share the credentials with the admin.</p>
          <form onSubmit={createBranchAdmin} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
                <input type="text" className={inp} placeholder="e.g. Abebe Kebede" value={formData.name} onChange={e => setFormData(p=>({...p,name:e.target.value}))} required/>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Email</label>
                <input type="email" className={inp} placeholder="branch@sunopticaltechnologies.com" value={formData.email} onChange={e => setFormData(p=>({...p,email:e.target.value}))} required/>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Password</label>
                <input type="password" className={inp} placeholder="Min. 8 characters" value={formData.password} onChange={e => setFormData(p=>({...p,password:e.target.value}))} required minLength={8}/>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Branch</label>
                <select className={inp} value={formData.branchId} onChange={e => setFormData(p=>({...p,branchId:e.target.value}))} required>
                  <option value="">Select a branch…</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
            {formError && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3">{formError}</div>}
            <button type="submit" disabled={creating} className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold disabled:opacity-60">
              {creating ? <span className="flex items-center gap-2"><div className="spinner w-4 h-4"/>Creating…</span> : 'Create Branch Admin'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-gray-300 dark:text-gray-600"><div className="spinner w-5 h-5"/><span className="text-sm">Loading…</span></div>
      ) : subAdmins.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 bg-gray-50 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4 text-gray-300 dark:text-gray-500"><Ico d={Icon.users} size="w-7 h-7"/></div>
          <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">No branch admins yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Add your first branch admin above</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                {['Admin','Branch','Added',''].map(h => <th key={h} className="text-left px-5 py-3.5 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {subAdmins.map(admin => (
                <tr key={admin.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">{admin.name?.charAt(0).toUpperCase() || '?'}</div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">{admin.name || '—'}</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">{admin.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4"><span className="text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-lg">{branchName(admin.branch_id)}</span></td>
                  <td className="px-5 py-4 text-xs text-gray-400 dark:text-gray-500">{admin.created_at ? new Date(admin.created_at).toLocaleDateString() : '—'}</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => removeSubAdmin(admin.id)} disabled={deletingId === admin.id}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-all disabled:opacity-50">
                      {deletingId === admin.id ? <div className="spinner w-3 h-3"/> : <Ico d={Icon.trash} size="w-3.5 h-3.5" vb="0 0 20 20"/>} Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── Sidebar nav item ─────────────────────────────────────────────────────────
function NavItem({ icon, label, active, onClick, badge }) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left ${active ? 'bg-primary text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
      <span className={active ? 'text-white' : 'text-gray-400 dark:text-gray-500'}>{icon}</span>
      <span className="flex-1">{label}</span>
      {badge != null && <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>{badge}</span>}
    </button>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const { t } = useLanguage()
  const [dark, setDark] = useDarkMode()
  const { branches, loading: branchesLoading, refetch: refetchBranches } = useBranches()
  const { services, loading: servicesLoading, refetch: refetchServices } = useServices()
  const { products, loading: productsLoading, error: productsError, refetch: refetchProducts } = useProducts()
  const [session, setSession]                 = useState(null)
  const [checkingAuth, setCheckingAuth]       = useState(true)
  const [role, setRole]                       = useState(null)
  const [branchAdminData, setBranchAdminData] = useState(null)
  const [activeTab, setActiveTab]             = useState('bookings')
  const [selectedBranch, setSelectedBranch]   = useState(null)
  const [stats, setStats]                     = useState({ total:0, confirmed:0, completed:0, cancelled:0 })
  const [sidebarOpen, setSidebarOpen]         = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => { setSession(session); setCheckingAuth(false) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setSession(session)
      if (!session) { setRole(null); setBranchAdminData(null) }
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    supabase.from('branch_admins').select('branch_id').eq('user_id', session.user.id).maybeSingle()
      .then(({ data }) => {
        if (data) { setRole('branch'); setBranchAdminData(data) } else setRole('super')
        setActiveTab('bookings')
      })
  }, [session])

  useEffect(() => {
    if (!session || !role) return
    let q = supabase.from('bookings').select('status, branch_id')
    if (role === 'branch' && branchAdminData) q = q.eq('branch_id', branchAdminData.branch_id)
    q.then(({ data }) => {
      if (!data) return
      setStats({
        total:     data.length,
        confirmed: data.filter(b => b.status === 'confirmed').length,
        completed: data.filter(b => b.status === 'completed').length,
        cancelled: data.filter(b => b.status === 'cancelled').length,
      })
    })
  }, [session, role, branchAdminData])

  const logout = () => supabase.auth.signOut()

  if (checkingAuth || (session && !role)) {
    return <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center"><div className="spinner w-8 h-8"/></div>
  }
  if (!session) return <LoginForm onLogin={() => {}} />

  const branchName = branches.find(b => b.id === branchAdminData?.branch_id)?.name

  const superTabs = [
    { id:'bookings',  label:t('admin.nav.bookings'), icon:<Ico d={Icon.calendar} size="w-4 h-4"/>, badge:stats.total },
    { id:'analytics', label:'Analytics',             icon:<Ico d={Icon.chart} size="w-4 h-4"/> },
    { id:'branches',  label:t('admin.nav.branches'), icon:<Ico d={Icon.pin} size="w-4 h-4"/> },
    { id:'services',  label:'Services',              icon:<Ico d={Icon.list} size="w-4 h-4" vb="0 0 20 20"/> },
    { id:'products',  label:'Products',              icon:<Ico d={Icon.tag} size="w-4 h-4"/> },
    { id:'subadmins', label:'Branch Admins',         icon:<Ico d={Icon.users} size="w-4 h-4"/> },
  ]
  const branchTabs = [
    { id:'bookings',  label:t('admin.nav.bookings'), icon:<Ico d={Icon.calendar} size="w-4 h-4"/>, badge:stats.total },
    { id:'analytics', label:'Analytics',             icon:<Ico d={Icon.chart} size="w-4 h-4"/> },
  ]
  const tabs = role === 'super' ? superTabs : branchTabs
  const switchTab = (id) => { setActiveTab(id); setSelectedBranch(null); setSidebarOpen(false) }
  const pageTitle    = { bookings:'Appointments', analytics:'Analytics', branches:'Branches', services:'Services', products:'Products', subadmins:'Branch Admins' }
  const pageSubtitle = {
    bookings:  role === 'branch' ? `Viewing bookings for ${branchName}` : 'All bookings across every branch',
    analytics: role === 'branch' ? `Insights for ${branchName}` : 'Insights across all branches',
    branches:  'Overview of all branch locations',
    services:  'Manage the services customers can book',
    products:  'Manage the frame catalog and branch availability',
    subadmins: 'Manage who has access to each branch',
  }

  return (
    <>
      <Helmet>
        <title>Admin Dashboard — Sun Optical Technologies</title>
        <meta name="robots" content="noindex, nofollow"/>
      </Helmet>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex transition-colors duration-300">
        {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)}/>}

        {/* ── Sidebar ── */}
        <aside className={`fixed top-0 left-0 h-full w-60 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 z-40 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>
          <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-100 dark:border-gray-700">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0"><Ico d={Icon.eye} size="w-4 h-4"/></div>
            <div className="min-w-0">
              <div className="font-bold text-gray-900 dark:text-white text-sm truncate">SOT Admin</div>
              <div className="text-xs text-gray-400 dark:text-gray-500 truncate">{role === 'super' ? 'Super Admin' : branchName || 'Branch Admin'}</div>
            </div>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            <p className="text-xs font-bold text-gray-300 dark:text-gray-600 uppercase tracking-widest px-4 mb-3">Navigation</p>
            {tabs.map(tab => <NavItem key={tab.id} icon={tab.icon} label={tab.label} badge={tab.badge} active={activeTab === tab.id} onClick={() => switchTab(tab.id)}/>)}
          </nav>

          <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-700">
            {/* Dark mode toggle */}
            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 mb-3">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                {dark ? 'Dark mode' : 'Light mode'}
              </span>
              <DarkToggle dark={dark} setDark={setDark}/>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 mb-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">{session.user.email?.charAt(0).toUpperCase()}</div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-gray-700 dark:text-gray-200 truncate">{session.user.email}</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">{role === 'super' ? 'Super Admin' : 'Branch Admin'}</div>
              </div>
            </div>
            <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
              <Ico d={Icon.logout} size="w-4 h-4"/> {t('admin.nav.logout')}
            </button>
          </div>
        </aside>

        {/* ── Main ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile header */}
          <header className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-all">
              <Ico d={Icon.menu} size="w-5 h-5" vb="0 0 20 20"/>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center"><Ico d={Icon.eye} size="w-4 h-4"/></div>
              <span className="font-bold text-gray-900 dark:text-white text-sm">SOT Admin</span>
            </div>
            <div className="flex items-center gap-2">
              <DarkToggle dark={dark} setDark={setDark}/>
              <button onClick={logout} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 transition-all">
                <Ico d={Icon.logout} size="w-5 h-5"/>
              </button>
            </div>
          </header>

          <main className="flex-1 p-6 lg:p-8 overflow-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{pageTitle[activeTab]}</h1>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">{pageSubtitle[activeTab]}</p>
            </div>

            {/* Stats */}
            {activeTab === 'bookings' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Total"     value={stats.total}     icon={<Ico d={Icon.calendar} size="w-5 h-5"/>} accent="bg-primary/10 text-primary"       darkAccent="dark:bg-primary/20"/>
                <StatCard label="Confirmed" value={stats.confirmed} icon={<Ico d={Icon.check} size="w-5 h-5"/>}   accent="bg-blue-50 text-blue-600"          darkAccent="dark:bg-blue-900/30 dark:text-blue-400"/>
                <StatCard label="Completed" value={stats.completed} icon={<Ico d={Icon.checkCircle} size="w-5 h-5"/>} accent="bg-emerald-50 text-emerald-600" darkAccent="dark:bg-emerald-900/30 dark:text-emerald-400"/>
                <StatCard label="Cancelled" value={stats.cancelled} icon={<Ico d={Icon.x} size="w-5 h-5"/>}       accent="bg-red-50 text-red-500"            darkAccent="dark:bg-red-900/30 dark:text-red-400"/>
              </div>
            )}

            {/* Tab content */}
            <div className={activeTab === 'analytics' ? '' : 'bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 lg:p-8'}>
              {activeTab === 'bookings'  && role === 'branch' && <BookingsTab forceBranchId={branchAdminData?.branch_id} isBranchAdmin={true} branches={branches} services={services}/>}
              {activeTab === 'bookings'  && role === 'super'  && <BookingsTab forceBranchId={null} isBranchAdmin={false} branches={branches} services={services}/>}
              {activeTab === 'analytics' && role === 'branch' && <AnalyticsTab forceBranchId={branchAdminData?.branch_id} branches={branches}/>}
              {activeTab === 'analytics' && role === 'super'  && <AnalyticsTab forceBranchId={null} branches={branches}/>}
              {activeTab === 'branches'  && !selectedBranch   && <BranchesTab onViewBookings={setSelectedBranch} branches={branches} loading={branchesLoading}/>}
              {activeTab === 'branches'  && selectedBranch    && <BranchBookingsTab branchId={selectedBranch} onBack={() => setSelectedBranch(null)} branches={branches} services={services} refetchBranches={refetchBranches}/>}
              {activeTab === 'services'  && role === 'super'  && <ServicesTab services={services} loading={servicesLoading} refetch={refetchServices}/>}
              {activeTab === 'products'  && role === 'super'  && <ProductsTab products={products} loading={productsLoading} error={productsError} refetch={refetchProducts} branches={branches}/>}
              {activeTab === 'subadmins' && <SubAdminsTab branches={branches}/>}
            </div>
          </main>
        </div>
      </div>
    </>
  )
}