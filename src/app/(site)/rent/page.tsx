import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { naira } from "@/lib/format";
import { getRentalCars, lowestPrice } from "@/lib/rentals";

export const metadata: Metadata = {
  title: "Cars to rent",
  description: "Rent a car for your stay in Ibadan, self-drive or with a driver.",
};

// Read the cars on every visit, so staff changes show up
export const dynamic = "force-dynamic";

export default async function RentPage() {
  const cars = await getRentalCars();

  return (
    <main className="px-(--gutter) pt-12 pb-24">
      <h1 className="text-4xl sm:text-5xl">Cars to rent</h1>
      <p className="mt-2 text-muted">One price for your whole stay in Ibadan.</p>

      {cars.length === 0 ? (
        <p className="mt-10 text-xl">No cars to rent right now. Message us and we will help.</p>
      ) : (
        <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2">
          {cars.map((car, index) => {
            const from = lowestPrice(car);
            return (
              <li key={car.slug} className="group relative">
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-line">
                  {car.photos[0] && (
                    <Image
                                sizes="(min-width: 640px) 50vw, 100vw"
                      fill
                      loading={index < 2 ? "eager" : "lazy"}
                      src={`${car.photos[0]}?w=1400&h=875&fit=crop&auto=format`}
                      alt=""
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
                  <h2 className="text-2xl underline-offset-4 group-hover:underline">
                    <Link href={`/rent/${car.slug}`} className="after:absolute after:inset-0">
                      {car.name}
                    </Link>
                  </h2>
                  {from !== null && <p className="text-xl">From {naira(from)}</p>}
                </div>
                <p className="text-muted">{car.summary}</p>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}