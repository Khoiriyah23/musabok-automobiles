"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import type { Result } from "./actions";

type Props = {
  action: (form: FormData) => Promise<Result>;
  button?: string;
  children: React.ReactNode;
};

export const buttonClass =
  "min-h-13 cursor-pointer rounded-lg bg-ink px-6 text-white disabled:opacity-60";

export const offline = "We couldn't reach the website. Check your connection and try again.";

// Keeps what was typed if saving fails
export function SaveForm({ action, button = "Save", children }: Props) {
  const [result, setResult] = useState<Result>();
  const [pending, start] = useTransition();

  return (
    <form
      onChange={() => setResult(undefined)}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setResult(undefined);
        start(async () => {
          try {
            setResult(await action(form));
          } catch (error) {
            unstable_rethrow(error); // moving to another page is not a failure
            setResult({ error: offline });
          }
        });
      }}
    >
      {children}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button disabled={pending} className={buttonClass}>
          {pending ? "Saving…" : button}
        </button>
        <p role="status" className={result?.error ? "text-red-700" : "text-muted"}>
          {result && (result.error ?? "Saved")}
        </p>
      </div>
    </form>
  );
}