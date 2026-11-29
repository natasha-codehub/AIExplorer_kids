-- AI Explorer: grown-up sign-in and feedback (case file 02).
-- Run once in Supabase > SQL Editor > New query > Run.
-- Like the events table, these are locked: only the app's server (secret key) reads and writes.

-- One row per grown-up who gave consent. The Google login itself lives in auth.users.
create table if not exists public.parents (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  consent_at timestamptz not null,
  consent_version text not null,
  created_at timestamptz not null default now()
);

-- The child: a nickname only. No name, no age.
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 20),
  created_at timestamptz not null default now()
);

-- Feedback after case file 02: enjoyed (kid), learned + wants to continue + fair price (grown-up).
-- No payment is taken; this records the intent to pay.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents(id) on delete cascade,
  child_id uuid references public.children(id) on delete cascade,
  case_file text not null,
  enjoying text not null check (enjoying in ('loving_it', 'its_okay', 'not_really')),
  learned text not null check (learned in ('yes_explained', 'a_little', 'not_really')),
  wants_more text not null check (wants_more in ('yes', 'maybe', 'not_now')),
  price_band text check (price_band in ('inr_199', 'inr_399', 'inr_599', 'not_sure')),
  created_at timestamptz not null default now()
);

create index if not exists children_parent_idx on public.children (parent_id);
create index if not exists feedback_parent_idx on public.feedback (parent_id);

alter table public.parents enable row level security;
alter table public.children enable row level security;
alter table public.feedback enable row level security;

-- Your read-out: intent to continue (and fair price) by enjoyment and learning.
create or replace view public.feedback_summary as
select wants_more, price_band, enjoying, learned, count(*) as answers
from public.feedback
group by wants_more, price_band, enjoying, learned
order by answers desc;
revoke all on public.feedback_summary from anon, authenticated;

-- To delete a family when they ask: Supabase > Authentication > Users > delete the user.
-- Their parents, children and feedback rows are removed with it.

-- v2 (29 Nov): keep the parent's email on the parents row too, for easy reading.
alter table public.parents add column if not exists email text;
