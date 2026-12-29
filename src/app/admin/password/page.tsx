import type { Metadata } from "next";
import { requireStaff } from "@/lib/staff";
import { Section } from "../fields";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Change your password" };

export default async function PasswordPage() {
  await requireStaff();

  return (
    <main className="mx-auto w-full max-w-xl px-(--gutter) pt-10 pb-24">
      <h1 className="mb-6 text-4xl">Change your password</h1>
      <Section title="Password">
        <PasswordForm />
      </Section>
    </main>
  );
}