-- Crystal People (Lite) schema
-- Prototype: hardcoded users, no Supabase Auth. Passwords live in a table the
-- browser cannot read; login goes through a SECURITY DEFINER function.

create extension if not exists pgcrypto;

create table if not exists public.users (
  id          uuid primary key default gen_random_uuid(),
  username    text not null unique,
  name        text not null,
  role        text not null check (role in ('manager', 'employee')),
  title       text,
  created_at  timestamptz not null default now()
);

create table if not exists public.credentials (
  user_id   uuid primary key references public.users(id) on delete cascade,
  password  text not null -- plain text on purpose: hardcoded demo users only
);

-- One row per employee per month.
create table if not exists public.reviews (
  id              uuid primary key default gen_random_uuid(),
  employee_id     uuid not null references public.users(id) on delete cascade,
  manager_id      uuid not null references public.users(id),
  month           date not null check (extract(day from month) = 1),
  output_quality  smallint not null check (output_quality between 1 and 5),
  attendance      smallint not null check (attendance between 1 and 5),
  teamwork        smallint not null check (teamwork between 1 and 5),
  comment         text not null check (length(trim(comment)) > 0),
  ai_assisted     boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (employee_id, month)
);

create index if not exists reviews_employee_month_idx on public.reviews (employee_id, month desc);

-- Cached AI trend insights, regenerated only when a newer review exists.
create table if not exists public.insights (
  employee_id         uuid primary key references public.users(id) on delete cascade,
  based_on_review_id  uuid not null,
  based_on_updated_at timestamptz not null,
  payload             jsonb not null,
  created_at          timestamptz not null default now()
);

-- Login RPC: returns the public user row when username/password match.
create or replace function public.login(p_username text, p_password text)
returns setof public.users
language sql
security definer
set search_path = public
as $$
  select u.*
  from public.users u
  join public.credentials c on c.user_id = u.id
  where lower(u.username) = lower(trim(p_username))
    and c.password = p_password;
$$;

-- Row Level Security
alter table public.users       enable row level security;
alter table public.credentials enable row level security;
alter table public.reviews     enable row level security;
alter table public.insights    enable row level security;

-- Prototype policies: the anon key may read users and read/write reviews.
-- credentials and insights have no anon policies (only service role / definer fn).
drop policy if exists "anon read users" on public.users;
create policy "anon read users" on public.users for select to anon using (true);

drop policy if exists "anon read reviews" on public.reviews;
create policy "anon read reviews" on public.reviews for select to anon using (true);

drop policy if exists "anon insert reviews" on public.reviews;
create policy "anon insert reviews" on public.reviews for insert to anon with check (true);

drop policy if exists "anon update reviews" on public.reviews;
create policy "anon update reviews" on public.reviews for update to anon using (true) with check (true);

grant execute on function public.login(text, text) to anon;

-- Newer Supabase projects do not grant table access to API roles automatically.
-- RLS policies above still decide which rows anon can touch.
grant usage on schema public to anon, service_role;
grant select on public.users to anon;
grant select, insert, update on public.reviews to anon;
grant all on all tables in schema public to service_role;
