"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { priceOrAsk } from "@/lib/format";
import type { CarListItem } from "@/sanity/cars";
import styles from "./home.module.css";

const arrowClass =
  "grid size-12 place-items-center rounded-full border border-line bg-card disabled:opacity-35";

export function CarRow({ cars }: { cars: CarListItem[] }) {
  const rowRef = useRef<HTMLUListElement>(null);
  const first = Math.min(2, Math.floor((cars.length - 1) / 2));
  const [active, setActive] = useState(first);

  const centre = useCallback((index: number, behavior?: ScrollBehavior) => {
    const row = rowRef.current!;
    const car = row.children[index] as HTMLElement | undefined;
    if (!car) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({
      left: car.offsetLeft - row.offsetLeft + car.offsetWidth / 2 - row.clientWidth / 2,
      behavior: behavior ?? (calm ? "instant" : "smooth"),
    });
  }, []);

  useEffect(() => centre(first, "instant"), [centre, first]);

  // The car nearest the middle becomes the large one
  const onScroll = () => {
    const row = rowRef.current!;
    const middle = row.scrollLeft + row.clientWidth / 2;
    const gaps = [...row.children].map((child) => {
      const car = child as HTMLElement;
      return Math.abs(car.offsetLeft - row.offsetLeft + car.offsetWidth / 2 - middle);
    });
    setActive(gaps.indexOf(Math.min(...gaps)));
  };

  return (
    <>
      <ul ref={rowRef} onScroll={onScroll} className={styles.row} aria-label="Latest cars">
        {cars.map((car, index) => (
          <li key={car.slug} className={`${styles.car} relative`} data-active={index === active}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-line">
              {car.photo && (
                <Image
                  sizes="(min-width: 720px) 560px, 78vw"
                  fill
                  src={`${car.photo}?w=1120&h=700&fit=crop&auto=format`}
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
            <div className="mt-4 flex items-baseline justify-between gap-3">
              <h3 className="text-xl sm:text-2xl">
                <Link href={`/cars/${car.slug}`} className="after:absolute after:inset-0">
                  {car.make} {car.model}
                </Link>
              </h3>
              <p className="text-xl whitespace-nowrap sm:text-2xl">
                {priceOrAsk(car.price)}
              </p>
            </div>
            <p className="text-muted">
              {[car.year, car.colour?.toLowerCase(), car.gearbox?.toLowerCase()]
                .filter(Boolean)
                .join(", ")}
            </p>
          </li>
        ))}
      </ul>
      {cars.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label="Previous car"
            className={arrowClass}
            disabled={active === 0}
            onClick={() => centre(active - 1)}
          >
            <Arrow d="M15 5l-7 7 7 7" />
          </button>
          <span className="min-w-[5ch] text-center tabular-nums" aria-live="polite">
            {active + 1} of {cars.length}
          </span>
          <button
            type="button"
            aria-label="Next car"
            className={arrowClass}
            disabled={active === cars.length - 1}
            onClick={() => centre(active + 1)}
          >
            <Arrow d="M9 5l7 7-7 7" />
          </button>
        </div>
      )}
    </>
  );
}

function Arrow({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 fill-none stroke-current stroke-2" aria-hidden="true">
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}