import Link from "next/link";

export default function RentalCarNotFound() {
  return (
    <main className="px-(--gutter) pt-12 pb-24">
      <h1 className="text-4xl sm:text-5xl">We can&apos;t find that car</h1>
      <p className="mt-2 text-muted">It may no longer be for rent, or the link may be wrong.</p>
      <Link
        href="/rent"
        className="mt-8 inline-flex min-h-13 items-center rounded-lg bg-ink px-6 text-white"
      >
        See cars to rent
      </Link>
    </main>
  );
}