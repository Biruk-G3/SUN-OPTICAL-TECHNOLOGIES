// src/lib/email.js
// Shared EmailJS sender for all booking lifecycle emails (confirmed / rescheduled / cancelled).
// Uses a single EmailJS template (VITE_EMAILJS_TEMPLATE_ID) with an `event_type` variable so
// the template itself can show different copy per event — no need for separate template IDs.
//
// In your EmailJS template, you can reference:
//   {{event_type}}          — "Booking Confirmed" | "Booking Rescheduled" | "Booking Cancelled"
//   {{to_name}}              — customer name
//   {{service_name}}         — service label
//   {{branch_name}}          — branch name
//   {{date}} / {{time}}      — the (new, if rescheduled) date/time
//   {{booking_ref}}          — booking reference
//   {{old_date}} / {{old_time}} — only populated on reschedule (previous slot)
//   {{cancellation_reason}}  — only populated on cancel
//
// Graceful no-op if EmailJS env vars aren't configured, or if the booking has no email on file.

const EVENT_LABELS = {
  confirmed:   'Booking Confirmed',
  rescheduled: 'Booking Rescheduled',
  cancelled:   'Booking Cancelled',
}

export async function sendBookingEmail({
  type,               // 'confirmed' | 'rescheduled' | 'cancelled'
  name,
  email,
  service,
  branchName,
  date,
  time,
  ref,
  oldDate = '',
  oldTime = '',
  cancellationReason = '',
}) {
  try {
    if (!email) return // no email on file — nothing to send

    const serviceId  = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey   = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    if (!serviceId || !templateId || !publicKey) return

    const { default: emailjs } = await import('@emailjs/browser')
    await emailjs.send(serviceId, templateId, {
      to_name:              name,
      to_email:             email,
      service_name:         service,
      branch_name:          branchName,
      date,
      time,
      booking_ref:          ref,
      event_type:           EVENT_LABELS[type] || 'Booking Update',
      old_date:             oldDate,
      old_time:              oldTime,
      cancellation_reason:  cancellationReason,
    }, publicKey)
  } catch (e) {
    console.warn('[SOT] EmailJS not configured or failed:', e)
  }
}