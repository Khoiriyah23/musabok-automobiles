import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { RentalCar, RentalPrice } from "@/lib/rentals";
import { requireStaff, staffDatabase } from "@/lib/staff";
import { saveDetails, saveListing } from "../../actions";
import { DetailFields, Field, inputClass, Section } from "../../fields";
import { SaveForm } from "../../save-form";
import { DeleteCar } from "./delete-car";
import { Photos } from "./photos";
import { PricesForm } from "./prices-form";

export const metadata: Metadata = { title: "Edit a rental car" };

type Car = Omit<RentalCar, "prices"> & {
  id: string;
  is_visible: boolean;
  prices: (RentalPrice & { is_visible: boolean })[];
};

export default async function EditCarPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("owner", "manager", "editor");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) redirect("/admin");

  const database = await staffDatabase();
  const { data } = await database
    .from("rental_cars")
    .select("*, prices:rental_prices(days, self_drive_price, with_driver_price, is_visible)")
    .eq("id", id)
    .order("days", { referencedTable: "prices" })
    .maybeSingle()
    .throwOnError();
  if (!data) redirect("/admin");
  const car: Car = data;

  const manages = staff.role !== "editor";

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-5 px-(--gutter) pt-8 pb-24">
      <div>
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          All rental cars
        </Link>
        <h1 className="mt-2 text-4xl">{car.name}</h1>
        <p className="mt-1 text-muted">
          {car.is_visible ? (
            <Link href={`/rent/${car.slug}`} className="underline underline-offset-4">
              See it on the website
            </Link>
          ) : manages ? (
            "Hidden from the website"
          ) : (
            "Hidden from the website. The owner or a manager can show it."
          )}
        </p>
      </div>

      <Section title="Photos">
        <Photos id={id} photos={car.photos} />
      </Section>

      <Section title="Details">
        <SaveForm action={saveDetails.bind(null, id)}>
          <DetailFields car={car} />
        </SaveForm>
      </Section>

      {manages && (
        <>
          <Section title="Prices">
            <PricesForm id={id} prices={car.prices} />
          </Section>

          <Section title="Website and deposit">
            <SaveForm action={saveListing.bind(null, id)}>
              <label className="mb-5 flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="is_visible"
                  defaultChecked={car.is_visible}
                  className="size-6 accent-ink"
                />
                Show this car on the website
              </label>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="How many you have" hint="0 shows “Not available right now”">
                  <input
                    name="units"
                    required
                    inputMode="numeric"
                    defaultValue={car.units}
                    className={inputClass}
                  />
                </Field>
                <Field label="Deposit for this car (%)" hint="Leave empty to use your usual deposit">
                  <input
                    name="deposit_percent"
                    inputMode="numeric"
                    defaultValue={car.deposit_percent ?? ""}
                    className={inputClass}
                  />
                </Field>
              </div>
            </SaveForm>
          </Section>

          <Section title="Delete">
            <DeleteCar id={id} name={car.name} />
          </Section>
        </>
      )}
    </main>
  );
}