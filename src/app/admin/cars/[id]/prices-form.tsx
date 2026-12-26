"use client";

import { useState } from "react";
import type { RentalPrice } from "@/lib/rentals";
import { savePrices } from "../../actions";
import { Field, inputClass } from "../../fields";
import { SaveForm } from "../../save-form";

type Row = { key: number; days: string; self: string; driver: string; shown: boolean };

const money = (amount: number | null) => amount?.toLocaleString("en-NG") ?? "";

// 280000 becomes 280,000, so a missing zero is easy to spot
const tidy = (event: React.FocusEvent<HTMLInputElement>) => {
  const digits = event.target.value.replaceAll(",", "").trim();
  if (/^\d+$/.test(digits)) event.target.value = money(Number(digits));
};

export function PricesForm({
  id,
  prices,
}: {
  id: string;
  prices: (RentalPrice & { is_visible: boolean })[];
}) {
  const [rows, setRows] = useState<Row[]>(() =>
    prices.map((price, key) => ({
      key,
      days: String(price.days),
      self: money(price.self_drive_price),
      driver: money(price.with_driver_price),
      shown: price.is_visible,
    })),
  );

  const add = () =>
    setRows((all) => [
      ...all,
      {
        key: Math.max(-1, ...all.map((row) => row.key)) + 1,
        days: "",
        self: "",
        driver: "",
        shown: true,
      },
    ]);

  return (
    <SaveForm action={savePrices.bind(null, id)} button="Save prices">
      <p className="mb-5 text-muted">
        Prices are in naira, for the whole stay. Leave one empty if you don&apos;t offer it.
      </p>
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li
            key={row.key}
            className="grid grid-cols-2 items-end gap-3 rounded-lg border border-line p-4 sm:grid-cols-[5rem_1fr_1fr_auto_auto]"
          >
            <div className="col-span-2 sm:col-span-1">
              <Field label="Days">
                <input
                  name="days"
                  required
                  inputMode="numeric"
                  defaultValue={row.days}
                  className={inputClass}
                />
              </Field>
            </div>
            <Field label="Self-drive">
              <input
                name="self"
                inputMode="numeric"
                defaultValue={row.self}
                onBlur={tidy}
                className={inputClass}
              />
            </Field>
            <Field label="With a driver">
              <input
                name="driver"
                inputMode="numeric"
                defaultValue={row.driver}
                onBlur={tidy}
                className={inputClass}
              />
            </Field>
            <Field label="On the website">
              <select name="shown" defaultValue={row.shown ? "yes" : "no"} className={inputClass}>
                <option value="yes">Show</option>
                <option value="no">Hide</option>
              </select>
            </Field>
            <button
              type="button"
              onClick={() => setRows((all) => all.filter((other) => other.key !== row.key))}
              className="min-h-13 cursor-pointer px-2 underline underline-offset-4"
            >
              Remove<span className="sr-only"> {row.days} days</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={add}
        className="mt-4 min-h-13 cursor-pointer rounded-lg bg-line px-6"
      >
        Add a length of stay
      </button>
    </SaveForm>
  );
}