"use client";

import { useState } from "react";
import { whatsapp } from "@/lib/contact";
import { naira } from "@/lib/format";
import type { RentalPrice } from "@/lib/rentals";

type Props = {
  name: string;
  link: string;
  prices: RentalPrice[];
  depositPercent: number | null;
  available: boolean;
  today: string; // like 2027-01-05
};

const drives = [
  { column: "self_drive_price", label: "Self-drive" },
  { column: "with_driver_price", label: "With a driver" },
] as const;

const optionClass =
  "min-h-11 flex-1 cursor-pointer rounded-lg border border-line px-4 whitespace-nowrap aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white";

const longDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export function RentPicker({ name, link, prices, depositPercent, available, today }: Props) {
  // Only offer what has a price
  const offered = drives.filter(({ column }) => prices.some((price) => price[column] !== null));
  const [column, setColumn] = useState(offered[0]?.column);
  const [days, setDays] = useState<number>();
  const [date, setDate] = useState("");

  const drive = offered.find((option) => option.column === column);
  const stays = drive ? prices.filter((price) => price[drive.column] !== null) : [];
  const stay = stays.find((price) => price.days === days) ?? stays[0];
  const total = drive && stay ? stay[drive.column] : null;

  if (!available || !drive || total === null) {
    return (
      <>
        <p className="text-3xl">{available ? "Ask for the price" : "Not available right now"}</p>
        <a
          href={whatsapp(`Hello, I want to rent the ${name} on your website. When is it free?\n${link}`)}
          className="inline-flex min-h-13 items-center justify-center rounded-lg bg-ink px-6 text-white"
        >
          Message us on WhatsApp
        </a>
      </>
    );
  }

  const length = `${stay.days} ${stay.days === 1 ? "day" : "days"}`;
  const deposit = depositPercent ? Math.round((total * depositPercent) / 100) : null;
  const message = [
    `Hello, I want to rent the ${name} on your website.`,
    `${length}, ${drive.label.toLowerCase()}: ${naira(total)}`,
    date && `Pickup: ${longDate(date)}`,
    link,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <>
      <div aria-live="polite">
        <p className="text-3xl">{naira(total)}</p>
        <p className="text-muted">
          For {length}, {drive.label.toLowerCase()}
        </p>
        {deposit !== null && <p className="mt-1">{naira(deposit)} deposit</p>}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Driving">
        {offered.map((option) => (
          <button
            key={option.column}
            type="button"
            aria-pressed={option === drive}
            onClick={() => setColumn(option.column)}
            className={optionClass}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Length of stay">
        {stays.map((price) => (
          <button
            key={price.days}
            type="button"
            aria-pressed={price === stay}
            onClick={() => setDays(price.days)}
            className={optionClass}
          >
            {price.days} {price.days === 1 ? "day" : "days"}
          </button>
        ))}
      </div>
      <label className="grid gap-1">
        Pickup date
        <input
          type="date"
          min={today}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="min-h-13 w-full rounded-lg border border-line bg-card px-4"
        />
      </label>
      <a
        href={whatsapp(message)}
        className="inline-flex min-h-13 items-center justify-center rounded-lg bg-ink px-6 text-white"
      >
        Book on WhatsApp
      </a>
    </>
  );
}