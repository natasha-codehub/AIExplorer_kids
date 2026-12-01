-- AI Investigator: the AI coach at Teach Spark.
-- Run once in Supabase > SQL Editor > New query > Run (after grownups.sql).
-- Locked like the other tables: only the app's server (secret key) reads and writes.

-- One row per AI call (or per fixed-line fallback for a signed-in family).
create table if not exists public.ai_calls (
  id uuid primary key default gen_random_uuid(),
  ts timestamptz not null default now(),
  parent_id uuid references public.parents(id) on delete cascade, -- null when no grown-up is signed in
  device_id text,                     -- the random device id, for per-device limits
  child_id uuid references public.children(id) on delete cascade,
  brick_id text not null,
  step text not null,                 -- 'teach' for now
  try_no int not null,
  prompt_version text not null,
  model text,
  source text not null check (source in ('ai', 'fallback', 'safety')),
  verdict text,                       -- got_it, partly, not_yet, off_topic, needs_grownup
  confidence text,                    -- high or low
  gap text,
  flags text[] not null default '{}', -- answer_leak, too_long, worry, personal_info...
  fallback_reason text,               -- ai_off, timeout, daily_limit, answer_leak...
  input_tokens int,
  output_tokens int,
  cached_tokens int,
  cost_usd numeric(10, 6),
  latency_ms int,
  kid_line text,                      -- only with consent, for review. Deleted after 30 days.
  reply text,
  helpful boolean                     -- the kid's thumbs up or down (later)
);

-- v2 (30 Nov): coach without sign-in. Run these if you made the table before.
alter table public.ai_calls alter column parent_id drop not null;
alter table public.ai_calls add column if not exists device_id text;
alter table public.ai_calls add column if not exists confidence text;
create index if not exists ai_calls_device_ts_idx on public.ai_calls (device_id, ts);

create index if not exists ai_calls_parent_ts_idx on public.ai_calls (parent_id, ts);
create index if not exists ai_calls_ts_idx on public.ai_calls (ts);
alter table public.ai_calls enable row level security;

-- Your daily read-out: spend, calls, fallbacks, slow replies, flags.
drop view if exists public.ai_daily;
create view public.ai_daily as
select
  date_trunc('day', ts)::date as day,
  count(*) as calls,
  count(*) filter (where source = 'ai') as ai_replies,
  round(100.0 * count(*) filter (where source = 'fallback') / greatest(count(*), 1), 1) as fallback_pct,
  count(*) filter (where source = 'safety') as safety_flags,
  count(*) filter (where 'answer_leak' = any(flags)) as leaks_caught,
  count(*) filter (where confidence = 'low') as unsure,
  count(*) filter (where helpful = false) as huh_taps,
  count(*) filter (where model is not null) as engine_calls,
  round(sum(coalesce(cost_usd, 0)), 4) as spend_usd,
  percentile_disc(0.95) within group (order by latency_ms) as p95_ms
from public.ai_calls
group by 1
order by 1 desc;
revoke all on public.ai_daily from anon, authenticated;

-- Verdict mix by brick: lots of 'not_yet' means the brick needs work, not the kid.
create or replace view public.ai_verdicts as
select brick_id, verdict, count(*) as calls
from public.ai_calls
where source = 'ai'
group by 1, 2
order by 1, 3 desc;
revoke all on public.ai_verdicts from anon, authenticated;

-- Weekly review: every flagged reply, every "Huh?", plus 20 random ones.
--   select * from ai_calls where helpful = false order by ts desc;
--   select * from ai_calls where cardinality(flags) > 0 order by ts desc;
--   select * from ai_calls where source = 'ai' order by random() limit 20;

-- 30-day clean-up of what the kids typed. Run weekly (or schedule it with pg_cron if you turn it on):
--   update public.ai_calls set kid_line = null, reply = null where ts < now() - interval '30 days';
