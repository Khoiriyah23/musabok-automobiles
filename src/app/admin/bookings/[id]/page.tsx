import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type Booking, shortDate } from "@/lib/bookings";
import { getDepositPercent } from "@/lib/rentals";
import { requireStaff, staffDatabase } from "@/lib/staff";
import { saveBooking } from "../../actions";
import { Section } from "../../fields";
import { getBookingCars } from "../booking-cars";
import { BookingForm } from "../booking-form";
import { DeleteBooking } from "./delete-booking";

export const metadata: Metadata = { title: "Edit a booking" };

export default async function EditBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("owner", "manager", "bookings");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) redirect("/admin/bookings");

  const database = await staffDatabase();
  const [{ data }, cars, usualDeposit] = await Promise.all([
    database.from("bookings").select("*").eq("id", id).maybeSingle().throwOnError(),
    getBookingCars(),
    getDepositPercent(),
  ]);
  if (!data) redirect("/admin/bookings");
  const booking: Booking = data;

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-5 px-(--gutter) pt-8 pb-24">
      <div>
        <Link
          href="/admin/bookings"
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          All bookings
        </Link>
        <h1 className="mt-2 text-4xl">{booking.customer_name}</h1>
        <p className="mt-1 text-muted">
          Booking {booking.reference}, added {shortDate(booking.created_at)}
        </p>
        <a
          href={`tel:${booking.customer_phone.replace(/[^\d+]/g, "")}`}
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          Call {booking.customer_phone}
        </a>
      </div>

      <Section title="Details">
        <BookingForm
          action={saveBooking.bind(null, id)}
          cars={cars}
          usualDeposit={usualDeposit}
          booking={booking}
        />
      </Section>

      {staff.role !== "bookings" && (
        <Section title="Delete">
          <DeleteBooking id={id} reference={booking.reference} />
        </Section>
      )}
    </main>
  );
}