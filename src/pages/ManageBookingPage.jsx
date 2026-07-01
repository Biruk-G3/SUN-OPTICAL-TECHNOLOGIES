import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { useBranches } from '../hooks/useBranches'
import { useServices, serviceName } from '../hooks/useServices'
import { supabase } from '../lib/supabase'
import { sendBookingEmail } from '../lib/email'

// ─── Constants (mirrors BookingPage.jsx) ───────────────────────────────────────
const TIME_SLOTS = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
]

const CANCEL_REASONS = [
  'Schedule conflict',
  'No longer needed',
  'Found another provider',
  'Health / personal reasons',
  'Booked by mistake',
  'Other',
]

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

// ─── Edge Function helper ───────────────────────────────────────────────────────
async function callManageBooking(payload) {
  const { data, error } = await supabase.functions.invoke('manage-booking', { body: payload })
  if (error) {
    let message = 'Something went wrong. Please try again.'
    try {
      const errBody = await error.context?.json?.()
      if (errBody?.error) message = errBody.error
    } catch { /* fall back to default message */ }
    throw new Error(message)
  }
  if (data?.error) throw new Error(data.error)
  return data
}

// ─── Status pill ────────────────────────────────────────────────────────────────
function StatusPill({ status }) {
  const styles = {
    pending:   'bg-amber-50 text-amber-700 ring-amber-200',
    confirmed: 'bg-blue-50 text-blue-700 ring-blue-200',
    completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    cancelled: 'bg-red-50 text-red-700 ring-red-200',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ring-1 ${styles[status] || 'bg-gray-50 text-gray-600 ring-gray-200'}`}>
      {status}
    </span>
  )
}

// ─── Lookup form ────────────────────────────────────────────────────────────────
function LookupForm({ onFound }) {
  const [ref, setRef] = useState('')
  const [contact, setContact] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!ref.trim() || !contact.trim()) return
    setLoading(true)
    setError('')
    try {
      const data = await callManageBooking({ action: 'lookup', booking_ref: ref.trim(), contact: contact.trim() })
      onFound(data.booking, { ref: ref.trim(), contact: contact.trim() })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">Manage My Booking</h2>
      <p className="text-gray-500 text-sm mb-6">
        Enter your booking reference and the phone or email you used when booking.
      </p>
      <div className="space-y-5 max-w-md">
        <div>
          <label className="block text-sm font-semibold text-sot-dark mb-1.5">Booking Reference *</label>
          <input
            type="text"
            placeholder="e.g. SOT-M3K2P-A9B"
            value={ref}
            onChange={e => setRef(e.target.value)}
            className="input-field font-mono uppercase"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-sot-dark mb-1.5">Phone or Email *</label>
          <input
            type="text"
            placeholder="Phone or email used at booking"
            value={contact}
            onChange={e => setContact(e.target.value)}
            className="input-field"
          />
        </div>
        {error && (
          <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>
        )}
        <button type="submit" disabled={loading || !ref.trim() || !contact.trim()} className="btn-primary w-full justify-center disabled:opacity-50">
          {loading ? <><div className="spinner w-4 h-4" /> Looking up…</> : 'Find My Booking'}
        </button>
      </div>
    </form>
  )
}

// ─── Booking summary + action picker ────────────────────────────────────────────
function BookingSummary({ booking, lookupInfo, onRescheduleClick, onCancelClick, onStartOver }) {
  const { language } = useLanguage()
  const { getBranchById } = useBranches()
  const { getServiceById } = useServices({})
  const branch = getBranchById(booking.branch_id)
  const svc = getServiceById(booking.service)
  const svcLabel = svc ? serviceName(svc, language) : booking.service?.replace(/_/g, ' ')

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-2">
        <h2 className="text-2xl font-bold text-sot-dark">Your Booking</h2>
        <StatusPill status={booking.status} />
      </div>
      <p className="text-gray-400 text-xs font-mono mb-6">{booking.booking_ref}</p>

      <div className="bg-sot-gray rounded-2xl overflow-hidden border border-gray-100 mb-6">
        {[
          ['Customer', booking.customer_name],
          ['Service', svcLabel],
          ['Branch', branch?.name || booking.branch_id],
          ['Date & Time', `${formatDateDisplay(booking.date)} · ${booking.time_slot}`],
        ].map(([label, value], i) => (
          <div key={label} className={`flex items-start gap-4 px-6 py-4 ${i > 0 ? 'border-t border-gray-100' : ''}`}>
            <span className="text-gray-400 text-sm w-24 shrink-0 pt-0.5">{label}</span>
            <span className="text-sot-dark text-sm font-semibold">{value}</span>
          </div>
        ))}
        {booking.status === 'cancelled' && booking.cancellation_reason && (
          <div className="flex items-start gap-4 px-6 py-4 border-t border-gray-100">
            <span className="text-gray-400 text-sm w-24 shrink-0 pt-0.5">Reason</span>
            <span className="text-sot-dark text-sm font-semibold">{booking.cancellation_reason}</span>
          </div>
        )}
        {booking.reschedule_count > 0 && (
          <div className="flex items-start gap-4 px-6 py-4 border-t border-gray-100">
            <span className="text-gray-400 text-sm w-24 shrink-0 pt-0.5">Rescheduled</span>
            <span className="text-sot-dark text-sm font-semibold">{booking.reschedule_count} time{booking.reschedule_count !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {booking.lock_reason && (
        <div className="bg-sot-gray border border-gray-100 rounded-2xl px-5 py-4 mb-6 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-sot-dark mb-0.5">Online changes unavailable</p>
            <p className="text-sm text-gray-500 leading-relaxed">{booking.lock_reason}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        {booking.can_reschedule && (
          <button onClick={onRescheduleClick} className="btn-primary flex-1 justify-center">
            Reschedule
          </button>
        )}
        {booking.can_cancel && (
          <button onClick={onCancelClick} className="btn-secondary flex-1 justify-center !text-red-600 !border-red-200 hover:!bg-red-50">
            Cancel Appointment
          </button>
        )}
      </div>

      {(booking.lock_reason) && (
        <div className="flex flex-col sm:flex-row gap-3 mt-3">
          <a href="tel:+251911220004" className="btn-secondary flex-1 justify-center">Call the Branch</a>
          <a href={`https://wa.me/${branch?.whatsapp || '251911220004'}`} target="_blank" rel="noopener noreferrer"
             className="inline-flex items-center justify-center gap-2 bg-[#25D366]/10 text-[#1ead56] font-semibold px-6 py-3 rounded-xl hover:bg-[#25D366]/20 transition-colors flex-1">
            WhatsApp Us
          </a>
        </div>
      )}

      <button onClick={onStartOver} className="btn-ghost text-sm mt-6">← Look up a different booking</button>
    </div>
  )
}

