"use client";

import { useState } from "react";
import { type Booking, shortDate, statuses } from "@/lib/bookings";
import { naira } from "@/lib/format";
import type { RentalPrice } from "@/lib/rentals";
import type { Result } from "../actions";
import { Field, inputClass } from "../fields";
import { SaveForm } from "../save-form";
import type { Draft } from "./draft";

export type BookingCar = {
  id: string;
  name: string;
  deposit_percent: number | null;
  prices: RentalPrice[];
};

type Props = {
  action: (form: FormData) => Promise<Result>;
  cars: BookingCar[];
  usualDeposit: number | null;
  booking?: Booking;
  draft?: Draft;
};

// 280000 becomes 280,000, so a missing zero is easy to spot
const tidy = (value: string) => {
  const digits = value.replaceAll(",", "").trim();
  return /^\d+$/.test(digits) ? Number(digits).toLocaleString("en-NG") : value;
};

export function BookingForm({ action, cars, usualDeposit, booking, draft }: Props) {
  const saved = booking
    ? {
        ...booking,
        drive: booking.with_driver ? "driver" : "self",
        days: String(booking.days),
        price: String(booking.price),
        deposit: String(booking.deposit),
      }
    : draft;
  const [carId, setCarId] = useState(
    // A car in the draft may have been deleted since
    cars.some(({ id }) => id === saved?.car_id) ? (saved?.car_id ?? "") : "",
  );
  const [drive, setDrive] = useState(saved?.drive ?? "self");
  const [pickup, setPickup] = useState(saved?.pickup ?? "");
  const [days, setDays] = useState(saved?.days ?? "");
  const [price, setPrice] = useState(tidy(saved?.price ?? ""));
  const [deposit, setDeposit] = useState(tidy(saved?.deposit ?? ""));

  const listedPrice = (id: string, driving: string, stay: string) => {
    const match = cars
      .find((car) => car.id === id)
      ?.prices.find((row) => row.days === Number(stay));
    return match?.[driving === "driver" ? "with_driver_price" : "self_drive_price"] ?? null;
  };

  // Fill in the price for a new booking. A saved booking keeps the price that was agreed
  const fill = (id: string, driving: string, stay: string) => {
    if (booking) return;
    const listed = listedPrice(id, driving, stay);
    if (listed === null) {
      // Don't leave the last stay's price behind. A price someone typed stays
      const last = listedPrice(carId, drive, days);
      if (last !== null && price === tidy(String(last))) {
        setPrice("");
        setDeposit("");
      }
      return;
    }
    const percent = cars.find((car) => car.id === id)?.deposit_percent ?? usualDeposit;
    setPrice(tidy(String(listed)));
    setDeposit(percent === null ? "" : tidy(String(Math.round((listed * percent) / 100))));
  };

  const car = cars.find(({ id }) => id === carId);
  const listed = listedPrice(carId, drive, days);
  const start = pickup ? new Date(pickup) : null;
  const stay = Number(days);
  const back =
    start && !Number.isNaN(start.getTime()) && stay >= 1 && stay <= 365
      ? new Date(start.getTime() + stay * 86_400_000).toISOString().slice(0, 10)
      : null;

  return (
    <SaveForm action={action} button={booking ? "Save" : "Add booking"}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Customer's name">
          <input
            name="customer_name"
            required
            maxLength={120}
            defaultValue={saved?.customer_name}
            className={inputClass}
          />
        </Field>
        <Field label="Phone number">
          <input
            name="customer_phone"
            type="tel"
            required
            maxLength={30}
            defaultValue={saved?.customer_phone}
            className={inputClass}
          />
        </Field>
        <Field label="Car">
          <select
            name="car_id"
            required
            value={carId}
            onChange={(event) => {
              setCarId(event.target.value);
              fill(event.target.value, drive, days);
            }}
            className={inputClass}
          >
            <option value="">Choose a car</option>
            {cars.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Driving">
          <select
            name="drive"
            value={drive}
            onChange={(event) => {
              setDrive(event.target.value);
              fill(carId, event.target.value, days);
            }}
            className={inputClass}
          >
            <option value="self">Self-drive</option>
            <option value="driver">With a driver</option>
          </select>
        </Field>
        <Field label="Pickup date">
          <input
            name="pickup"
            type="date"
            required
            value={pickup}
            onChange={(event) => setPickup(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field
          label="Days"
          hint={
            back
              ? `Back on ${shortDate(back)}`
              : car && car.prices.length > 0
                ? `Listed: ${car.prices.map((row) => row.days).join(", ")} days`
                : undefined
          }
        >
          <input
            name="days"
            required
            inputMode="numeric"
            value={days}
            onChange={(event) => {
              setDays(event.target.value);
              fill(carId, drive, event.target.value);
            }}
            className={inputClass}
          />
        </Field>
        <Field
          label="Price for the whole stay (₦)"
          hint={
            listed !== null
              ? `Listed price: ${naira(listed)}`
              : car && days
                ? "No listed price for this stay. Enter what you agreed"
                : undefined
          }
        >
          <input
            name="price"
            required
            inputMode="numeric"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            onBlur={() => setPrice(tidy(price))}
            className={inputClass}
          />
        </Field>
        <Field label="Deposit (₦)" hint="Leave empty if there is none">
          <input
            name="deposit"
            inputMode="numeric"
            value={deposit}
            onChange={(event) => setDeposit(event.target.value)}
            onBlur={() => setDeposit(tidy(deposit))}
            className={inputClass}
          />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={saved?.status ?? "waiting"} className={inputClass}>
            {Object.entries(statuses).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Notes" hint="Only staff who handle bookings can see these">
            <textarea
              name="notes"
              rows={3}
              maxLength={2000}
              defaultValue={saved?.notes}
              className={`${inputClass} py-3`}
            />
          </Field>
        </div>
      </div>
    </SaveForm>
  );
}