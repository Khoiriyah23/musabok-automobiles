import Link from "next/link";
import { CarRow } from "@/components/car-row";
import { FindYourCar, HowToBuy, Questions, RentCars } from "@/components/home-sections";
import { HomeStage } from "@/components/home-stage";
import { getRentalCars } from "@/lib/rentals";
import { getCarsForSale } from "@/sanity/cars";

// Read the cars on every visit, so published changes show up
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allCars, rentalCars] = await Promise.all([
    getCarsForSale(),
    getRentalCars().catch(() => []), // if rentals can't load, still show the rest of the page
  ]);
  const cars = allCars.slice(0, 8);

  return (
    <main>
      <HomeStage>
        <div className="px-(--gutter)">
          <h2 id="latest-title" className="text-4xl">
            Just arrived
          </h2>
          <p className="mt-1 text-muted">Tokunbo cars for sale in Ibadan.</p>
        </div>
        {cars.length > 0 ? (
          <CarRow cars={cars} />
        ) : (
          <p className="mt-10 px-(--gutter) text-xl">New cars are on the way. Please check back soon.</p>
        )}
        <Link
          href="/cars"
          className="mx-auto mt-8 inline-flex min-h-13 items-center rounded-lg bg-ink px-7 text-white"
        >
          See all cars
        </Link>
      </HomeStage>
      <HowToBuy photo={cars.at(-1)?.photo ?? null} />
      <RentCars cars={rentalCars} />
      <FindYourCar />
      <Questions />
    </main>
  );
}