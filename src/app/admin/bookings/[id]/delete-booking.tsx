"use client";

import { useState } from "react";
import { deleteBooking } from "../../actions";
import { SaveForm } from "../../save-form";

export function DeleteBooking({ id, reference }: { id: string; reference: number }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <>
        <p className="mb-5 text-muted">
          If the customer changed their mind, set the status to Cancelled instead. That keeps the
          record.
        </p>
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="min-h-13 cursor-pointer rounded-lg border border-red-700 px-6 text-red-700"
        >
          Delete this booking
        </button>
      </>
    );
  }

  return (
    <SaveForm action={() => deleteBooking(id)} button={`Delete booking ${reference}`}>
      <p>
        Delete booking {reference}? You can&apos;t undo this.{" "}
        <button
          type="button"
          onClick={() => setAsking(false)}
          className="min-h-11 cursor-pointer underline underline-offset-4"
        >
          Keep it
        </button>
      </p>
    </SaveForm>
  );
}