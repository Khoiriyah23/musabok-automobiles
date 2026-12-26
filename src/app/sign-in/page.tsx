import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Staff sign in",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <main className="mx-auto w-full max-w-md px-(--gutter) py-20">
      <h1 className="text-4xl">Staff sign in</h1>
      <p className="mt-2 text-muted">For Musabok Automobiles staff only.</p>
      <SignInForm />
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4">
        Back to the website
      </Link>
    </main>
  );
}