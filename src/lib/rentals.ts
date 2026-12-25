import { cache } from "react";
import { supabase } from "./supabase";

export type RentalPrice = {
  days: number;
  self_drive_price: number | null;
  with_driver_price: number | null;
};

export type RentalCar = {
  slug: string;
  name: string;
  summary: string;
  units: number;
  seats: number | null;
  gearbox: string | null;
  fuel: string | null;
  boot: string;
  photos: string[];
  deposit_percent: number | null;
  prices: RentalPrice[];
};

const columns = `slug, name, summary, units, seats, gearbox, fuel, boot, photos, deposit_percent,
  prices:rental_prices(days, self_drive_price, with_driver_price)`;

// The database only returns cars and prices the staff have switched on
export async function getRentalCars() {
  const { data } = await supabase
    .from("rental_cars")
    .select(columns)
    .order("position")
    .order("created_at")
    .order("days", { referencedTable: "prices" })
    .overrideTypes<RentalCar[], { merge: false }>()
    .throwOnError();
  return data;
}

// cache: the page and its share preview ask for the same car, so fetch it once
export const getRentalCar = cache(async (slug: string) => {
  const { data } = await supabase
    .from("rental_cars")
    .select(columns)
    .eq("slug", slug)
    .order("days", { referencedTable: "prices" })
    .maybeSingle()
    .overrideTypes<RentalCar, { merge: false }>()
    .throwOnError();
  return data;
});

// Used when a car has no deposit of its own
export async function getDepositPercent() {
  const { data } = await supabase
    .from("rental_settings")
    .select("deposit_percent")
    .single()
    .overrideTypes<{ deposit_percent: number | null }, { merge: false }>()
    .throwOnError();
  return data.deposit_percent;
}

export const lowestPrice = (car: RentalCar) => {
  const prices = car.prices
    .flatMap((price) => [price.self_drive_price, price.with_driver_price])
    .filter((price) => price !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
};