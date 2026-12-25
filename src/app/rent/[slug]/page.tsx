import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarStage } from "@/components/car-stage";
import { RentPicker } from "@/components/rent-picker";
import { ShareButton } from "@/components/share-button";
import { naira } from "@/lib/format";
import { getDepositPercent, getRentalCar, lowestPrice } from "@/lib/rentals";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Read the car on every visit, so staff changes show up
export const dynamic = "force-dynamic";

// Also used for the preview when someone shares the link on WhatsApp
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await getRentalCar((await params).slug);
  if (!car) return { title: "Car not found" };
  const title = `Rent: ${car.name}`;
  const from = lowestPrice(car);
  const description = from === null ? "Rent this car in Ibadan." : `From ${naira(from)}. Pick up in Ibadan.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: car.photos[0] && [
        { url: `${car.photos[0]}?w=1200&h=630&fit=crop&fm=jpg&q=75`, width: 1200, height: 630 },
      ],
    },
  };
}

export default async function RentalCarPage({ params }: Props) {
  const { slug } = await params;
  const [car, usualDeposit] = await Promise.all([getRentalCar(slug), getDepositPercent()]);
  if (!car) notFound();

  const link = `${siteUrl}/rent/${slug}`; // WhatsApp turns this into a photo of the car
  const from = lowestPrice(car);
  // Leave out anything the staff did not fill in
  const filled = (rows: [string, string | number | null][]) =>
    rows.flatMap(([label, value]): [string, string][] =>
      value === null || value === "" ? [] : [[label, String(value)]],
    );

  return (
    <main data-home>
      <CarStage
        key={slug}
        name={car.name}
        subtitle="For rent in Ibadan"
        price={from === null ? "Ask for the price" : `From ${naira(from)}`}
        button="Rent this car"
        back={{ href: "/rent", label: "Cars to rent" }}
        numbers={filled([
          ["Seats", car.seats],
          ["Gearbox", car.gearbox],
          ["Fuel", car.fuel],
        ])}
        photos={car.photos.map((url, index) => ({
          key: url,
          view: `Photo ${index + 1}`,
          url,
          preview: null,
          focus: null,
        }))}
      />

      <div className="mx-auto grid max-w-[1320px] items-start gap-x-18 gap-y-12 px-(--gutter) py-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:py-18">
        <aside
          id="deal"
          aria-label="Rent this car"
          className="grid scroll-mt-24 gap-4 rounded-xl bg-card p-6 lg:sticky lg:top-24 lg:order-1"
        >
          <RentPicker
            name={car.name}
            link={link}
            prices={car.prices}
            depositPercent={car.deposit_percent ?? usualDeposit}
            available={car.units > 0}
            today={new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" })}
          />
          <ShareButton title={`Rent: ${car.name}`} url={link} />
          <p className="border-t border-line pt-4 text-muted">
            We confirm the car is free for your dates before you pay.
          </p>
        </aside>

        <div>
          <h2 className="text-3xl sm:text-4xl">Details</h2>
          {car.summary && <p className="mt-4 max-w-[65ch] text-xl">{car.summary}</p>}
          <dl className="mt-5 grid grid-cols-2 gap-x-10">
            {filled([
              ["Seats", car.seats],
              ["Gearbox", car.gearbox],
              ["Fuel", car.fuel],
              ["Luggage", car.boot],
            ]).map(([label, value]) => (
              <div key={label} className="border-t border-line py-3.5">
                <dt className="text-muted">{label}</dt>
                <dd className="text-xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </main>
  );
}