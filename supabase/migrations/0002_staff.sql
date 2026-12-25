-- 0002_staff.sql
-- Staff accounts and what each role may do.
--   owner     everything, and the only one who manages staff
--   manager   rental cars, prices, deposit and bookings
--   bookings  bookings only; sees cars and prices but cannot change them
--   editor    car details and photos; cannot change prices, numbers, deposits, or put a car on the website

create type public.staff_role as enum ('owner', 'manager', 'bookings', 'editor');

create table public.staff (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  email       text not null unique,
  role        public.staff_role not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger staff_set_updated_at
before update on public.staff
for each row execute function public.set_updated_at();

-- Is the signed-in person staff with one of these roles? Used by every rule below.
create function public.has_role(variadic allowed public.staff_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff
    where id = (select auth.uid()) and role = any (allowed)
  );
$$;

revoke execute on function public.has_role(public.staff_role[]) from public, anon;
grant execute on function public.has_role(public.staff_role[]) to authenticated, service_role;

---------------------------------------------------------------------------
-- Staff list: read only here. Adding and changing staff comes with the Staff page.
---------------------------------------------------------------------------
alter table public.staff enable row level security;
revoke all on public.staff from anon, authenticated;
grant select on public.staff to authenticated;
grant select, insert, update, delete on public.staff to service_role;

create policy "Staff read their own row, the owner reads all"
on public.staff for select to authenticated
using (id = (select auth.uid()) or (select public.has_role('owner')));

---------------------------------------------------------------------------
-- Rental cars
---------------------------------------------------------------------------
grant insert, update, delete on public.rental_cars, public.rental_prices to authenticated;
grant update (deposit_percent) on public.rental_settings to authenticated;

create policy "Staff read all cars"
on public.rental_cars for select to authenticated
using ((select public.has_role('owner', 'manager', 'bookings', 'editor')));

create policy "Owner, manager and editor add cars"
on public.rental_cars for insert to authenticated
with check ((select public.has_role('owner', 'manager', 'editor')));

create policy "Owner, manager and editor change cars"
on public.rental_cars for update to authenticated
using ((select public.has_role('owner', 'manager', 'editor')))
with check ((select public.has_role('owner', 'manager', 'editor')));

create policy "Owner and manager delete cars"
on public.rental_cars for delete to authenticated
using ((select public.has_role('owner', 'manager')));

-- Editors work on details and photos. A manager sets the rest and puts the car on the website.
create function public.guard_rental_car()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user <> 'authenticated' or public.has_role('owner', 'manager') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.is_visible or new.units <> 1 or new.deposit_percent is not null then
      raise exception 'Only the owner or a manager can do this' using errcode = '42501';
    end if;
  elsif (new.is_visible, new.units, new.deposit_percent)
     is distinct from (old.is_visible, old.units, old.deposit_percent) then
    raise exception 'Only the owner or a manager can do this' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger rental_cars_guard
before insert or update on public.rental_cars
for each row execute function public.guard_rental_car();

---------------------------------------------------------------------------
-- Prices and deposit
---------------------------------------------------------------------------
create policy "Staff read all prices"
on public.rental_prices for select to authenticated
using ((select public.has_role('owner', 'manager', 'bookings', 'editor')));

create policy "Owner and manager add prices"
on public.rental_prices for insert to authenticated
with check ((select public.has_role('owner', 'manager')));

create policy "Owner and manager change prices"
on public.rental_prices for update to authenticated
using ((select public.has_role('owner', 'manager')))
with check ((select public.has_role('owner', 'manager')));

create policy "Owner and manager delete prices"
on public.rental_prices for delete to authenticated
using ((select public.has_role('owner', 'manager')));

create policy "Owner and manager change the deposit"
on public.rental_settings for update to authenticated
using ((select public.has_role('owner', 'manager')))
with check ((select public.has_role('owner', 'manager')));