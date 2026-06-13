-- ─── SOT Phase 2: pg_cron + pg_net Setup ─────────────────────────────────────
-- Run each block in Supabase Dashboard → SQL Editor in order.

-- ── Step A: Enable required extensions (if not already enabled) ──────────────
-- Also enable via Dashboard → Database → Extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;


-- ── Step B: Schedule the Edge Function every 5 minutes ───────────────────────
-- Replace {YOUR_SUPABASE_PROJECT_REF} with your actual project ref
-- (found in Supabase Dashboard → Settings → General → Reference ID)
-- Replace {SUPABASE_ANON_KEY} with your anon/public key
-- (found in Supabase Dashboard → Settings → API → Project API keys → anon public)

SELECT cron.schedule(
  'sot-appointment-reminders',          -- job name (unique)
  '*/5 * * * *',                        -- every 5 minutes
  $$
  SELECT net.http_post(
    url     := 'https://{YOUR_SUPABASE_PROJECT_REF}.supabase.co/functions/v1/send-reminder',
    headers := '{"Authorization": "Bearer {SUPABASE_ANON_KEY}", "Content-Type": "application/json"}'::jsonb,
    body    := '{}'::jsonb
  )
  $$
);


-- ── Step C: Verify the job was registered ────────────────────────────────────
SELECT jobid, jobname, schedule, command
FROM cron.job
WHERE jobname = 'sot-appointment-reminders';


-- ── Step D: (Optional) Unschedule if you ever need to remove it ──────────────
-- SELECT cron.unschedule('sot-appointment-reminders');


-- ─── Edge Function Secrets ────────────────────────────────────────────────────
-- Set these in Supabase Dashboard → Edge Functions → send-reminder → Secrets
-- (or via Supabase CLI: supabase secrets set KEY=value)
--
-- TELEGRAM_BOT_TOKEN       = your_bot_token_from_botfather
-- SUPABASE_SERVICE_ROLE_KEY = your_service_role_key  (NOT the anon key)
--
-- SUPABASE_URL is injected automatically by Supabase — no need to set it.
