import { requireStaff, staffDatabase } from "@/lib/staff";

type Car = {
  id: string;
  name: string;
  units: number;
  is_visible: boolean;
  prices: { days: number }[];
};

export default async function AdminPage() {
  await requireStaff();
  const database = await staffDatabase();
  const { data: cars } = await database
    .from("rental_cars")
    .select("id, name, units, is_visible, prices:rental_prices(days)")
    .order("position")
    .order("created_at")
    .overrideTypes<Car[], { merge: false }>()
    .throwOnError();

  return (
    <main className="px-(--gutter) pt-10 pb-24">
      <h1 className="text-4xl">Rental cars</h1>
      {cars.length === 0 ? (
        <p className="mt-6 text-xl">No rental cars yet.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {cars.map((car) => (
            <li key={car.id} className="rounded-xl bg-card px-5 py-4">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl">{car.name}</h2>
                <p className="whitespace-nowrap">{car.is_visible ? "On the website" : "Hidden"}</p>
              </div>
              <p className="text-muted">
                {car.units} in total,{" "}
                {car.prices.length === 0
                  ? "no prices yet"
                  : `prices for ${car.prices
                      .map((price) => price.days)
                      .sort((a, b) => a - b)
                      .join(", ")} days`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}