import Link from "next/link";
import { getDepositPercent } from "@/lib/rentals";
import { requireStaff, staffDatabase } from "@/lib/staff";
import { saveDeposit } from "./actions";
import { Field, inputClass, Section } from "./fields";
import { SaveForm } from "./save-form";

type Car = {
  id: string;
  name: string;
  units: number;
  is_visible: boolean;
  prices: { days: number }[];
};

export default async function AdminPage() {
  const { role } = await requireStaff();
  const database = await staffDatabase();
  const [{ data: cars }, deposit] = await Promise.all([
    database
      .from("rental_cars")
      .select("id, name, units, is_visible, prices:rental_prices(days)")
      .order("position")
      .order("created_at")
      .order("days", { referencedTable: "prices" })
      .overrideTypes<Car[], { merge: false }>()
      .throwOnError(),
    getDepositPercent(),
  ]);

  const edits = role !== "bookings";
  const manages = role === "owner" || role === "manager";

  return (
    <main className="mx-auto w-full max-w-4xl px-(--gutter) pt-10 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Rental cars</h1>
        {edits && (
          <Link
            href="/admin/cars/new"
            className="inline-flex min-h-13 items-center rounded-lg bg-ink px-6 text-white"
          >
            Add a car
          </Link>
        )}
      </div>

      {cars.length === 0 ? (
        <p className="mt-6 text-xl">No rental cars yet.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {cars.map((car) => (
            <li key={car.id} className="group relative rounded-xl bg-card px-5 py-4">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl underline-offset-4 group-has-[a:hover]:underline">
                  {edits ? (
                    <Link href={`/admin/cars/${car.id}`} className="after:absolute after:inset-0">
                      {car.name}
                    </Link>
                  ) : (
                    car.name
                  )}
                </h2>
                <p className="whitespace-nowrap">{car.is_visible ? "On the website" : "Hidden"}</p>
              </div>
              <p className="text-muted">
                {car.units} in total,{" "}
                {car.prices.length === 0
                  ? "no prices yet"
                  : `prices for ${car.prices.map((price) => price.days).join(", ")} days`}
              </p>
            </li>
          ))}
        </ul>
      )}

      {manages && (
        <div className="mt-10">
          <Section title="Usual deposit">
            <SaveForm action={saveDeposit}>
              <div className="max-w-xs">
                <Field label="Deposit (%)" hint="Leave empty to show no deposit on the website">
                  <input
                    name="deposit_percent"
                    inputMode="numeric"
                    defaultValue={deposit ?? ""}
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