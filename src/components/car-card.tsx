import Image from "next/image";
import Link from "next/link";
import { priceOrAsk } from "@/lib/format";
import type { CarListItem } from "@/sanity/cars";

type Props = { car: CarListItem; heading?: "h2" | "h3"; eager?: boolean };

// The whole card is clickable: the link's ::after covers it
export function CarCard({ car, heading: Heading = "h2", eager = false }: Props) {
  return (
    <li className="group relative">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-line">
        {car.photo && (
          <Image
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            fill
            loading={eager ? "eager" : "lazy"}
            src={`${car.photo}?w=1000&h=625&fit=crop&auto=format`}
            alt=""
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
        <Heading className="text-2xl underline-offset-4 group-hover:underline">
          <Link href={`/cars/${car.slug}`} className="after:absolute after:inset-0">
            {car.make} {car.model}
          </Link>
        </Heading>
        <p className="text-xl whitespace-nowrap">{priceOrAsk(car.price)}</p>
      </div>
      <p className="text-muted">{car.year}</p>
    </li>
  );
}