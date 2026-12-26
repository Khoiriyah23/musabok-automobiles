-- 0003_rental_editing.sql
-- Photo storage for rental cars, and saving a car's whole price list in one go.

---------------------------------------------------------------------------
-- Photos: anyone can see them, only staff who edit cars can add or remove them
---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rental-photos', 'rental-photos', true, 4194304, array['image/jpeg']);

create policy "Car editors see rental photos"
on storage.objects for select to authenticated
using (bucket_id = 'rental-photos' and (select public.has_role('owner', 'manager', 'editor')));

create policy "Car editors add rental photos"
on storage.objects for insert to authenticated
with check (bucket_id = 'rental-photos' and (select public.has_role('owner', 'manager', 'editor')));

create policy "Car editors remove rental photos"
on storage.objects for delete to authenticated
using (bucket_id = 'rental-photos' and (select public.has_role('owner', 'manager', 'editor')));

---------------------------------------------------------------------------
-- Prices: replace the list for one car. If any row is wrong, nothing changes.
---------------------------------------------------------------------------
create function public.set_rental_prices(car uuid, price_rows jsonb)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not public.has_role('owner', 'manager') then
    raise exception 'Only the owner or a manager can do this' using errcode = '42501';
  end if;

  delete from public.rental_prices
  where car_id = car
    and days not in (select (r ->> 'days')::integer from jsonb_array_elements(price_rows) r);

  insert into public.rental_prices (car_id, days, self_drive_price, with_driver_price, is_visible)
  select car, r.days, r.self_drive_price, r.with_driver_price, r.is_visible
  from jsonb_to_recordset(price_rows)
    as r (days integer, self_drive_price integer, with_driver_price integer, is_visible boolean)
  on conflict (car_id, days) do update
  set self_drive_price = excluded.self_drive_price,
      with_driver_price = excluded.with_driver_price,
      is_visible = excluded.is_visible;
end;
$$;

revoke execute on function public.set_rental_prices(uuid, jsonb) from public, anon;
grant execute on function public.set_rental_prices(uuid, jsonb) to authenticated;