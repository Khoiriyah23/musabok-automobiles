import type { Metadata } from "next";
import Link from "next/link";
import { type Booking, shortDate, statuses, today } from "@/lib/bookings";
import { requireStaff, staffDatabase } from "@/lib/staff";
import { saveBookingRules } from "../actions";
import { Field, inputClass, Section } from "../fields";
import { SaveForm } from "../save-form";

export const metadata: Metadata = { title: "Bookings" };

type Row = Booking & { car: { name: string } };
type Props = { searchParams: Promise<{ show?: string }> };

export default async function BookingsPage({ searchParams }: Props) {
  const { role } = await requireStaff("owner", "manager", "bookings");
  const past = (await searchParams).show === "past";
  const now = today();
  const database = await staffDatabase();

  const all = database.from("bookings").select("*, car:rental_cars(name)");
  const [{ data: bookings }, { data: rules }] = await Promise.all([
    (past
      ? all
          .or(`status.eq.cancelled,return_date.lt.${now}`)
          .order("pickup", { ascending: false })
          .limit(100)
      : all.neq("status", "cancelled").gte("return_date", now).order("pickup")
    )
      .overrideTypes<Row[], { merge: false }>()
      .throwOnError(),
    database
      .from("rental_settings")
      .select("gap_days, hold_before_deposit")
      .single()
      .overrideTypes<{ gap_days: number; hold_before_deposit: boolean }, { merge: false }>()
      .throwOnError(),
  ]);

  const isOut = (booking: Row) => booking.status === "confirmed" && booking.pickup <= now;
  const groups = past
    ? [{ title: "Past and cancelled", list: bookings }]
    : [
        { title: "Out now", list: bookings.filter(isOut) },
        { title: "Coming up", list: bookings.filter((booking) => !isOut(booking)) },
      ];

  return (
    <main className="mx-auto w-full max-w-4xl px-(--gutter) pt-10 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Bookings</h1>
        <Link
          href="/admin/bookings/new"
          className="inline-flex min-h-13 items-center rounded-lg bg-ink px-6 text-white"
        >
          Add a booking
        </Link>
      </div>

      {groups
        .filter(({ list }) => list.length > 0)
        .map(({ title, list }) => (
          <section key={title} className="mt-8">
            <h2 className="text-2xl">{title}</h2>
            <ul className="mt-4 grid gap-3">
              {list.map((booking) => (
                <li key={booking.id} className="group relative rounded-xl bg-card px-5 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="text-xl underline-offset-4 group-has-[a:hover]:underline">
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="after:absolute after:inset-0"
                      >
                        {booking.customer_name}
                      </Link>
                    </h3>
                    <p>
                      {isOut(booking) && booking.return_date === now
                        ? "Back today"
                        : statuses[booking.status]}
                    </p>
                  </div>
                  <p>
                    {shortDate(booking.pickup)} to {shortDate(booking.return_date)}
                  </p>
                  <p className="text-muted">
                    {booking.car.name}, {booking.with_driver ? "with a driver" : "self-drive"}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      {bookings.length === 0 && (
        <p className="mt-6 text-xl">
          {past ? "No past or cancelled bookings yet." : "No bookings coming up."}
        </p>
      )}

      <Link
        href={past ? "/admin/bookings" : "/admin/bookings?show=past"}
        className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        {past ? "Current bookings" : "Past and cancelled bookings"}
      </Link>

      {!past && role !== "bookings" && (
        <div className="mt-10">
          <Section title="Booking rules">
            <SaveForm action={saveBookingRules}>
              <label className="mb-5 flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="hold_before_deposit"
                  defaultChecked={rules.hold_before_deposit}
                  className="size-6 shrink-0 accent-ink"
                />
                Hold the car while waiting for the deposit
              </label>
              <div className="max-w-xs">
                <Field
                  label="Free days after a car comes back"
                  hint="0 lets it go out again the same day"
                >
                  <input
                    name="gap_days"
                    required
                    inputMode="numeric"
                    defaultValue={rules.gap_days}
                    className={inputClass}
                  />
                </Field>
              </div>
            </SaveForm>
          </Section>
        </div>
      )}
    </main>
  );
}