"use client";

import { signOut } from "@/app/sign-in/actions";
import { clearDraft } from "./bookings/draft";

export function SignOut() {
  return (
    // Someone else may use this device next, so don't leave a customer's details on it
    <form action={signOut} onSubmit={clearDraft}>
      <button className="min-h-11 cursor-pointer whitespace-nowrap underline-offset-4 hover:underline">
        Sign out
      </button>
    </form>
  );
}