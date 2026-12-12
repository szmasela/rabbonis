create extension if not exists btree_gist;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  display_order integer not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.room_bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete restrict,
  guest_name text not null,
  guest_email text,
  guest_phone text,
  check_in date not null,
  check_out date not null,
  status text not null default 'confirmed'
    check (status in ('reserved', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  source text not null default 'direct',
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_dates_valid check (check_out > check_in)
);

alter table public.room_bookings
  drop constraint if exists room_bookings_status_check;

alter table public.room_bookings
  add constraint room_bookings_status_check
  check (status in ('reserved', 'confirmed', 'checked_in', 'checked_out', 'cancelled'));

create or replace view public.public_room_availability
with (security_barrier = true)
as
select room_id, check_in, check_out, status
from public.room_bookings
where status in ('reserved', 'confirmed', 'checked_in');

alter table public.room_bookings
  drop constraint if exists room_bookings_no_overlap;

alter table public.room_bookings
  add constraint room_bookings_no_overlap
  exclude using gist (
    room_id with =,
    daterange(check_in, check_out, '[)') with &&
  ) where (status in ('reserved', 'confirmed', 'checked_in'));

insert into public.rooms (name, display_order)
values
  ('Room 01', 1), ('Room 02', 2), ('Room 03', 3), ('Room 04', 4),
  ('Room 05', 5), ('Room 06', 6), ('Room 07', 7), ('Room 08', 8),
  ('Room 09', 9), ('Room 10', 10)
on conflict do nothing;

alter table public.admin_users enable row level security;
alter table public.rooms enable row level security;
alter table public.room_bookings enable row level security;

drop policy if exists "admins can view their own access" on public.admin_users;
create policy "admins can view their own access"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "public can view active rooms" on public.rooms;
create policy "public can view active rooms"
  on public.rooms for select to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists "admins can manage rooms" on public.rooms;
create policy "admins can manage rooms"
  on public.rooms for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins can view bookings" on public.room_bookings;
create policy "admins can view bookings"
  on public.room_bookings for select to authenticated
  using (public.is_admin());

drop policy if exists "admins can create bookings" on public.room_bookings;
create policy "admins can create bookings"
  on public.room_bookings for insert to authenticated
  with check (public.is_admin());

drop policy if exists "admins can update bookings" on public.room_bookings;
create policy "admins can update bookings"
  on public.room_bookings for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins can delete bookings" on public.room_bookings;
create policy "admins can delete bookings"
  on public.room_bookings for delete to authenticated
  using (public.is_admin());

grant select on public.admin_users to authenticated;
grant select on public.rooms to anon, authenticated;
grant select on public.public_room_availability to anon, authenticated;
grant select, insert, update, delete on public.rooms, public.room_bookings to authenticated;
