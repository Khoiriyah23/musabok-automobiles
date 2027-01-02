import Image from "next/image";
import Link from "next/link";
import { FindCar } from "@/components/find-car";
import { whatsapp } from "@/lib/contact";
import { naira } from "@/lib/format";
import { lowestPrice, type RentalCar } from "@/lib/rentals";

const headingClass = "text-4xl sm:text-5xl";
const map = "https://www.google.com/maps/search/?api=1&query=KM+8+New+Ife+Road+Ibadan";

const steps = [
  ["Come and see it", "Inspect the car at our place. You can bring your own mechanic."],
  ["Talk about the price", "Our prices are open to discussion."],
  ["Agree and pay", "Each car comes with its customs documents."],
  ["Take it home", "Drive it away, or ask us to deliver it. You pay for delivery."],
];

export function HowToBuy({ photo }: { photo: string | null }) {
  return (
    <section className="grid items-center gap-x-16 gap-y-10 bg-card px-(--gutter) py-20 lg:grid-cols-2 lg:py-28">
      {photo && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
          <Image
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            src={`${photo}?w=1200&h=900&fit=crop&auto=format`}
            alt=""
            className="object-cover"
          />
        </div>
      )}
      <div className={photo ? "" : "lg:col-span-2"}>
        <h2 className={headingClass}>How to buy a car</h2>
        <ol className="mt-8">
          {steps.map(([title, text], index) => (
            <li key={title} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-5">
              <span className="text-2xl text-muted tabular-nums" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3 className="text-2xl">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <a
          href={map}
          target="_blank"
          rel="noopener"
          className="mt-4 inline-flex min-h-13 items-center rounded-lg bg-ink px-7 text-white"
        >
          Get directions
        </a>
        <p className="mt-3 text-muted">KM 8 New Ife Road, Ibadan, Oyo State</p>
      </div>
    </section>
  );
}

export function RentCars({ cars }: { cars: RentalCar[] }) {
  if (cars.length === 0) return null;
  return (
    <section className="px-(--gutter) py-20 lg:py-28">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h2 className={headingClass}>Rent a car for your stay</h2>
          <p className="mt-2 text-muted">Drive it yourself, or have a driver.</p>
        </div>
        <Link
          href="/rent"
          className="inline-flex min-h-13 items-center rounded-lg border border-ink px-7"
        >
          See all cars to rent
        </Link>
      </div>
      <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2">
        {cars.slice(0, 2).map((car) => {
          const from = lowestPrice(car);
          return (
            <li key={car.slug} className="group relative">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-line">
                {car.photos[0] && (
                  <Image
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    src={`${car.photos[0]}?w=1400&h=875&fit=crop&auto=format`}
                    alt=""
                    className="object-cover"
                  />
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-2xl underline-offset-4 group-hover:underline">
                  <Link href={`/rent/${car.slug}`} className="after:absolute after:inset-0">
                    {car.name}
                  </Link>
                </h3>
                {from !== null && <p className="text-xl">From {naira(from)}</p>}
              </div>
              <p className="text-muted">{car.summary}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function FindYourCar() {
  return (
    <section
      id="find"
      className="grid scroll-mt-18 items-center gap-x-16 gap-y-10 bg-night px-(--gutter) py-20 text-white lg:grid-cols-2 lg:py-28"
    >
      <div>
        <h2 className={headingClass}>We can find the car you want</h2>
        <p className="mt-4 max-w-[45ch] text-xl text-white/75">
          Not on our list? Tell us what you are looking for. We will reply on WhatsApp with what we
          can get and the price.
        </p>
      </div>
      <FindCar />
    </section>
  );
}

const questions = [
  [
    "Can I reserve a car?",
    "Yes. Pay part of the price and we keep the car for up to 4 weeks. Message us to agree on the amount.",
  ],
  ["Can I pay in instalments?", "No. You can reserve a car with a part payment, then pay the rest."],
  ["Can my mechanic check the car?", "Yes. Bring your mechanic when you come to see the car."],
  ["Do the cars have customs documents?", "Yes. Each car comes with its customs documents."],
  ["Do you deliver?", "Yes, we can agree on delivery with you. You pay the delivery cost."],
  ["Can you sell my car for me?", "Yes, we also sell cars for other people. Send us a message."],
];

export function Questions() {
  return (
    <section className="grid gap-x-16 gap-y-10 px-(--gutter) py-20 lg:grid-cols-[1fr_1.4fr] lg:py-28">
      <div>
        <h2 className={headingClass}>Good to know</h2>
        <p className="mt-2 text-muted">Have another question? Send us a message.</p>
        <a
          href={whatsapp("Hello, I am on your website and I have a question about your cars.")}
          className="mt-6 inline-flex min-h-13 items-center rounded-lg border border-ink px-7"
        >
          Ask on WhatsApp
        </a>
      </div>
      <div className="border-b border-line">
        {questions.map(([question, answer]) => (
          <details key={question} name="questions" className="group border-t border-line">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-3 text-xl sm:text-2xl [&::-webkit-details-marker]:hidden">
              {question}
              <svg
                viewBox="0 0 24 24"
                className="w-6 shrink-0 fill-none stroke-current stroke-2 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </summary>
            <p className="max-w-[60ch] pb-6 text-muted">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}