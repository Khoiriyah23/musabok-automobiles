"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function StaffNav() {
  const inBookings = usePathname().startsWith("/admin/bookings");
  const linkClass =
    "inline-flex min-h-12 items-center border-b-2 border-transparent text-muted aria-[current]:border-ink aria-[current]:text-ink";

  return (
    <nav aria-label="Staff" className="flex gap-6 border-t border-line px-(--gutter)">
      <Link href="/admin" aria-current={inBookings ? undefined : "true"} className={linkClass}>
        Rental cars
      </Link>
      <Link
        href="/admin/bookings"
        aria-current={inBookings ? "true" : undefined}
        className={linkClass}
      >
        Bookings
      </Link>
    </nav>
  );
}