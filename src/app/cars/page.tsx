import type { Metadata } from "next";
import { CarCard } from "@/components/car-card";
import { getCarsForSale } from "@/sanity/cars";

export const metadata: Metadata = { title: "Cars for sale" };

// Read the cars on every visit, so published changes show up
export const dynamic = "force-dynamic";

export default async function CarsPage() {
  const cars = await getCarsForSale();

  return (
    <main className="px-(--gutter) pt-12 pb-24">
      <h1 className="text-4xl sm:text-5xl">Cars for sale</h1>
      <p className="mt-2 text-muted">Tokunbo cars, ready to see in Ibadan.</p>

      {cars.length === 0 ? (
        <p className="mt-10 text-xl">No cars for sale right now. Message us and we will look for one.</p>
      ) : (
        <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car, index) => (
            <CarCard key={car.slug} car={car} eager={index < 3} />
          ))}
        </ul>
      )}
    </main>
  );
}