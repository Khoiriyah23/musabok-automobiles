"use client";

import { whatsapp } from "@/lib/contact";

// Shown if the cars can't load, for example when the connection drops
export default function SiteError({ retry }: { retry: () => void }) {
  return (
    <main className="px-(--gutter) pt-12 pb-24">
      <h1 className="text-4xl sm:text-5xl">This page didn&apos;t load</h1>
      <p className="mt-2 text-muted">Check your internet and try again, or send us a message.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="min-h-13 rounded-lg bg-ink px-6 text-white"
        >
          Try again
        </button>
        <a
          href={whatsapp("Hello, I am on your website and I have a question about your cars.")}
          className="inline-flex min-h-13 items-center rounded-lg border border-ink px-6"
        >
          WhatsApp us
        </a>
      </div>
    </main>
  );
}