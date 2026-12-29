"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function StaffNav({ bookings }: { bookings: boolean }) {
  const path = usePathname();
  const links = [
    { href: "/admin", label: "Rental cars" },
    ...(bookings ? [{ href: "/admin/bookings", label: "Bookings" }] : []),
    { href: "/admin/password", label: "Password" },
  ];
  // Every page that isn't another tab's belongs to Rental cars
  const current = links.findLast(({ href }) => path.startsWith(href))?.href;

  return (
    <nav aria-label="Staff" className="flex gap-6 border-t border-line px-(--gutter)">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === current ? "true" : undefined}
          className="inline-flex min-h-12 items-center border-b-2 border-transparent text-muted aria-[current]:border-ink aria-[current]:text-ink"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}