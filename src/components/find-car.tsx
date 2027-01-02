"use client";

import type { FormEvent } from "react";
import { whatsapp } from "@/lib/contact";

const inputClass =
  "mt-1.5 min-h-12 w-full rounded-lg border border-line bg-card px-3.5 text-ink outline-offset-2";

// Nothing is saved here: the form writes a WhatsApp message, and the visitor sends it
export function FindCar() {
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const answer = (name: string) => String(form.get(name)).trim();
    const lines = [
      "Hello, please help me find a car.",
      `Car: ${answer("car")}`,
      answer("year") && `Year: ${answer("year")} or newer`,
      answer("budget") && `Budget: ${answer("budget")}`,
    ];
    window.open(whatsapp(lines.filter(Boolean).join("\n")), "_blank", "noopener");
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-xl bg-card p-6 text-ink sm:p-8">
      <label>
        Make and model
        <input name="car" required maxLength={80} autoComplete="off" className={inputClass} />
        <span className="mt-1 block text-muted">For example, Toyota Highlander</span>
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          Oldest year (optional)
          <input
            name="year"
            inputMode="numeric"
            pattern="[0-9]{4}"
            title="Four numbers, for example 2015"
            maxLength={4}
            autoComplete="off"
            className={inputClass}
          />
        </label>
        <label>
          Budget (optional)
          <input name="budget" maxLength={40} autoComplete="off" className={inputClass} />
        </label>
      </div>
      <button type="submit" className="min-h-13 rounded-lg bg-ink px-6 text-white">
        Send on WhatsApp
      </button>
    </form>
  );
}