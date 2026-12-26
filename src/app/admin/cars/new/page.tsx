import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/staff";
import { addCar } from "../../actions";
import { DetailFields, Section } from "../../fields";
import { SaveForm } from "../../save-form";

export const metadata: Metadata = { title: "Add a rental car" };

export default async function NewCarPage() {
  await requireStaff("owner", "manager", "editor");

  return (
    <main className="mx-auto w-full max-w-4xl px-(--gutter) pt-8 pb-24">
      <Link href="/admin" className="inline-flex min-h-11 items-center underline underline-offset-4">
        All rental cars
      </Link>
      <h1 className="mt-2 mb-6 text-4xl">Add a rental car</h1>
      <Section title="Details">
        <SaveForm action={addCar} button="Add car">
          <DetailFields />
        </SaveForm>
      </Section>
      <p className="mt-4 text-muted">
        The car stays hidden until someone puts it on the website. Photos and prices come next.
      </p>
    </main>
  );
}