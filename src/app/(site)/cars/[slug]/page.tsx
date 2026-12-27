import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarCard } from "@/components/car-card";
import { CarStage } from "@/components/car-stage";
import { ShareButton } from "@/components/share-button";
import { whatsapp } from "@/lib/contact";
import { priceOrAsk } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { getCar, getCarsForSale } from "@/sanity/cars";

type Props = { params: Promise<{ slug: string }> };

// Read the car on every visit, so published changes show up
export const dynamic = "force-dynamic";

// Also used for the preview when someone shares the link on WhatsApp
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await getCar((await params).slug);
  if (!car) return { title: "Car not found" };
  const title = `${car.make} ${car.model} ${car.year}`;
  const description =
    car.status === "sold"
      ? "Sold. Ask us to find one like it."
      : `${priceOrAsk(car.price)}. See it in Ibadan.`;
  const photo = car.photos[0];
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: photo && [
        { url: `${photo.url}?w=1200&h=630&fit=crop&fm=jpg&q=75`, width: 1200, height: 630 },
      ],
    },
  };
}

export default async function CarPage({ params }: Props) {
  const { slug } = await params;
  const [car, cars] = await Promise.all([getCar(slug), getCarsForSale()]);
  if (!car) notFound();

  const name = `${car.make} ${car.model}`;
  const price = priceOrAsk(car.price);
  const about = `the ${name} ${car.year}${car.price === null ? "" : ` (${price})`}`;
  const link = `${siteUrl}/cars/${slug}`; // WhatsApp turns this into a photo of the car
  const sold = car.status === "sold";
  const others = cars.filter((other) => other.slug !== slug).slice(0, 3);
  const mileage = car.mileage === null ? null : `${car.mileage.toLocaleString("en-NG")} km`;
  const power = car.power && `${car.power} hp`;
  // Leave out anything the staff did not fill in
  const filled = (rows: [string, string | number | null][]) =>
    rows.flatMap(([label, value]): [string, string][] =>
      value === null || value === "" ? [] : [[label, String(value)]],
    );

  return (
    <main data-home>
      <CarStage
        key={slug}
        name={name}
        subtitle={["Tokunbo", car.colour?.toLowerCase()].filter(Boolean).join(", ")}
        price={sold ? "Sold" : price}
        status={car.status}
        numbers={filled([
          ["Year", car.year],
          ["Mileage", mileage],
          ["Power", power],
        ])}
        photos={car.photos}
      />

      <div className="mx-auto grid max-w-[1320px] items-start gap-x-18 gap-y-12 px-(--gutter) py-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:py-18">
        <aside
          id="deal"
          aria-label="Buy this car"
          className="grid scroll-mt-24 gap-4 rounded-xl bg-card p-6 lg:sticky lg:top-24 lg:order-1"
        >
          <p className="text-3xl">{sold ? "This car is sold" : price}</p>
          {car.status === "reserved" && (
            <p>
              <strong className="font-semibold">Reserved.</strong> Another customer is buying this car.
              Message us to hear first if it becomes free.
            </p>
          )}
          <a
            href={whatsapp(
              sold
                ? `Hello, I saw ${about} on your website. It is sold. Can you find one like it for me?\n${link}`
                : `Hello, I am interested in ${about} on your website.${car.price === null ? " How much is it?" : ""}\n${link}`,
            )}
            className="inline-flex min-h-13 items-center justify-center rounded-lg bg-ink px-6 text-white"
          >
            {sold ? "Ask us to find one" : "Message us on WhatsApp"}
          </a>
          {car.status === "available" && (
            <a
              href={whatsapp(`Hello, can I pay in parts for ${about} on your website?\n${link}`)}
              className="inline-flex min-h-13 items-center justify-center rounded-lg bg-line px-6"
            >
              Ask about part payment
            </a>
          )}
          <ShareButton title={`${name} ${car.year}`} url={link} />
          <div className="grid gap-2 border-t border-line pt-4 text-muted">
            {sold ? (
              <p>We also find cars on request.</p>
            ) : (
              <>
                <p>See the car in Ibadan before you pay. You can bring your own mechanic.</p>
                <p>It comes with its customs documents.</p>
                <p>We can deliver it to you for a fee we agree with you first.</p>
              </>
            )}
          </div>
        </aside>

        <div>
          <h2 className="text-3xl sm:text-4xl">Details</h2>
          <dl className="mt-5 grid grid-cols-2 gap-x-10">
            {filled([
              ["Year", car.year],
              ["Mileage", mileage],
              ["Engine", car.engine],
              ["Fuel", car.fuel],
              ["Power", power],
              ["Gearbox", car.gearbox],
              ["Body", car.body],
              ["Colour", car.colour],
              ["Seats", car.seats],
            ]).map(([label, value]) => (
              <div key={label} className="border-t border-line py-3.5">
                <dt className="text-muted">{label}</dt>
                <dd className="text-xl">{value}</dd>
              </div>
            ))}
          </dl>
          {car.description && (
            <>
              <h2 className="mt-14 text-3xl sm:text-4xl">About this car</h2>
              <p className="mt-4 max-w-[65ch] whitespace-pre-line">{car.description}</p>
            </>
          )}
        </div>
      </div>

      {others.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-(--gutter) pt-6 pb-20">
          <h2 className="text-3xl sm:text-4xl">More cars for sale</h2>
          <ul className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <CarCard key={other.slug} car={other} heading="h3" />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}