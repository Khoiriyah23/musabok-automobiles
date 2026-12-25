import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { cookieOptions, publishableKey, url } from "./supabase";

export const roles = {
  owner: "Owner",
  manager: "Manager",
  bookings: "Bookings",
  editor: "Editor",
};

export type Staff = { name: string; role: keyof typeof roles };

// Asks the database as the signed-in person, so it only allows what their role allows
export async function staffDatabase() {
  const store = await cookies();
  return createServerClient(url, publishableKey, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(all) {
        try {
          for (const { name, value, options } of all) store.set(name, value, options);
        } catch {
          // Pages can't set cookies. src/proxy.ts does it for them
        }
      },
    },
  });
}

export const getStaff = cache(async (): Promise<Staff | null> => {
  const database = await staffDatabase();
  const { data } = await database.auth.getClaims();
  if (!data) return null;
  const { data: staff } = await database
    .from("staff")
    .select("name, role")
    .eq("id", data.claims.sub)
    .maybeSingle()
    .throwOnError();
  return staff;
});

// Call this first in every staff page and action
export async function requireStaff(...allowed: Staff["role"][]) {
  const staff = await getStaff();
  if (!staff) redirect("/sign-in");
  if (allowed.length > 0 && !allowed.includes(staff.role)) redirect("/admin");
  return staff;
}