-- ===========================================================================
-- Floral AI — join & learn applications
--
-- Covers both sides of /join: people who want to make for us, and people who
-- want to learn from us. One table with a `track` discriminator rather than
-- two near-identical tables — the fields overlap almost entirely and the
-- follow-up process is the same inbox either way.
-- ===========================================================================

do $$ begin
  create type application_track as enum ('work', 'learn');
exception when duplicate_object then null; end $$;

do $$ begin
  create type application_status as enum (
    'new', 'reviewing', 'shortlisted', 'accepted', 'declined', 'withdrawn'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type skill_level as enum ('none', 'beginner', 'intermediate', 'advanced');
exception when duplicate_object then null; end $$;

create table if not exists public.applications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users (id) on delete set null,
  track         application_track not null,
  full_name     text not null,
  email         text not null,
  phone         text not null,
  city          text,
  country       text not null default 'India',
  -- 'work': the role applied for. 'learn': the workshop chosen.
  option_slug   text not null,
  skill         skill_level not null default 'none',
  -- Hours per week they can commit (work), or preferred pace (learn).
  availability  text,
  portfolio_url text,
  message       text,
  status        application_status not null default 'new',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists applications_track_status_idx
  on public.applications (track, status, created_at desc);

create index if not exists applications_email_idx
  on public.applications (lower(email));

comment on table public.applications is
  'Applications to work with us or learn with us, submitted from /join.';

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS — same posture as the other public forms: anyone may submit, only the
-- applicant and admins may read back.
-- ---------------------------------------------------------------------------

alter table public.applications enable row level security;

drop policy if exists "applications: anyone insert" on public.applications;
create policy "applications: anyone insert" on public.applications
  for insert with check (true);

drop policy if exists "applications: read own or admin" on public.applications;
create policy "applications: read own or admin" on public.applications
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "applications: admin update" on public.applications;
create policy "applications: admin update" on public.applications
  for update using (public.is_admin()) with check (public.is_admin());
