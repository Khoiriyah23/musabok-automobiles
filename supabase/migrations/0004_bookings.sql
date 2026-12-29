-- 0004_bookings.sql
-- Rental bookings. The database refuses a booking when every one of that car is already out.
-- Bookings hold customer names and phone numbers, so visitors and editors can never read them.

---------------------------------------------------------------------------
-- Two settings the owner can change
---------------------------------------------------------------------------
alter table public.rental_settings
  add column gap_days integer not null default 1 check (gap_days between 0 and 30),
  add column hold_before_deposit boolean not null default true;

comment on column public.rental_settings.gap_days is 'Free days after a car comes back. 0 means it can go out again the same day.';
comment on column public.rental_settings.hold_before_deposit is 'Does a booking still waiting for its deposit keep the car?';

grant update (gap_days, hold_before_deposit) on public.rental_settings to authenticated;

---------------------------------------------------------------------------
-- Bookings
---------------------------------------------------------------------------
create type public.booking_status as enum ('waiting', 'confirmed', 'cancelled');

create table public.bookings (
  id              uuid primary key default gen_random_uuid(),
  reference       integer not null unique generated always as identity (start with 1001),
  car_id          uuid not null references public.rental_cars (id) on delete restrict,
  customer_name   text not null check (length(trim(customer_name)) between 1 and 120),
  customer_phone  text not null check (length(trim(customer_phone)) between 7 and 30),
  pickup          date not null check (pickup between '2020-01-01' and '2100-01-01'),
  days            integer not null check (days between 1 and 365),
  return_date     date not null generated always as (pickup + days) stored,
  with_driver     boolean not null default false,
  price           integer not null check (price >= 0),
  deposit         integer not null default 0 check (deposit >= 0),
  status          public.booking_status not null default 'waiting',
  notes           text not null default '' check (length(notes) <= 2000),
  created_by      uuid default auth.uid() references public.staff (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (deposit <= price)
);

comment on column public.bookings.status is 'waiting: no deposit yet. confirmed: the car is theirs. cancelled: the car is free again.';
comment on column public.bookings.price is 'In naira, for the whole stay, as agreed. Later price changes do not touch it.';

create index bookings_car_id_pickup_idx on public.bookings (car_id, pickup);
create index bookings_created_by_idx on public.bookings (created_by);

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

---------------------------------------------------------------------------
-- No double bookings
---------------------------------------------------------------------------
create function public.guard_booking()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  car_units integer;
  gap integer;
  hold_waiting boolean;
  full_on date;
begin
  if new.status = 'cancelled' then
    return new;
  end if;

  -- Changing only a name, phone number, price or note never needs a check
  if tg_op = 'UPDATE'
     and (new.car_id, new.pickup, new.days, new.status)
         is not distinct from (old.car_id, old.pickup, old.days, old.status) then
    return new;
  end if;

  -- Two people booking the same car at the same moment take turns here
  select units into car_units from public.rental_cars where id = new.car_id for update;
  select gap_days, hold_before_deposit into gap, hold_waiting from public.rental_settings;

  if new.status = 'waiting' and not hold_waiting then
    return new;
  end if;

  -- The busiest day is always a day when a car goes out, so only those need checking
  with others as (
    select b.pickup, b.pickup + b.days + gap as free_from
    from public.bookings b
    where b.car_id = new.car_id
      and b.id <> new.id
      and (b.status = 'confirmed' or (b.status = 'waiting' and hold_waiting))
      and b.pickup < new.pickup + new.days + gap
      and b.pickup + b.days + gap > new.pickup
  ),
  busy_days as (
    select new.pickup as day
    union
    select pickup from others where pickup > new.pickup
  )
  select min(day) into full_on
  from busy_days
  where (select count(*) from others where pickup <= day and free_from > day) >= car_units;

  if full_on is not null then
    raise exception 'Every one of this car is booked on %', full_on
      using errcode = 'CAR01', detail = full_on::text;
  end if;
  return new;
end;
$$;

revoke execute on function public.guard_booking() from public, anon, authenticated;

create trigger bookings_guard
before insert or update on public.bookings
for each row execute function public.guard_booking();

---------------------------------------------------------------------------
-- Who can do what
---------------------------------------------------------------------------
alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;

grant select, delete on public.bookings to authenticated;
grant insert (car_id, customer_name, customer_phone, pickup, days, with_driver, price, deposit, status, notes),
      update (car_id, customer_name, customer_phone, pickup, days, with_driver, price, deposit, status, notes)
  on public.bookings to authenticated;
grant select, insert, update, delete on public.bookings to service_role;

create policy "Booking staff read bookings"
on public.bookings for select to authenticated
using ((select public.has_role('owner', 'manager', 'bookings')));

create policy "Booking staff add bookings"
on public.bookings for insert to authenticated
with check ((select public.has_role('owner', 'manager', 'bookings')));

create policy "Booking staff change bookings"
on public.bookings for update to authenticated
using ((select public.has_role('owner', 'manager', 'bookings')))
with check ((select public.has_role('owner', 'manager', 'bookings')));

-- Cancelling keeps the record. Deleting is only for mistakes
create policy "Owner and manager delete bookings"
on public.bookings for delete to authenticated
using ((select public.has_role('owner', 'manager')));