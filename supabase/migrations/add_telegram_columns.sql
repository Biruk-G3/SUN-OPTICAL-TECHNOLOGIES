-- ─── SOT Phase 2: Telegram Integration — DB Migration ────────────────────────
-- Run this in Supabase Dashboard → SQL Editor

-- 1. Add telegram_chat_id column (captured from Telegram WebApp SDK at booking)
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS telegram_chat_id text;

-- 2. Add reminder_sent flag (prevents duplicate reminders from firing)
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS reminder_sent boolean DEFAULT false;

-- 3. Index for the pg_cron reminder query (fast lookup of un-reminded TG bookings)
CREATE INDEX IF NOT EXISTS idx_bookings_reminder
  ON bookings (telegram_chat_id, reminder_sent, date, time_slot, status)
  WHERE telegram_chat_id IS NOT NULL AND reminder_sent = false;

-- Verify columns were added:
-- SELECT column_name, data_type, column_default
-- FROM information_schema.columns
-- WHERE table_name = 'bookings'
-- ORDER BY ordinal_position;
