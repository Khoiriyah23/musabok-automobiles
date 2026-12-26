"use client";

import { useState } from "react";
import { deleteCar } from "../../actions";
import { SaveForm } from "../../save-form";

export function DeleteCar({ id, name }: { id: string; name: string }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <>
        <p className="mb-5 text-muted">To take a car off the website for a while, hide it instead.</p>
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="min-h-13 cursor-pointer rounded-lg border border-red-700 px-6 text-red-700"
        >
          Delete this car
        </button>
      </>
    );
  }

  return (
    <SaveForm action={() => deleteCar(id)} button={`Delete ${name}`}>
      <p>
        Delete {name}, with its photos and prices? You can&apos;t undo this.{" "}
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