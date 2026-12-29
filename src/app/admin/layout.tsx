import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff, roles } from "@/lib/staff";
import { SignOut } from "./sign-out";
import { StaffNav } from "./staff-nav";

export const metadata: Metadata = {
  title: "Staff",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();

  return (
    <>
      <header className="border-b border-line bg-card">
        <div className="flex min-h-18 items-center gap-6 px-(--gutter)">
          <div className="mr-auto py-2">
            <Link href="/admin" className="text-xl">
              Musabok staff
            </Link>
            <p className="text-muted">
              {staff.name}, {roles[staff.role].toLowerCase()}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center whitespace-nowrap underline-offset-4 hover:underline"
          >
            View website
          </Link>
         <SignOut />
        </div>
        <StaffNav bookings={staff.role !== "editor"} />
      </header>
      {children}
    </>
  );
}