"use client";
/* eslint-disable @next/next/no-img-element -- Sanity already resizes the photos */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Car, CarPhoto } from "@/sanity/cars";
import styles from "./car-stage.module.css";

type Props = {
  name: string;
  subtitle: string;
  price: string;
  status?: Car["status"];
  button?: string; // instead of the usual text for the status
  back?: { href: string; label: string };
  numbers: [label: string, value: string][];
  photos: CarPhoto[];
};

const buttons = {
  available: "Buy this car",
  reserved: "Ask about this car",
  sold: "Find one like it",
};

const size = (url: string, width: number) => `${url}?w=${width}&fit=max&q=80&auto=format`;

export function CarStage({
  name,
  subtitle,
  price,
  status = "available",
  button = buttons[status],
  back = { href: "/cars", label: "All cars" },
  numbers,
  photos,
}: Props) {
  const stageRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const photo = photos[current];

  // White header text while the photo is behind it, dark after
  useEffect(() => {
    const stage = stageRef.current!;
    const update = () =>
      stage.toggleAttribute("data-over-hero", stage.getBoundingClientRect().bottom > 72);
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <section ref={stageRef} className={styles.stage} data-over-hero="">
      {photo && (
        <img
          key={current} // a fresh image each time, so the old car photo never lingers
          className={styles.photo}
          src={size(photo.url, 2000)}
          srcSet={[800, 1200, 2000].map((w) => `${size(photo.url, w)} ${w}w`).join(", ")}
          sizes="100vw"
          alt={`${name}, ${photo.view.toLowerCase()}`}
          fetchPriority="high"
          style={{
            backgroundImage: photo.preview ? `url(${photo.preview})` : undefined,
            objectPosition: photo.focus
              ? `${photo.focus.x * 100}% ${photo.focus.y * 100}%`
              : undefined,
          }}
        />
      )}

      <div className={styles.title}>
        <Link
          href={back.href}
          className="inline-flex min-h-11 items-center gap-2 underline-offset-[6px] hover:underline"
        >
          <svg viewBox="0 0 24 24" className="w-5 fill-none stroke-current" aria-hidden="true">
            <path d="M20 12H4m6-6-6 6 6 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {back.label}
        </Link>
        <h1>
          {/* Break between words only, so "Mercedes-Benz" stays on one line */}
          {name.split(" ").map((word, index) => (
            <span key={index}>
              <span className="whitespace-nowrap">{word}</span>{" "}
            </span>
          ))}
        </h1>
        <p className="mt-3 flex items-center gap-3 text-xl">
          {subtitle}
          {status === "reserved" && (
            <span className="rounded-md bg-white px-3 py-1 text-base text-ink">Reserved</span>
          )}
        </p>
      </div>

      {numbers.length > 0 && (
        <dl className={styles.numbers}>
          {numbers.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className={styles.foot}>
        {photos.length > 1 && (
          <div className={styles.views} role="group" aria-label="Photos">
            {photos.map((item, index) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={index === current}
                onClick={() => setCurrent(index)}
              >
                {item.view}
                <img src={`${item.url}?w=240&h=150&fit=crop&auto=format`} alt="" />
              </button>
            ))}
          </div>
        )}
        <div className={styles.buy}>
          <p className={styles.price}>{price}</p>
          <a
            href="#deal"
            className="inline-flex min-h-13 items-center rounded-lg bg-white px-6 whitespace-nowrap text-ink"
          >
            {button}
          </a>
        </div>
      </div>
    </section>
  );
}