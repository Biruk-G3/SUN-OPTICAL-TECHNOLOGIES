import { useState, useEffect, useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { useBranches } from '../hooks/useBranches'
import { useServices, serviceName, serviceDescription, ServiceIcon, getColorClasses } from '../hooks/useServices'
import { supabase } from '../lib/supabase'

// ─── EmailJS send (graceful if not configured) ────────────────────────────────
async function sendConfirmationEmail({ name, email, service, branchName, date, time, ref }) {
  try {
    const serviceId  = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    if (!serviceId || !templateId || !publicKey) return
    const { default: emailjs } = await import('@emailjs/browser')
    await emailjs.send(serviceId, templateId, {
      to_name:     name,
      to_email:    email,
      service_name: service,
      branch_name:  branchName,
      date,
      time,
      booking_ref:  ref,
    }, publicKey)
  } catch (e) {
    console.warn('[SOT] EmailJS not configured or failed:', e)
  }
}

// ─── Constants ────────────────────────────────────────────────────────────────
const STEPS = ['service', 'branch', 'datetime', 'details', 'review', 'confirm']

const TIME_SLOTS = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
]

function generateRef() {
  return 'SOT-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase()
}

function getTodayStr() {
  return new Date().toISOString().split('T')[0]
}

function getMaxDateStr() {
  const d = new Date()
  d.setDate(d.getDate() + 60)
  return d.toISOString().split('T')[0]
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-ET', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

// ─── Step Progress Bar ─────────────────────────────────────────────────────────
function StepBar({ current }) {
  const { t } = useLanguage()
  const labels = STEPS.slice(0, 5).map(s => t(`booking.steps.${s}`))
  const currentIdx = STEPS.indexOf(current)

  return (
    <div className="w-full max-w-2xl mx-auto mb-10">
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 z-0" />
        <div
          className="absolute top-4 left-0 h-0.5 bg-primary z-0 transition-all duration-500"
          style={{ width: `${Math.min(100, (currentIdx / 4) * 100)}%` }}
        />

        {labels.map((label, i) => {
          const done    = currentIdx > i
          const active  = currentIdx === i
          return (
            <div key={label} className="flex flex-col items-center z-10 gap-1.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 ${
                done   ? 'bg-primary border-primary text-white' :
                active ? 'bg-white border-primary text-primary shadow-md shadow-primary/20' :
                         'bg-white border-gray-200 text-gray-400'
              }`}>
                {done
                  ? <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor"><path d="M6.293 11.293a1 1 0 011.414 0L13 5.707l-1.414-1.414L7 9.586 4.707 7.293 3.293 8.707l3 3z"/></svg>
                  : i + 1
                }
              </div>
              <span className={`text-[10px] font-medium hidden sm:block ${active ? 'text-primary' : done ? 'text-gray-600' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Step 1 — Service ──────────────────────────────────────────────────────────
function StepService({ value, onChange }) {
  const { t, language } = useLanguage()
  const { services, loading } = useServices({ activeOnly: true })
  const sorted = [...services].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  return (
    <div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">{t('booking.labels.service')}</h2>
      <p className="text-gray-500 text-sm mb-6">Choose the type of appointment you need.</p>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[72px] rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sorted.map(svc => {
            const colors = getColorClasses(svc.color)
            return (
              <button
                key={svc.id}
                onClick={() => onChange(svc.id)}
                className={`text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 group ${
                  value === svc.id
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-gray-200 hover:border-primary/40 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${colors.iconBg} ${colors.iconColor}`}>
                      <ServiceIcon iconKey={svc.icon} className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className={`font-semibold text-[15px] truncate ${value === svc.id ? 'text-primary' : 'text-sot-dark'}`}>
                        {serviceName(svc, language)}
                      </div>
                      <div className="text-gray-400 text-xs mt-0.5 leading-relaxed line-clamp-2">
                        {serviceDescription(svc, language)}
                      </div>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                    value === svc.id ? 'border-primary bg-primary' : 'border-gray-300'
                  }`}>
                    {value === svc.id && <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="currentColor"><path d="M10 3L5 8.5 2 5.5l-1 1 4 4 6-7-1-1z"/></svg>}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Step 2 — Branch ──────────────────────────────────────────────────────────
function StepBranch({ service, value, onChange }) {
  const { t, language } = useLanguage()
  const { loading, getBranchesByService } = useBranches()
  const { getServiceById } = useServices({ activeOnly: true })
  const available = useMemo(() => getBranchesByService(service), [service, getBranchesByService])
  const currentService = getServiceById(service)

  if (loading) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-sot-dark mb-2">{t('booking.labels.branch')}</h2>
        <div className="space-y-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[68px] rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">{t('booking.labels.branch')}</h2>
      <p className="text-gray-500 text-sm mb-6">
        {available.length} branch{available.length !== 1 ? 'es' : ''} offer{available.length === 1 ? 's' : ''}{' '}
        <span className="font-medium text-primary">{currentService ? serviceName(currentService, language) : ''}</span>.
      </p>
      <div className="grid grid-cols-1 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
        {available.map(b => (
          <button
            key={b.id}
            onClick={() => onChange(b.id)}
            className={`text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between gap-4 ${
              value === b.id
                ? 'border-primary bg-primary/5 shadow-sm'
                : 'border-gray-200 hover:border-primary/40 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${value === b.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
              </div>
              <div>
                <div className={`font-semibold text-[14px] ${value === b.id ? 'text-primary' : 'text-sot-dark'}`}>{b.name}</div>
                <div className="text-gray-400 text-xs">{b.address}</div>
              </div>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
              value === b.id ? 'border-primary bg-primary' : 'border-gray-300'
            }`}>
              {value === b.id && <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="currentColor"><path d="M10 3L5 8.5 2 5.5l-1 1 4 4 6-7-1-1z"/></svg>}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Step 3 — Date & Time ─────────────────────────────────────────────────────
function StepDateTime({ branchId, value, onChange }) {
  const { t } = useLanguage()
  const [bookedSlots, setBookedSlots] = useState([])
  const [loadingSlots, setLoadingSlots] = useState(false)

  // Fetch already-booked slots for this branch+date from Supabase
  useEffect(() => {
    if (!branchId || !value.date) return
    setLoadingSlots(true)
    supabase
      .from('bookings')
      .select('time_slot')
      .eq('branch_id', branchId)
      .eq('date', value.date)
      .neq('status', 'cancelled')
      .then(({ data }) => {
        setBookedSlots((data || []).map(r => r.time_slot))
        setLoadingSlots(false)
      })
  }, [branchId, value.date])

  return (
    <div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">{t('booking.labels.date')}</h2>
      <p className="text-gray-500 text-sm mb-6">Pick a date and then choose an available time slot.</p>

      {/* Date picker */}
      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
          {t('booking.labels.date')}
        </label>
        <input
          type="date"
          value={value.date}
          min={getTodayStr()}
          max={getMaxDateStr()}
          onChange={e => onChange({ date: e.target.value, time: '' })}
          className="input-field max-w-xs"
        />
        {value.date && (
          <p className="text-primary text-sm font-medium mt-2">{formatDateDisplay(value.date)}</p>
        )}
      </div>

      {/* Time slots */}
      {value.date && (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
            {t('booking.labels.time')}
          </label>
          {loadingSlots ? (
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <div className="spinner w-4 h-4" />
              Checking availability…
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {TIME_SLOTS.map(slot => {
                const isBooked = bookedSlots.includes(slot)
                const isSelected = value.time === slot
                return (
                  <button
                    key={slot}
                    disabled={isBooked}
                    onClick={() => onChange({ ...value, time: slot })}
                    className={`py-2.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                      isBooked
                        ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through'
                        : isSelected
                          ? 'bg-primary border-primary text-white shadow-sm shadow-primary/25'
                          : 'bg-white border-gray-200 text-sot-dark hover:border-primary hover:text-primary'
                    }`}
                  >
                    {slot}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Step 4 — Customer Details ────────────────────────────────────────────────
function StepDetails({ value, onChange, errors }) {
  const { t } = useLanguage()
  const field = (key) => ({
    value: value[key],
    onChange: e => onChange({ ...value, [key]: e.target.value }),
    className: `input-field ${errors[key] ? 'border-red-400 focus:ring-red-200 focus:border-red-400' : ''}`,
  })

  return (
    <div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">Your Details</h2>
      <p className="text-gray-500 text-sm mb-6">We'll use these to send your confirmation.</p>
      <div className="space-y-5 max-w-md">
        {/* Name */}
        <div>
          <label className="block text-sm font-semibold text-sot-dark mb-1.5">{t('booking.labels.name')} *</label>
          <input type="text" placeholder={t('booking.placeholders.name')} {...field('name')} />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>
        {/* Phone */}
        <div>
          <label className="block text-sm font-semibold text-sot-dark mb-1.5">{t('booking.labels.phone')} *</label>
          <input type="tel" placeholder={t('booking.placeholders.phone')} {...field('phone')} />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>
        {/* Email */}
        <div>
          <label className="block text-sm font-semibold text-sot-dark mb-1.5">{t('booking.labels.email')}</label>
          <input type="email" placeholder={t('booking.placeholders.email')} {...field('email')} />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          <p className="text-gray-400 text-xs mt-1">Optional — for email confirmation</p>
        </div>
      </div>
    </div>
  )
}

// ─── Step 5 — Review ──────────────────────────────────────────────────────────
function StepReview({ booking }) {
  const { language } = useLanguage()
  const { getBranchById } = useBranches()
  const { getServiceById } = useServices({ activeOnly: true })
  const branch = getBranchById(booking.branchId)
  const svc = getServiceById(booking.service)
  const rows = [
    { label: 'Service',  value: svc ? serviceName(svc, language) : booking.service },
    { label: 'Branch',   value: branch?.name },
    { label: 'Date',     value: formatDateDisplay(booking.date) },
    { label: 'Time',     value: booking.time },
    { label: 'Name',     value: booking.name },
    { label: 'Phone',    value: booking.phone },
    ...(booking.email ? [{ label: 'Email', value: booking.email }] : []),
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">Review Your Booking</h2>
      <p className="text-gray-500 text-sm mb-6">Please confirm your details before we finalize.</p>
      <div className="bg-sot-gray rounded-2xl overflow-hidden border border-gray-100">
        {rows.map(({ label, value }, i) => (
          <div key={label} className={`flex items-start gap-4 px-6 py-4 ${i > 0 ? 'border-t border-gray-100' : ''}`}>
            <span className="text-gray-400 text-sm w-20 shrink-0 pt-0.5">{label}</span>
            <span className="text-sot-dark text-sm font-semibold">{value}</span>
          </div>
        ))}
      </div>
      <p className="text-gray-400 text-xs mt-4 leading-relaxed">
        By confirming, you agree that SOT staff may contact you regarding your appointment.
      </p>
    </div>
  )
}

// ─── Step 6 — Confirmation ────────────────────────────────────────────────────
function StepConfirm({ booking, onReset }) {
  const { t } = useLanguage()
  const { getBranchById } = useBranches()
  const branch = getBranchById(booking.branchId)
  const waMsg = encodeURIComponent(
    `Hello SOT! I have a booking:\nRef: ${booking.ref}\nService: ${booking.serviceName}\nDate: ${formatDateDisplay(booking.date)} at ${booking.time}`
  )

  return (
    <div className="text-center py-4">
      {/* Success icon */}
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
        <svg className="w-10 h-10 text-green-600" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      </div>

      <h2 className="text-2xl font-bold text-sot-dark mb-2">{t('booking.confirmation.title')}</h2>
      <p className="text-gray-500 mb-6">{t('booking.confirmation.subtitle')}</p>

      {/* Ref card */}
      <div className="inline-block bg-primary/5 border border-primary/20 rounded-2xl px-8 py-5 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
          {t('booking.confirmation.ref')}
        </p>
        <p className="text-2xl font-bold text-primary tracking-wider font-mono">{booking.ref}</p>
      </div>

      {/* Summary */}
      <div className="bg-sot-gray rounded-xl p-5 text-left max-w-sm mx-auto mb-8 space-y-2">
        {[
          [booking.serviceName, '📋'],
          [branch?.name, '📍'],
          [`${formatDateDisplay(booking.date)} · ${booking.time}`, '🗓'],
          [booking.name, '👤'],
        ].map(([val, emoji]) => (
          <div key={val} className="flex items-center gap-2 text-sm">
            <span>{emoji}</span>
            <span className="text-sot-dark font-medium">{val}</span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href={`https://wa.me/${branch?.whatsapp}?text=${waMsg}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#1ead56] transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.124 1.533 5.853L.057 23.215a.75.75 0 0 0 .924.924l5.35-1.476A11.955 11.955 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.878 0-3.645-.49-5.178-1.348l-.37-.214-3.827 1.055 1.025-3.728-.235-.383A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
          </svg>
          {t('booking.confirmation.whatsapp')}
        </a>
        <button
          onClick={onReset}
          className="btn-secondary"
        >
          {t('booking.confirmation.new_booking')}
        </button>
      </div>
    </div>
  )
}

// ─── Main BookingPage ──────────────────────────────────────────────────────────
export default function BookingPage() {
  const { t, language } = useLanguage()
  const [searchParams] = useSearchParams()
  const { getBranchById } = useBranches()
  const { getServiceById } = useServices({ activeOnly: true })

  const [step, setStep]       = useState('service')
  const [service, setService] = useState(searchParams.get('service') || '')
  const [branchId, setBranch] = useState(searchParams.get('branch') || '')
  const [dateTime, setDateTime] = useState({ date: '', time: '' })
  const [details, setDetails] = useState({ name: '', phone: '', email: '' })
  const [errors, setErrors]   = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed]   = useState(null)

  // ── Telegram Mini App detection ────────────────────────────────────────────
  const [telegramChatId, setTelegramChatId] = useState(null)
  const [isTelegram, setIsTelegram] = useState(false)

  useEffect(() => {
    const tg = window.Telegram?.WebApp
    // Check for Telegram Mini App environment more robustly:
    // initData can be empty string on some clients even when inside Telegram,
    // so also check for the platform and version fields.
    const isInTelegram = tg && (
      tg.initData !== '' ||
      tg.platform !== 'unknown' ||
      tg.version !== '' ||
      tg.initDataUnsafe?.user != null
    )

    if (isInTelegram) {
      tg.ready()
      tg.expand()
      setIsTelegram(true)

      const tgUser = tg.initDataUnsafe?.user
      if (tgUser?.id) {
        setTelegramChatId(String(tgUser.id))
        // Pre-fill name from Telegram profile
        const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ')
        if (fullName) {
          setDetails(prev => ({ ...prev, name: prev.name || fullName }))
        }
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // If URL params pre-fill service/branch, advance step
  useEffect(() => {
    if (searchParams.get('branch') && searchParams.get('service')) setStep('datetime')
    else if (searchParams.get('branch')) setStep('branch')
    else if (searchParams.get('service')) setStep('branch')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function validateDetails() {
    const e = {}
    if (!details.name.trim())   e.name  = 'Full name is required.'
    if (!details.phone.trim())  e.phone = 'Phone number is required.'
    if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email))
      e.email = 'Please enter a valid email address.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function canAdvance() {
    if (step === 'service')  return !!service
    if (step === 'branch')   return !!branchId
    if (step === 'datetime') return !!dateTime.date && !!dateTime.time
    if (step === 'details')  return true // validated on next click
    if (step === 'review')   return true
    return false
  }

  function next() {
    if (step === 'details' && !validateDetails()) return
    const idx = STEPS.indexOf(step)
    setStep(STEPS[idx + 1])
  }

  function back() {
    const idx = STEPS.indexOf(step)
    if (idx > 0) setStep(STEPS[idx - 1])
  }

  async function confirm() {
    setSubmitting(true)
    const ref = generateRef()
    const branch = getBranchById(branchId)
    const svc = getServiceById(service)
    const serviceLabel = svc ? serviceName(svc, language) : service

    try {
      // Save to Supabase (include telegram_chat_id if booked via Telegram)
      const payload = {
        branch_id:        branchId,
        service,
        date:             dateTime.date,
        time_slot:        dateTime.time,
        customer_name:    details.name,
        customer_phone:   details.phone,
        customer_email:   details.email || null,
        status:           'confirmed',
        booking_ref:      ref, 
        reminder_sent:    false,
      }
      if (telegramChatId) payload.telegram_chat_id = telegramChatId

      const { error } = await supabase.from('bookings').insert([payload])
      if (error) {
        console.error('[SOT] Supabase insert error:', error)
        setSubmitting(false)
        alert(`Booking failed: ${error.message}\n\nPlease try again or call us at +251 911 22 00 04`)
        return
      }
    } catch (e) {
      console.error('[SOT] Supabase error:', e)
      setSubmitting(false)
      alert('Could not save booking. Please check your connection and try again.')
      return
    }

    // Send confirmation email (non-blocking)
    if (details.email) {
      sendConfirmationEmail({
        name:       details.name,
        email:      details.email,
        service:    serviceLabel,
        branchName: branch?.name,
        date:       formatDateDisplay(dateTime.date),
        time:       dateTime.time,
        ref,
      })
    }

    setConfirmed({ ref, serviceName: serviceLabel, ...dateTime, ...details, branchId })
    setStep('confirm')
    setSubmitting(false)
  }

  function reset() {
    setStep('service'); setService(''); setBranch('')
    setDateTime({ date: '', time: '' }); setDetails({ name: '', phone: '', email: '' })
    setErrors({}); setConfirmed(null)
  }

  const isConfirmStep = step === 'confirm'

  return (
    <>
      <Helmet>
        <title>Book an Appointment — Sun Optical Technologies</title>
        <meta name="description" content="Reserve your eye care appointment at any SOT branch in Addis Ababa. Fast, easy online booking — pick your service, branch, and time slot in minutes." />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/booking" />
        <meta property="og:title" content="Book an Appointment — SOT" />
        <meta property="og:url" content="https://www.sunopticaltechnologies.com/booking" />
      </Helmet>

      {/* ── Page Hero ─────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray border-b border-gray-200">
        <div className="container-sot py-10 md:py-14 text-center">
          {/* Telegram badge (shown when opened inside Telegram) */}
          {isTelegram && (
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 rounded-full px-4 py-2 text-sm font-medium mb-3">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248l-2.012 9.478c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.875.743z"/>
              </svg>
              🤖 Booking via Telegram
            </div>
          )}
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 text-sm font-medium mb-4">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/>
            </svg>
            Quick & Easy Booking
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-sot-dark mb-2">{t('booking.hero.title')}</h1>
          <p className="text-gray-500 text-lg max-w-md mx-auto">{t('booking.hero.subtitle')}</p>
        </div>
      </section>

      {/* ── Form Shell ────────────────────────────────────────────────────── */}
      <section className="bg-white section-padding pt-12">
        <div className="container-sot">
          <div className="max-w-2xl mx-auto">

            {/* Step bar (hidden on confirm) */}
            {!isConfirmStep && <StepBar current={step} />}

            {/* Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-7 md:p-10">

                {/* Step content */}
                {step === 'service'  && <StepService value={service} onChange={v => { setService(v) }} />}
                {step === 'branch'   && <StepBranch service={service} value={branchId} onChange={setBranch} />}
                {step === 'datetime' && <StepDateTime branchId={branchId} value={dateTime} onChange={setDateTime} />}
                {step === 'details'  && <StepDetails value={details} onChange={setDetails} errors={errors} />}
                {step === 'review'   && (
                  <StepReview booking={{ service, branchId, ...dateTime, ...details }} />
                )}
                {step === 'confirm'  && confirmed && (
                  <StepConfirm booking={confirmed} onReset={reset} />
                )}

              </div>

              {/* Navigation footer */}
              {!isConfirmStep && (
                <div className="px-7 md:px-10 py-5 bg-sot-gray border-t border-gray-100 flex items-center justify-between gap-4">
                  {/* Back */}
                  {step !== 'service' ? (
                    <button onClick={back} className="btn-ghost text-sm">
                      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                        <path fillRule="evenodd" d="M9.707 3.293a1 1 0 010 1.414L6.414 8l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      {t('booking.back')}
                    </button>
                  ) : (
                    <div />
                  )}

                  {/* Next / Confirm */}
                  {step === 'review' ? (
                    <button
                      onClick={confirm}
                      disabled={submitting}
                      className="btn-primary disabled:opacity-60"
                    >
                      {submitting
                        ? <><div className="spinner w-4 h-4" /> Confirming…</>
                        : <>{t('booking.confirm')} <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor"><path d="M13.5 2.5l-8 8-3-3-1.5 1.5 4.5 4.5 9.5-9.5-1.5-1.5z"/></svg></>
                      }
                    </button>
                  ) : (
                    <button
                      onClick={next}
                      disabled={!canAdvance()}
                      className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                    >
                      {t('booking.next')}
                      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                        <path fillRule="evenodd" d="M6.293 3.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L9.586 8 6.293 4.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                      </svg>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Help text */}
            {!isConfirmStep && (
              <p className="text-center text-gray-400 text-xs mt-6">
                Need help? Call us at{' '}
                <a href="tel:+251911220004" className="text-primary hover:underline">+251 911 22 00 04</a>
                {' '}or{' '}
                <a href="https://wa.me/251911220004" target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline">WhatsApp us</a>.
              </p>
            )}

          </div>
        </div>
      </section>
    </>
  )
}