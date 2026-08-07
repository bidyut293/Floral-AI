-- ===========================================================================
-- Floral AI — initial schema
--
-- Design note: the product catalogue lives in the codebase
-- (src/lib/data/catalog.ts), not in Postgres. It changes at the speed of
-- deploys, is fully static-renderable and needs no round-trip for SEO. The
-- database owns the things that are genuinely dynamic and user-owned:
-- profiles, orders, enquiries and reviews.
--
-- Order line items therefore store a *snapshot* of the product at purchase
-- time (name, price, image). That is correct e-commerce practice regardless
-- of where the catalogue lives — a historical order must not change when a
-- price changes.
-- ===========================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

do $$ begin
  create type order_status as enum (
    'pending', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pending', 'paid', 'failed', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('card', 'upi', 'netbanking', 'wallet', 'cod');
exception when duplicate_object then null; end $$;

do $$ begin
  create type enquiry_status as enum ('new', 'contacted', 'quoted', 'won', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('customer', 'wholesale', 'admin');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- profiles — 1:1 with auth.users
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  phone       text,
  avatar_url  text,
  role        user_role not null default 'customer',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'Public profile data mirrored from auth.users.';

-- ---------------------------------------------------------------------------
-- addresses
-- ---------------------------------------------------------------------------

create table if not exists public.addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  label       text,
  full_name   text not null,
  phone       text not null,
  line1       text not null,
  line2       text,
  city        text not null,
  state       text not null,
  postal_code text not null,
  country     text not null default 'India',
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists addresses_user_id_idx on public.addresses (user_id);

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------

create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique,
  -- Null for guest checkout; the email column is then the only contact route.
  user_id          uuid references auth.users (id) on delete set null,
  email            text not null,
  phone            text,
  status           order_status not null default 'pending',
  payment_status   payment_status not null default 'pending',
  payment_method   payment_method not null,
  payment_ref      text,
  subtotal         numeric(10, 2) not null check (subtotal >= 0),
  shipping_fee     numeric(10, 2) not null default 0 check (shipping_fee >= 0),
  discount         numeric(10, 2) not null default 0 check (discount >= 0),
  total            numeric(10, 2) not null check (total >= 0),
  currency         text not null default 'INR',
  shipping_address jsonb not null,
  notes            text,
  is_demo          boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_email_idx on public.orders (lower(email));
create index if not exists orders_created_at_idx on public.orders (created_at desc);

comment on column public.orders.is_demo is
  'True when placed through the mock payment flow, so real reporting can exclude it.';

-- ---------------------------------------------------------------------------
-- order_items — immutable snapshot of what was bought
-- ---------------------------------------------------------------------------

create table if not exists public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders (id) on delete cascade,
  product_slug  text not null,
  product_name  text not null,
  variant       text,
  unit_price    numeric(10, 2) not null check (unit_price >= 0),
  quantity      integer not null check (quantity > 0),
  line_total    numeric(10, 2) not null check (line_total >= 0),
  image_url     text,
  created_at    timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- wholesale_enquiries
-- ---------------------------------------------------------------------------

create table if not exists public.wholesale_enquiries (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references auth.users (id) on delete set null,
  contact_name   text not null,
  business_name  text not null,
  email          text not null,
  phone          text not null,
  city           text,
  country        text not null default 'India',
  categories     text[] not null default '{}',
  estimated_qty  integer,
  target_date    date,
  message        text,
  status         enquiry_status not null default 'new',
  created_at     timestamptz not null default now()
);

create index if not exists wholesale_enquiries_status_idx on public.wholesale_enquiries (status, created_at desc);

-- ---------------------------------------------------------------------------
-- contact_messages
-- ---------------------------------------------------------------------------

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  subject    text,
  message    text not null,
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- newsletter_subscribers
-- ---------------------------------------------------------------------------

create table if not exists public.newsletter_subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  source        text,
  unsubscribed  boolean not null default false,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------

create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  product_slug text not null,
  user_id      uuid not null references auth.users (id) on delete cascade,
  rating       smallint not null check (rating between 1 and 5),
  title        text,
  body         text,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (product_slug, user_id)
);

create index if not exists reviews_product_slug_idx on public.reviews (product_slug) where is_published;

-- ===========================================================================
-- Triggers
-- ===========================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- Create a profile row automatically whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only ever keep one default address per user.
create or replace function public.enforce_single_default_address()
returns trigger
language plpgsql
as $$
begin
  if new.is_default then
    update public.addresses
       set is_default = false
     where user_id = new.user_id
       and id <> new.id
       and is_default;
  end if;
  return new;
end;
$$;

drop trigger if exists addresses_single_default on public.addresses;
create trigger addresses_single_default
  after insert or update of is_default on public.addresses
  for each row execute function public.enforce_single_default_address();

-- ===========================================================================
-- Row Level Security
--
-- Default posture: deny. Every table below opts specific actions back in.
-- ===========================================================================

alter table public.profiles              enable row level security;
alter table public.addresses             enable row level security;
alter table public.orders                enable row level security;
alter table public.order_items           enable row level security;
alter table public.wholesale_enquiries   enable row level security;
alter table public.contact_messages      enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.reviews               enable row level security;

-- Helper: is the current JWT an admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- profiles ------------------------------------------------------------------
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);

