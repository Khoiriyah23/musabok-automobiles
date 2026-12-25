"use server";

import { redirect } from "next/navigation";
import { staffDatabase } from "@/lib/staff";

export type SignInState = { error: string; email: string };

const tryAgain = "We couldn't sign you in. Wait a minute and try again.";

export async function signIn(_: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const database = await staffDatabase();
  const { data, error } = await database.auth.signInWithPassword({ email, password });
  if (error) {
    const wrong = error.code === "invalid_credentials";
    return {
      error: wrong ? "That email and password don't match. Check them and try again." : tryAgain,
      email,
    };
  }

  const { data: staff, error: failed } = await database
    .from("staff")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!staff) {
    await database.auth.signOut({ scope: "local" });
    return {
      error: failed ? tryAgain : "This account has no staff access. Ask the owner to add you.",
      email,
    };
  }

  redirect("/admin");
}

export async function signOut() {
  const database = await staffDatabase();
  await database.auth.signOut({ scope: "local" });
  redirect("/sign-in");
}