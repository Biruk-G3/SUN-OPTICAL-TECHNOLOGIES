// /api/telegram.js — SOT Telegram Bot Webhook (Vercel Serverless Function)
// Receives all updates sent to the bot and responds accordingly.
// NEVER expose TELEGRAM_BOT_TOKEN — this runs server-side only.

const BOOKING_URL = 'https://www.sunopticaltechnologies.com/booking'
const BOT_TOKEN   = process.env.TELEGRAM_BOT_TOKEN

// ─── Send a message via Telegram Bot API ─────────────────────────────────────
async function sendMessage(chat_id, text, reply_markup) {
  const body = { chat_id, text, parse_mode: 'Markdown' }
  if (reply_markup) body.reply_markup = reply_markup

  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
  return res.json()
}

// ─── Main handler ─────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  // Only accept POST from Telegram
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Guard: ensure bot token is configured
  if (!BOT_TOKEN) {
    console.error('[SOT Bot] TELEGRAM_BOT_TOKEN is not set')
    return res.status(500).json({ error: 'Bot not configured' })
  }

  try {
    const update = req.body
    const message = update?.message

    // Ignore non-message updates (callback_query, inline_query, etc.)
    if (!message) {
      return res.status(200).json({ ok: true })
    }

    const chat_id   = message.chat.id
    const text      = message.text || ''
    const firstName = message.from?.first_name || 'there'

    // ── /start command ────────────────────────────────────────────────────────
    if (text.startsWith('/start')) {
      await sendMessage(
        chat_id,
        `👁️ Welcome to *Sun Optical Technologies*, ${firstName}!\n\nBook your eye care appointment at any of our *14 branches* across Addis Ababa.\n\nTap the button below to get started 👇`,
        {
          inline_keyboard: [[
            {
              text: '📅 Book Appointment',
              web_app: { url: BOOKING_URL },
            },
          ]],
        }
      )
      return res.status(200).json({ ok: true })
    }

    // ── /help command ─────────────────────────────────────────────────────────
    if (text.startsWith('/help')) {
      await sendMessage(
        chat_id,
        `*Sun Optical Technologies — Help*\n\n📅 *Book an appointment* — tap the button below\n📞 *Call us* — +251 911 22 00 04\n🌐 *Website* — [sunopticaltechnologies.com](https://www.sunopticaltechnologies.com)\n\nWe have 14 branches across Addis Ababa, offering:\n• Eye exams\n• Prescription lenses & frames\n• Contact lenses\n• Pediatric eye care\n• Low vision care\n• Post-surgery follow-up`,
        {
          inline_keyboard: [[
            {
              text: '📅 Book Appointment',
              web_app: { url: BOOKING_URL },
            },
          ]],
        }
      )
      return res.status(200).json({ ok: true })
    }

    // ── Any other message ─────────────────────────────────────────────────────
    await sendMessage(
      chat_id,
      `Hi ${firstName}! 👋\n\nI'm the SOT booking assistant. I can help you book an eye care appointment.\n\nTap the button below to open our booking system 👇`,
      {
        inline_keyboard: [[
          {
            text: '📅 Book Appointment',
            web_app: { url: BOOKING_URL },
          },
        ]],
      }
    )

    return res.status(200).json({ ok: true })

  } catch (err) {
    console.error('[SOT Bot] Webhook error:', err)
    // Always return 200 to Telegram — otherwise it will retry endlessly
    return res.status(200).json({ ok: true })
  }
}