-- addresses -----------------------------------------------------------------
drop policy if exists "addresses: own all" on public.addresses;
create policy "addresses: own all" on public.addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- orders --------------------------------------------------------------------
drop policy if exists "orders: read own" on public.orders;
create policy "orders: read own" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

-- A signed-in user may create an order for themselves. Guest orders are
-- written server-side with the service-role key, which bypasses RLS.
drop policy if exists "orders: insert own" on public.orders;
create policy "orders: insert own" on public.orders
  for insert with check (auth.uid() = user_id);

drop policy if exists "orders: admin update" on public.orders;
create policy "orders: admin update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

-- order_items ---------------------------------------------------------------
drop policy if exists "order_items: read via parent order" on public.order_items;
create policy "order_items: read via parent order" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "order_items: insert via own order" on public.order_items;
create policy "order_items: insert via own order" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );

-- wholesale_enquiries -------------------------------------------------------
-- Anyone (including anonymous visitors) may submit; only admins may read.
drop policy if exists "wholesale: anyone insert" on public.wholesale_enquiries;
create policy "wholesale: anyone insert" on public.wholesale_enquiries
  for insert with check (true);

drop policy if exists "wholesale: admin read" on public.wholesale_enquiries;
create policy "wholesale: admin read" on public.wholesale_enquiries
  for select using (public.is_admin() or auth.uid() = user_id);

-- contact_messages ----------------------------------------------------------
drop policy if exists "contact: anyone insert" on public.contact_messages;
create policy "contact: anyone insert" on public.contact_messages
  for insert with check (true);

drop policy if exists "contact: admin read" on public.contact_messages;
create policy "contact: admin read" on public.contact_messages
  for select using (public.is_admin());

-- newsletter ----------------------------------------------------------------
drop policy if exists "newsletter: anyone insert" on public.newsletter_subscribers;
create policy "newsletter: anyone insert" on public.newsletter_subscribers
  for insert with check (true);

drop policy if exists "newsletter: admin read" on public.newsletter_subscribers;
create policy "newsletter: admin read" on public.newsletter_subscribers
  for select using (public.is_admin());

-- reviews -------------------------------------------------------------------
drop policy if exists "reviews: public read published" on public.reviews;
create policy "reviews: public read published" on public.reviews
  for select using (is_published or auth.uid() = user_id or public.is_admin());

drop policy if exists "reviews: write own" on public.reviews;
create policy "reviews: write own" on public.reviews
  for insert with check (auth.uid() = user_id);

drop policy if exists "reviews: update own" on public.reviews;
create policy "reviews: update own" on public.reviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reviews: delete own" on public.reviews;
create policy "reviews: delete own" on public.reviews
  for delete using (auth.uid() = user_id or public.is_admin());
