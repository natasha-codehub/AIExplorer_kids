-- AI Explorer: events table. Paste this into Supabase > SQL Editor > New query > Run.
create table if not exists public.events (
  id         bigint generated always as identity primary key,
  ts         timestamptz not null default now(),
  event      text not null,
  brick_id   text,
  week       text,
  src        text,
  family     text,
  device_id  text,
  props      jsonb not null default '{}'::jsonb
);

create index if not exists events_ts_idx     on public.events (ts);
create index if not exists events_family_idx on public.events (family);
create index if not exists events_event_idx  on public.events (event);

-- Lock the table: no public reads or writes. Only the app's server
-- (using the service role key, kept in Vercel) can write and read.
alter table public.events enable row level security;

-- Handy views for checking the test in Supabase's Table Editor.
create or replace view public.family_summary as
select
  family,
  count(distinct device_id)                                         as devices,
  bool_or(event = 'brick_started' and coalesce(week,'1') = '1')     as started_week1,
  bool_or(event = 'brick_started' and week = '2')                   as started_week2,
  count(*) filter (where event = 'brick_finished')                  as missions_finished,
  round(avg((props->>'totalMs')::numeric) filter (where event = 'brick_finished') / 60000, 1) as avg_minutes,
  max(ts)                                                           as last_seen
from public.events
where coalesce(src,'') <> 'friend'
group by family
order by family;

create or replace view public.choices as
select ts, family, brick_id, event,
       props->>'choice' as choice, props->>'attempt' as attempt, props->>'correct' as correct,
       props->>'value' as value, props->>'fixed' as fixed, props->>'mode' as mode
from public.events
where event in ('first_guess','family_mode','fave_pick','match_pick','fail_answer','fix_rule','teach_input','share_click')
order by ts desc;

-- Views are only for you in the dashboard; keep them private too.
revoke all on public.family_summary from anon, authenticated;
revoke all on public.choices from anon, authenticated;
