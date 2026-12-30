"use client";

import { useId, useState } from "react";

type Props = {
  label: string;
  name: string;
  autoComplete: "current-password" | "new-password";
  hint?: string;
};

export function PasswordField({ label, name, autoComplete, hint }: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);

  return (
    <div className="grid gap-1">
      <label htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          required
          aria-describedby={hint && `${id}-hint`}
          // Edge adds its own eye, so hide that one
          className="min-h-13 w-full rounded-lg border border-line bg-card pr-14 pl-4 [&::-ms-reveal]:hidden"
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-controls={id}
          className="absolute inset-y-0 right-0 grid w-13 cursor-pointer place-items-center rounded-lg text-muted hover:text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 fill-none stroke-current"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
            <circle cx="12" cy="12" r="3" />
            {shown && <path d="m4 4 16 16" />}
          </svg>
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}