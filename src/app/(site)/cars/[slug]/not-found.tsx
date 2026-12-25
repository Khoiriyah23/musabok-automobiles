import Link from "next/link";
import { whatsapp } from "@/lib/contact";

export default function CarNotFound() {
  return (
    <main className="px-(--gutter) pt-12 pb-24">
      <h1 className="text-4xl sm:text-5xl">We can&apos;t find that car</h1>
      <p className="mt-2 text-muted">It may have been removed, or the link may be wrong.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/cars"
          className="inline-flex min-h-13 items-center rounded-lg bg-ink px-6 text-white"
        >
          See cars for sale
        </Link>
        <a
          href={whatsapp("Hello, I am looking for a car. Can you help me find one?")}
          className="inline-flex min-h-13 items-center rounded-lg bg-line px-6"
        >
          Ask us to find one
        </a>
      </div>
    </main>
  );
}