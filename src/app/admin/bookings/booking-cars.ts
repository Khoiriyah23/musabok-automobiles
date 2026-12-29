import "server-only";
import { staffDatabase } from "@/lib/staff";
import type { BookingCar } from "./booking-form";

// Every rental car with its listed prices, hidden ones included
export async function getBookingCars() {
  const database = await staffDatabase();
  const { data } = await database
    .from("rental_cars")
    .select(
      "id, name, deposit_percent, prices:rental_prices(days, self_drive_price, with_driver_price)",
    )
    .order("position")
    .order("created_at")
    .order("days", { referencedTable: "prices" })
    .overrideTypes<BookingCar[], { merge: false }>()
    .throwOnError();
  return data;
}