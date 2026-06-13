// /api/telegram.js — SOT Telegram Bot Webhook (Vercel Serverless Function)

const BOOKING_URL = 'https://www.sunopticaltechnologies.com/booking'

async function sendMessage(botToken, chat_id, text, reply_markup) {
  const body = { chat_id, text, parse_mode: 'Markdown' }
  if (reply_markup) body.reply_markup = reply_markup

  const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
  const data = await res.json()
  console.log('[SOT Bot] sendMessage response:', JSON.stringify(data))
  return data
}

export default async function handler(req, res) {
  // const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
  const BOT_TOKEN = '8828633507:AAFlSF4vwgJTsm1qMN5RPcExJzntF_tyRwY'

  console.log('[SOT Bot] method:', req.method)
  console.log('[SOT Bot] BOT_TOKEN set:', !!BOT_TOKEN)
  console.log('[SOT Bot] BOT_TOKEN prefix:', BOT_TOKEN?.slice(0, 4))
  console.log('[SOT Bot] body:', JSON.stringify(req.body))

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!BOT_TOKEN) {
    console.error('[SOT Bot] TELEGRAM_BOT_TOKEN is not set')
    return res.status(500).json({ error: 'Bot not configured' })
  }

  try {
    const update = req.body
    const message = update?.message

    if (!message) {
      return res.status(200).json({ ok: true })
    }

    const chat_id   = message.chat.id
    const text      = message.text || ''
    const firstName = message.from?.first_name || 'there'

    console.log('[SOT Bot] chat_id:', chat_id, 'text:', text)

    if (text.startsWith('/start')) {
      await sendMessage(
        BOT_TOKEN,
        chat_id,
        `👁️ Welcome to *Sun Optical Technologies*, ${firstName}!\n\nBook your eye care appointment at any of our *14 branches* across Addis Ababa.\n\nTap the button below to get started 👇`,
        {
          inline_keyboard: [[
            { text: '📅 Book Appointment', web_app: { url: BOOKING_URL } },
          ]],
        }
      )
      return res.status(200).json({ ok: true })
    }

    if (text.startsWith('/help')) {
      await sendMessage(
        BOT_TOKEN,
        chat_id,
        `*Sun Optical Technologies — Help*\n\n📅 *Book an appointment* — tap the button below\n📞 *Call us* — +251 911 22 00 04`,
        {
          inline_keyboard: [[
            { text: '📅 Book Appointment', web_app: { url: BOOKING_URL } },
          ]],
        }
      )
      return res.status(200).json({ ok: true })
    }

    await sendMessage(
      BOT_TOKEN,
      chat_id,
      `Hi ${firstName}! 👋\n\nI'm the SOT booking assistant. Tap the button below to book an appointment 👇`,
      {
        inline_keyboard: [[
          { text: '📅 Book Appointment', web_app: { url: BOOKING_URL } },
        ]],
      }
    )

    return res.status(200).json({ ok: true })

  } catch (err) {
    console.error('[SOT Bot] Webhook error:', err)
    return res.status(200).json({ ok: true })
  }
}