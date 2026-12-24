import type { Metadata } from "next";
import Image from "next/image";
import { getCarsForSale } from "@/sanity/cars";

export const metadata: Metadata = { title: "Cars for sale" };

// Read the cars on every visit, so published changes show up
export const dynamic = "force-dynamic";

export default async function CarsPage() {
  const cars = await getCarsForSale();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Cars for sale</h1>

      {cars.length === 0 ? (
        <p className="mt-6">No cars for sale right now.</p>
      ) : (
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => (
            <li key={car.slug}>
              {car.photo && (
                <Image
                  unoptimized
                  src={`${car.photo}?w=800&h=500&fit=crop&auto=format`}
                  alt={`${car.make} ${car.model} ${car.year}`}
                  width={800}
                  height={500}
                  className="aspect-[16/10] w-full rounded-xl object-cover"
                />
              )}
              <h2 className="mt-3 text-xl">
                {car.make} {car.model}
              </h2>
              <p>{car.year}</p>
              <p>₦{car.price.toLocaleString("en-NG")}</p>
              {car.status === "reserved" && <p>Reserved</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}