// ─── Reschedule flow ─────────────────────────────────────────────────────────────
function RescheduleForm({ booking, lookupInfo, onDone, onBack }) {
  const { language } = useLanguage()
  const { getBranchById } = useBranches()
  const { getServiceById } = useServices({})
  const branch = getBranchById(booking.branch_id)
  const svc = getServiceById(booking.service)
  const svcLabel = svc ? serviceName(svc, language) : booking.service?.replace(/_/g, ' ')

  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [bookedSlots, setBookedSlots] = useState([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!date) return
    setLoadingSlots(true)
    supabase
      .from('bookings')
      .select('time_slot')
      .eq('branch_id', booking.branch_id)
      .eq('date', date)
      .neq('status', 'cancelled')
      .neq('id', booking.id)
      .then(({ data }) => {
        setBookedSlots((data || []).map(r => r.time_slot))
        setLoadingSlots(false)
      })
  }, [date, booking.branch_id, booking.id])

  async function confirm() {
    setSubmitting(true)
    setError('')
    try {
      const data = await callManageBooking({
        action: 'reschedule',
        booking_ref: lookupInfo.ref,
        contact: lookupInfo.contact,
        new_date: date,
        new_time: time,
      })
      sendBookingEmail({
        type:       'rescheduled',
        name:       data.booking.customer_name,
        email:      data.booking.customer_email,
        service:    svcLabel,
        branchName: branch?.name,
        date:       formatDateDisplay(data.booking.date),
        time:       data.booking.time_slot,
        ref:        data.booking.booking_ref,
        oldDate:    formatDateDisplay(booking.date),
        oldTime:    booking.time_slot,
      })
      onDone(data.booking)
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">Reschedule Appointment</h2>
      <p className="text-gray-500 text-sm mb-6">
        Currently <span className="font-semibold text-sot-dark">{formatDateDisplay(booking.date)} · {booking.time_slot}</span>. Pick a new date and time.
      </p>

      <div className="mb-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">New Date</label>
        <input
          type="date"
          value={date}
          min={getTodayStr()}
          max={getMaxDateStr()}
          onChange={e => { setDate(e.target.value); setTime('') }}
          className="input-field max-w-xs"
        />
        {date && <p className="text-primary text-sm font-medium mt-2">{formatDateDisplay(date)}</p>}
      </div>

      {date && (
        <div className="mb-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">New Time</label>
          {loadingSlots ? (
            <div className="flex items-center gap-2 text-gray-400 text-sm"><div className="spinner w-4 h-4" /> Checking availability…</div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {TIME_SLOTS.map(slot => {
                const isBooked = bookedSlots.includes(slot)
                const isSelected = time === slot
                return (
                  <button
                    key={slot}
                    disabled={isBooked}
                    onClick={() => setTime(slot)}
                    className={`py-2.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                      isBooked ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through'
                        : isSelected ? 'bg-primary border-primary text-white shadow-sm shadow-primary/25'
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

      {error && <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600 mb-4">{error}</div>}

      <div className="flex items-center justify-between gap-4 pt-2">
        <button onClick={onBack} className="btn-ghost text-sm">Back</button>
        <button onClick={confirm} disabled={!date || !time || submitting} className="btn-primary disabled:opacity-40">
          {submitting ? <><div className="spinner w-4 h-4" /> Rescheduling…</> : 'Confirm New Time'}
        </button>
      </div>
    </div>
  )
}

// ─── Cancel flow ──────────────────────────────────────────────────────────────
function CancelForm({ booking, lookupInfo, onDone, onBack }) {
  const { language } = useLanguage()
  const { getBranchById } = useBranches()
  const { getServiceById } = useServices({})
  const branch = getBranchById(booking.branch_id)
  const svc = getServiceById(booking.service)
  const svcLabel = svc ? serviceName(svc, language) : booking.service?.replace(/_/g, ' ')

  const [reason, setReason] = useState('')
  const [otherText, setOtherText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const finalReason = reason === 'Other' ? otherText.trim() : reason
  const canSubmit = reason && (reason !== 'Other' || otherText.trim().length > 0)

  async function confirm() {
    if (!canSubmit) return
    setSubmitting(true)
    setError('')
    try {
      const data = await callManageBooking({
        action: 'cancel',
        booking_ref: lookupInfo.ref,
        contact: lookupInfo.contact,
        reason: finalReason,
      })
      sendBookingEmail({
        type:                'cancelled',
        name:                data.booking.customer_name,
        email:               data.booking.customer_email,
        service:             svcLabel,
        branchName:          branch?.name,
        date:                formatDateDisplay(data.booking.date),
        time:                data.booking.time_slot,
        ref:                 data.booking.booking_ref,
        cancellationReason:  finalReason,
      })
      onDone(data.booking)
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">Cancel Appointment</h2>
      <p className="text-gray-500 text-sm mb-6">
        Sorry to see you go! Please let us know why so we can improve.
      </p>

      <div className="space-y-2 max-w-md mb-4">
        {CANCEL_REASONS.map(r => (
          <label key={r} className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${
            reason === r ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/40'
          }`}>
            <input type="radio" name="cancel_reason" value={r} checked={reason === r} onChange={e => setReason(e.target.value)} className="accent-primary" />
            <span className="text-sm font-medium text-sot-dark">{r}</span>
          </label>
        ))}
      </div>

      {reason === 'Other' && (
        <div className="max-w-md mb-4">
          <textarea
            placeholder="Please tell us more…"
            value={otherText}
            onChange={e => setOtherText(e.target.value)}
            rows={3}
            className="input-field"
          />
        </div>
      )}

      {error && <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600 mb-4 max-w-md">{error}</div>}

      <div className="flex items-center justify-between gap-4 pt-2 max-w-md">
        <button onClick={onBack} className="btn-ghost text-sm">Back</button>
        <button onClick={confirm} disabled={!canSubmit || submitting}
          className="inline-flex items-center gap-2 bg-red-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-40">
          {submitting ? <><div className="spinner w-4 h-4" /> Cancelling…</> : 'Confirm Cancellation'}
        </button>
      </div>
    </div>
  )
}

// ─── Result screens ─────────────────────────────────────────────────────────────
function RescheduleDone({ booking, onStartOver }) {
  return (
    <div className="text-center py-4">
      <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-5">
        <svg className="w-10 h-10 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.5 5H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
      </div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">Booking Rescheduled</h2>
      <p className="text-gray-500 mb-6">Your new appointment is confirmed.</p>
      <div className="bg-sot-gray rounded-xl p-5 text-left max-w-sm mx-auto mb-8">
        <div className="text-sm font-semibold text-sot-dark">{formatDateDisplay(booking.date)} · {booking.time_slot}</div>
        <div className="text-xs text-gray-400 mt-1">Ref: {booking.booking_ref}</div>
      </div>
      <button onClick={onStartOver} className="btn-secondary">Manage Another Booking</button>
    </div>
  )
}

function CancelDone({ booking, onStartOver }) {
  return (
    <div className="text-center py-4">
      <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
        <svg className="w-10 h-10 text-red-600" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/></svg>
      </div>
      <h2 className="text-2xl font-bold text-sot-dark mb-2">Booking Cancelled</h2>
      <p className="text-gray-500 mb-6">We're sorry to see you go. Ref: <span className="font-mono">{booking.booking_ref}</span></p>
      <button onClick={onStartOver} className="btn-secondary">Manage Another Booking</button>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ManageBookingPage() {
  const [view, setView] = useState('lookup') // lookup | summary | reschedule | cancel | reschedule_done | cancel_done
  const [booking, setBooking] = useState(null)
  const [lookupInfo, setLookupInfo] = useState(null)

  function reset() {
    setView('lookup'); setBooking(null); setLookupInfo(null)
  }

  function handleFound(b, info) {
    setBooking(b); setLookupInfo(info); setView('summary')
  }

  return (
    <>
      <Helmet>
        <title>Manage My Booking — Sun Optical Technologies</title>
        <meta name="description" content="Reschedule or cancel your Sun Optical Technologies appointment online." />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/manage-booking" />
      </Helmet>

      <section className="bg-sot-gray border-b border-gray-200">
        <div className="container-sot py-10 md:py-14 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 text-sm font-medium mb-4">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>
            Manage Your Appointment
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-sot-dark mb-2">Reschedule or Cancel</h1>
          <p className="text-gray-500 text-lg max-w-md mx-auto">Changes can be made online up to 24 hours before your appointment.</p>
        </div>
      </section>

      <section className="bg-white section-padding pt-12">
        <div className="container-sot">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-7 md:p-10">
                {view === 'lookup' && <LookupForm onFound={handleFound} />}
                {view === 'summary' && booking && (
                  <BookingSummary
                    booking={booking}
                    lookupInfo={lookupInfo}
                    onRescheduleClick={() => setView('reschedule')}
                    onCancelClick={() => setView('cancel')}
                    onStartOver={reset}
                  />
                )}
                {view === 'reschedule' && booking && (
                  <RescheduleForm
                    booking={booking}
                    lookupInfo={lookupInfo}
                    onBack={() => setView('summary')}
                    onDone={b => { setBooking(b); setView('reschedule_done') }}
                  />
                )}
                {view === 'cancel' && booking && (
                  <CancelForm
                    booking={booking}
                    lookupInfo={lookupInfo}
                    onBack={() => setView('summary')}
                    onDone={b => { setBooking(b); setView('cancel_done') }}
                  />
                )}
                {view === 'reschedule_done' && booking && <RescheduleDone booking={booking} onStartOver={reset} />}
                {view === 'cancel_done' && booking && <CancelDone booking={booking} onStartOver={reset} />}
              </div>
            </div>

            <p className="text-center text-gray-400 text-xs mt-6">
              Need help? Call us at{' '}
              <a href="tel:+251911220004" className="text-primary hover:underline">+251 911 22 00 04</a>
              {' '}or{' '}
              <a href="https://wa.me/251911220004" target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline">WhatsApp us</a>.
              {' '}Don't have a booking yet? <Link to="/booking" className="text-primary hover:underline">Book an appointment</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}