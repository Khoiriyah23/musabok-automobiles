import type { Metadata } from "next";
import Image from "next/image";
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
            <li key={car.slug}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-line">
                {car.photo && (
                  <Image
                    unoptimized
                    fill
                    loading={index < 3 ? "eager" : "lazy"}
                    src={`${car.photo}?w=1000&h=625&fit=crop&auto=format`}
                    alt={`${car.make} ${car.model} ${car.year}`}
                    className="object-cover"
                  />
                )}
                {car.status === "reserved" && (
                  <span className="absolute top-3 left-3 rounded-md bg-ink px-3 py-1 text-white">
                    Reserved
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h2 className="text-2xl">
                  {car.make} {car.model}
                </h2>
                <p className="text-xl whitespace-nowrap">₦{car.price.toLocaleString("en-NG")}</p>
              </div>
              <p className="text-muted">{car.year}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}