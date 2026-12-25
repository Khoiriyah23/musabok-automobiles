"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

const inputClass = "min-h-13 w-full rounded-lg border border-line bg-card px-4";

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, { error: "", email: "" });

  return (
    <form action={action} className="mt-8 grid gap-5">
      <label className="grid gap-1">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </label>
      <p role="alert" className="text-red-700 empty:hidden">
        {state.error}
      </p>
      <button
        disabled={pending}
        className="min-h-13 cursor-pointer rounded-lg bg-ink px-6 text-white disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}