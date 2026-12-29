"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { addBooking } from "../../actions";
import { type BookingCar, BookingForm } from "../booking-form";
import { clearDraft, keepDraft, readDraft } from "../draft";

type Props = { cars: BookingCar[]; usualDeposit: number | null };

const never = () => () => {};

export function NewBooking(props: Props) {
  const [round, setRound] = useState(0);
  // The server can't see the draft, so it's read once the page is in the browser
  const inBrowser = useSyncExternalStore(never, () => true, () => false);

  return (
    <DraftForm
      key={`${inBrowser}-${round}`}
      {...props}
      inBrowser={inBrowser}
      startAgain={() => {
        clearDraft();
        setRound(round + 1);
      }}
    />
  );
}

function DraftForm({
  cars,
  usualDeposit,
  inBrowser,
  startAgain,
}: Props & { inBrowser: boolean; startAgain: () => void }) {
  const router = useRouter();
  const [draft] = useState(() => (inBrowser ? readDraft() : undefined));

  return (
    <div
      onChange={(event) => {
        const form = event.currentTarget.querySelector("form");
        // Wait a moment, so a price that fills in by itself is kept too
        if (form) setTimeout(() => keepDraft(form));
      }}
    >
      {draft && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-panel p-4 pl-5">
          <p>We kept your unfinished booking.</p>
          <button
            type="button"
            onClick={startAgain}
            className="min-h-11 cursor-pointer rounded-lg border border-ink bg-card px-5 whitespace-nowrap transition-colors hover:bg-ink hover:text-white"
          >
            Start again
          </button>
        </div>
      )}
      <BookingForm
        action={async (form) => {
          const result = await addBooking(form);
          if (!result.error) {
            clearDraft();
            router.push("/admin/bookings");
          }
          return result;
        }}
        cars={cars}
        usualDeposit={usualDeposit}
        draft={draft}
      />
    </div>
  );
}