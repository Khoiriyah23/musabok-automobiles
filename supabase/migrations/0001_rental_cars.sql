-- 0001_rental_cars.sql
-- Rental cars, their prices, and the renting settings.
-- Staff change all of this in the admin panel. The public can only read what is switched on.

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

---------------------------------------------------------------------------
-- Cars
---------------------------------------------------------------------------
create table public.rental_cars (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name             text not null check (length(trim(name)) > 0),
  summary          text not null default '',
  units            integer not null default 1 check (units >= 0),
  seats            integer check (seats between 2 and 18),
  gearbox          text check (gearbox in ('Automatic', 'Manual')),
  fuel             text check (fuel in ('Petrol', 'Diesel', 'Hybrid', 'Electric')),
  boot             text not null default '',
  photos           text[] not null default '{}',
  deposit_percent  integer check (deposit_percent between 0 and 100),
  is_visible       boolean not null default false,
  position         integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

comment on column public.rental_cars.units is 'How many of this car we have. 0 means none right now.';
comment on column public.rental_cars.deposit_percent is 'Leave empty to use the deposit in rental_settings.';

create trigger rental_cars_set_updated_at
before update on public.rental_cars
for each row execute function public.set_updated_at();

---------------------------------------------------------------------------
-- Prices: one row per length of stay, in naira, for the whole stay
---------------------------------------------------------------------------
create table public.rental_prices (
  id                 uuid primary key default gen_random_uuid(),
  car_id             uuid not null references public.rental_cars (id) on delete cascade,
  days               integer not null check (days between 1 and 365),
  self_drive_price   integer check (self_drive_price > 0),
  with_driver_price  integer check (with_driver_price > 0),
  is_visible         boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (car_id, days),
  check (self_drive_price is not null or with_driver_price is not null)
);

create trigger rental_prices_set_updated_at
before update on public.rental_prices
for each row execute function public.set_updated_at();

---------------------------------------------------------------------------
-- Settings: always exactly one row
---------------------------------------------------------------------------
create table public.rental_settings (
  id               boolean primary key default true check (id),
  deposit_percent  integer check (deposit_percent between 0 and 100),
  updated_at       timestamptz not null default now()
);

comment on column public.rental_settings.deposit_percent is 'Empty until the client decides.';

create trigger rental_settings_set_updated_at
before update on public.rental_settings
for each row execute function public.set_updated_at();

insert into public.rental_settings default values;

---------------------------------------------------------------------------
-- Security: everything is locked, then we open only what the public may read
---------------------------------------------------------------------------
alter table public.rental_cars enable row level security;
alter table public.rental_prices enable row level security;
alter table public.rental_settings enable row level security;

revoke all on public.rental_cars, public.rental_prices, public.rental_settings from anon, authenticated;
grant select on public.rental_cars, public.rental_prices, public.rental_settings to anon, authenticated;
grant select, insert, update, delete
  on public.rental_cars, public.rental_prices, public.rental_settings to service_role;

create policy "Public reads visible cars"
on public.rental_cars for select to anon, authenticated
using (is_visible);

create policy "Public reads visible prices of visible cars"
on public.rental_prices for select to anon, authenticated
using (
  is_visible
  and exists (select 1 from public.rental_cars c where c.id = car_id and c.is_visible)
);

create policy "Public reads settings"
on public.rental_settings for select to anon, authenticated
using (true);