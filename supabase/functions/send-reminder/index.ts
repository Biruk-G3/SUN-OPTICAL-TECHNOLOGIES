// supabase/functions/send-reminder/index.ts
// SOT Appointment Reminder — Supabase Edge Function (Deno runtime)
// Triggered every 5 minutes by pg_cron via pg_net HTTP POST.
// Finds bookings due in 55–65 min with a Telegram chat_id, sends reminders,
// then marks reminder_sent = true so no booking is ever reminded twice.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL          = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY  = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const TELEGRAM_BOT_TOKEN    = Deno.env.get('TELEGRAM_BOT_TOKEN')!

// Branch name lookup (mirrors src/data/branches.js — kept in sync manually or via shared table)
const BRANCH_NAMES: Record<string, string> = {
  b01: 'SOT Legahar (HQ)',
  b02: 'SOT Bole',
  b03: 'SOT Piazza',
  b04: 'SOT Megenagna',
  b05: 'SOT Sarbet',
  b06: 'SOT Kazanchis',
  b07: 'SOT CMC',
  b08: 'SOT Gerji',
  b09: 'SOT Saris',
  b10: 'SOT Akaki',
  b11: 'SOT Merkato',
  b12: 'SOT Mexico',
  b13: 'SOT Lideta',
  b14: 'SOT Summit',
}

// ─── Send a single Telegram message ──────────────────────────────────────────
async function sendTelegramMessage(chat_id: string, text: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text, parse_mode: 'Markdown' }),
      }
    )
    const data = await res.json()
    if (!data.ok) {
      console.error(`[SOT Reminder] Telegram error for chat ${chat_id}:`, data)
    }
    return data.ok
  } catch (err) {
    console.error(`[SOT Reminder] Failed to send to chat ${chat_id}:`, err)
    return false
  }
}

// ─── Build the reminder message text ─────────────────────────────────────────
function buildReminderText(booking: {
  customer_name: string
  service: string
  branch_id: string
  time_slot: string
  date: string
}): string {
  const branchName = BRANCH_NAMES[booking.branch_id] ?? booking.branch_id
  // Capitalize service key for display
  const serviceDisplay = booking.service.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

  return `👁️ *SOT Appointment Reminder*

Hi ${booking.customer_name}! Your appointment is in 1 hour.

📋 *Service:* ${serviceDisplay}
🏥 *Branch:* ${branchName}
🕐 *Time:* ${booking.time_slot}
📅 *Date:* ${booking.date}

See you soon at Sun Optical Technologies! 🙌
If you need to reschedule, please call us: *+251 911 22 00 04*`
}

// ─── Main handler ─────────────────────────────────────────────────────────────
Deno.serve(async (req: Request) => {
  // Accept POST only (triggered by pg_cron / pg_net)
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Guard: verify required env vars
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !TELEGRAM_BOT_TOKEN) {
    console.error('[SOT Reminder] Missing required environment variables')
    return new Response(JSON.stringify({ error: 'Server misconfiguration' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Use service role key — bypasses RLS so we can write reminder_sent = true
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  try {
    // ── Query: bookings due in 55–65 minutes, not yet reminded, via Telegram ──
    // We calculate "now + 55 min" and "now + 65 min" in the query.
    // The date+time_slot combination is assembled for comparison.
    // time_slot is stored as e.g. "09:30 AM" — we convert using TO_TIMESTAMP.
    const { data: bookings, error: queryError } = await supabase
      .from('bookings')
      .select('id, customer_name, service, branch_id, date, time_slot, telegram_chat_id')
      .eq('reminder_sent', false)
      .neq('status', 'Cancelled')
      .neq('status', 'cancelled')
      .not('telegram_chat_id', 'is', null)

    if (queryError) {
      console.error('[SOT Reminder] Query error:', queryError)
      return new Response(JSON.stringify({ error: 'Query failed', detail: queryError }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (!bookings || bookings.length === 0) {
      return new Response(JSON.stringify({ ok: true, processed: 0, message: 'No bookings to process' }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // ── Filter in JS: find bookings whose appointment is in 55–65 minutes ──
    const now = new Date()
    const windowStart = new Date(now.getTime() + 55 * 60 * 1000)
    const windowEnd   = new Date(now.getTime() + 65 * 60 * 1000)

    const due = bookings.filter(b => {
      // Parse time_slot like "09:30 AM" or "02:00 PM"
      const [timePart, meridiem] = b.time_slot.split(' ')
      let [hours, minutes] = timePart.split(':').map(Number)
      if (meridiem === 'PM' && hours !== 12) hours += 12
      if (meridiem === 'AM' && hours === 12) hours = 0

      // Build appointment datetime (Ethiopia is UTC+3)
      const apptDate = new Date(`${b.date}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00+03:00`)

      return apptDate >= windowStart && apptDate <= windowEnd
    })

    if (due.length === 0) {
      return new Response(JSON.stringify({ ok: true, processed: 0, message: 'No reminders due in this window' }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // ── Send reminders and mark reminder_sent = true ───────────────────────
    const results = await Promise.allSettled(
      due.map(async (booking) => {
        const text = buildReminderText(booking)
        const sent = await sendTelegramMessage(booking.telegram_chat_id, text)

        if (sent) {
          // Mark as reminded — uses service role key so RLS won't block the write
          const { error: updateError } = await supabase
            .from('bookings')
            .update({ reminder_sent: true })
            .eq('id', booking.id)

          if (updateError) {
            console.error(`[SOT Reminder] Failed to mark reminder_sent for booking ${booking.id}:`, updateError)
          }
        }

        return { id: booking.id, sent }
      })
    )

    const summary = results.map(r => r.status === 'fulfilled' ? r.value : { error: r.reason })
    console.log('[SOT Reminder] Processed:', summary)

    return new Response(
      JSON.stringify({ ok: true, processed: due.length, results: summary }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (err) {
    console.error('[SOT Reminder] Unexpected error:', err)
    return new Response(JSON.stringify({ error: 'Unexpected error', detail: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
