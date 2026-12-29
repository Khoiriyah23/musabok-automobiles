import type { Metadata } from "next";
import Link from "next/link";
import { getDepositPercent } from "@/lib/rentals";
import { requireStaff } from "@/lib/staff";
import { Section } from "../../fields";
import { getBookingCars } from "../booking-cars";
import { NewBooking } from "./new-booking";

export const metadata: Metadata = { title: "Add a booking" };

export default async function NewBookingPage() {
  await requireStaff("owner", "manager", "bookings");
  const [cars, usualDeposit] = await Promise.all([getBookingCars(), getDepositPercent()]);

  return (
    <main className="mx-auto w-full max-w-4xl px-(--gutter) pt-8 pb-24">
      <Link
        href="/admin/bookings"
        className="inline-flex min-h-11 items-center underline underline-offset-4"
      >
        All bookings
      </Link>
      <h1 className="mt-2 mb-6 text-4xl">Add a booking</h1>
      <Section title="Details">
        <NewBooking cars={cars} usualDeposit={usualDeposit} />
      </Section>
    </main>
  );
}