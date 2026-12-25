import Link from "next/link";
import SiteLayout from "./(site)/layout";

export default function NotFound() {
  return (
    <SiteLayout>
      <main className="px-(--gutter) pt-12 pb-24">
        <h1 className="text-4xl sm:text-5xl">We can&apos;t find that page</h1>
        <p className="mt-2 text-muted">The link may be wrong, or the page may have moved.</p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-13 items-center rounded-lg bg-ink px-6 text-white"
        >
          Go to the home page
        </Link>
      </main>
    </SiteLayout>
  );
}