"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { shortDate, statuses } from "@/lib/bookings";
import { requireStaff, staffDatabase } from "@/lib/staff";

export type Result = { error?: string };

const bucket = "rental-photos";

// A mistake the staff member can fix. Its message is shown on the form
class Mistake extends Error {}

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

// Accepts 280000 and 280,000. Empty means "not set"
function whole(value: string, label: string, min: number, max: number) {
  if (value === "") return null;
  const number = /^\d[\d,]*$/.test(value) ? Number(value.replaceAll(",", "")) : NaN;
  if (!(number >= min && number <= max)) {
    throw new Mistake(
      `${label} must be a whole number from ${min.toLocaleString("en-NG")} to ${max.toLocaleString("en-NG")}.`,
    );
  }
  return number;
}

function carDetails(form: FormData) {
  const name = text(form, "name");
  if (!name) throw new Mistake("Enter the car's name.");
  return {
    name,
    summary: text(form, "summary"),
    seats: whole(text(form, "seats"), "Seats", 2, 18),
    gearbox: text(form, "gearbox") || null,
    fuel: text(form, "fuel") || null,
    boot: text(form, "boot"),
  };
}

// Runs one change, then shows the new values. The database checks the person's role again
async function save(change: () => Promise<void>): Promise<Result> {
  try {
    await change();
  } catch (error) {
    if (error instanceof Mistake) return { error: error.message };
    const { code, details } = error as { code?: string; details?: string };
    if (code === "42501") return { error: "Your role can't make this change. Ask the owner." };
    if (code === "CAR01" && details) {
      return { error: `No car like this is free on ${shortDate(details)}. Choose another date or car.` };
    }
    if (code === "23001" || (code === "23503" && details?.includes("still referenced"))) {
      return { error: "This car has bookings, so it can't be deleted. Hide it instead." };
    }
    console.error(error);
    return { error: "We couldn't save that. Try again." };
  }
  refresh();
  return {};
}

async function updateCar(id: string, values: Record<string, unknown>) {
  const database = await staffDatabase();
  const { data } = await database
    .from("rental_cars")
    .update(values)
    .eq("id", id)
    .select("id")
    .throwOnError();
  if (data.length === 0) throw new Mistake("This car no longer exists. Go back to the list.");
}

async function readPhotos(id: string) {
  const database = await staffDatabase();
  const { data } = await database
    .from("rental_cars")
    .select("photos")
    .eq("id", id)
    .maybeSingle()
    .throwOnError();
  if (!data) throw new Mistake("This car no longer exists. Go back to the list.");
  return data.photos as string[];
}

export async function addCar(form: FormData): Promise<Result> {
  await requireStaff("owner", "manager", "editor");
  let id = "";
  const result = await save(async () => {
    const details = carDetails(form);
    const database = await staffDatabase();
    // The web address comes from the name, and never changes after this, so shared links keep working
    const slug =
      details.name
        .normalize("NFKD")
        .toLowerCase()
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "car";
    for (let copy = 1; copy <= 20; copy++) {
      const { data, error } = await database
        .from("rental_cars")
        .insert({ ...details, slug: copy === 1 ? slug : `${slug}-${copy}` })
        .select("id")
        .single();
      if (data) {
        id = data.id;
        return;
      }
      if (error.code !== "23505") throw error; // 23505: that address is taken, so try the next
    }
    throw new Mistake("Too many cars have this name. Choose another one.");
  });
  if (result.error) return result;
  redirect(`/admin/cars/${id}`);
}

export async function saveDetails(id: string, form: FormData) {
  await requireStaff("owner", "manager", "editor");
  return save(() => updateCar(id, carDetails(form)));
}

export async function saveListing(id: string, form: FormData) {
  await requireStaff("owner", "manager");
  return save(async () => {
    const units = whole(text(form, "units"), "Number of cars", 0, 1000);
    if (units === null) throw new Mistake("Enter how many of this car you have.");
    await updateCar(id, {
      units,
      is_visible: form.has("is_visible"),
      deposit_percent: whole(text(form, "deposit_percent"), "Deposit", 0, 100),
    });
  });
}

export async function savePrices(id: string, form: FormData) {
  await requireStaff("owner", "manager");
  return save(async () => {
    const columns = ["days", "self", "driver", "shown"].map((name) => form.getAll(name).map(String));
    const [days, self, driver, shown] = columns;
    if (days.length > 30 || columns.some((column) => column.length !== days.length)) {
      throw new Mistake("Something is wrong with the price list. Reload the page and try again.");
    }
    const rows = days.map((value, index) => {
      const length = whole(value.trim(), "Days", 1, 365);
      if (length === null) throw new Mistake("Enter the number of days for every price.");
      const row = {
        days: length,
        self_drive_price: whole(self[index].trim(), "A price", 1, 2_000_000_000),
        with_driver_price: whole(driver[index].trim(), "A price", 1, 2_000_000_000),
        is_visible: shown[index] === "yes",
      };
      if (row.self_drive_price === null && row.with_driver_price === null) {
        throw new Mistake(`Enter at least one price for ${length} days.`);
      }
      return row;
    });
    const twice = rows.find((row, index) => rows.findIndex((r) => r.days === row.days) !== index);
    if (twice) throw new Mistake(`${twice.days} days is in the list twice.`);

    const database = await staffDatabase();
    await database.rpc("set_rental_prices", { car: id, price_rows: rows }).throwOnError();
  });
}

export async function addPhoto(id: string, form: FormData) {
  await requireStaff("owner", "manager", "editor");
  return save(async () => {
    const file = form.get("photo");
    if (!(file instanceof File) || file.type !== "image/jpeg") {
      throw new Mistake("That file isn't a photo we can use. Try a JPG or PNG.");
    }
    const photos = await readPhotos(id);
    if (photos.length >= 12) throw new Mistake("A car can have up to 12 photos. Remove one first.");

    const { storage } = await staffDatabase();
    const path = `${id}/${crypto.randomUUID()}.jpg`;
    const { error } = await storage
      .from(bucket)
      .upload(path, file, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) throw error;
    const url = storage.from(bucket).getPublicUrl(path).data.publicUrl;
    await updateCar(id, { photos: [...photos, url] });
  });
}

export async function removePhoto(id: string, url: string) {
  await requireStaff("owner", "manager", "editor");
  return save(async () => {
    const photos = await readPhotos(id);
    await updateCar(id, { photos: photos.filter((photo) => photo !== url) });
    const path = url.split(`/${bucket}/`)[1];
    if (photos.includes(url) && path?.startsWith(`${id}/`)) {
      const { storage } = await staffDatabase();
      await storage.from(bucket).remove([path]);
    }
  });
}

export async function makeMainPhoto(id: string, url: string) {
  await requireStaff("owner", "manager", "editor");
  return save(async () => {
    const photos = await readPhotos(id);
    if (!photos.includes(url)) throw new Mistake("That photo was removed.");
    await updateCar(id, { photos: [url, ...photos.filter((photo) => photo !== url)] });
  });
}

export async function deleteCar(id: string): Promise<Result> {
  await requireStaff("owner", "manager");
  const result = await save(async () => {
    const photos = await readPhotos(id);
    const database = await staffDatabase();
    const { data } = await database
      .from("rental_cars")
      .delete()
      .eq("id", id)
      .select("id")
      .throwOnError();
    if (data.length === 0) throw new Mistake("This car no longer exists. Go back to the list.");
    const paths = photos
      .map((url) => url.split(`/${bucket}/`)[1])
      .filter((path) => path?.startsWith(`${id}/`));
    if (paths.length > 0) await database.storage.from(bucket).remove(paths);
  });
  if (result.error) return result;
  redirect("/admin");
}

export async function saveDeposit(form: FormData) {
  await requireStaff("owner", "manager");
  return save(async () => {
    const percent = whole(text(form, "deposit_percent"), "Deposit", 0, 100);
    const database = await staffDatabase();
    await database
      .from("rental_settings")
      .update({ deposit_percent: percent })
      .eq("id", true)
      .throwOnError();
  });
}

function bookingDetails(form: FormData) {
  const customer_name = text(form, "customer_name");
  const customer_phone = text(form, "customer_phone");
  const car_id = text(form, "car_id");
  const pickup = text(form, "pickup");
  const status = text(form, "status");
  if (!customer_name) throw new Mistake("Enter the customer's name.");
  if (!/^\+?[\d\s()-]{7,29}$/.test(customer_phone)) {
    throw new Mistake("Enter a phone number, like 0803 123 4567 or +44 7700 900123.");
  }
  if (!car_id) throw new Mistake("Choose a car.");
  if (!/^20\d\d-\d\d-\d\d$/.test(pickup)) throw new Mistake("Choose the pickup date.");
  if (!Object.hasOwn(statuses, status)) throw new Mistake("Choose a status.");

  const days = whole(text(form, "days"), "Days", 1, 365);
  const price = whole(text(form, "price"), "The price", 0, 2_000_000_000);
  const deposit = whole(text(form, "deposit"), "The deposit", 0, 2_000_000_000) ?? 0;
  if (days === null) throw new Mistake("Enter the number of days.");
  if (price === null) throw new Mistake("Enter the price you agreed.");
  if (deposit > price) throw new Mistake("The deposit can't be more than the price.");

  return {
    customer_name,
    customer_phone,
    car_id,
    pickup,
    days,
    with_driver: text(form, "drive") === "driver",
    price,
    deposit,
    status,
    notes: text(form, "notes"),
  };
}

export async function addBooking(form: FormData): Promise<Result> {
  await requireStaff("owner", "manager", "bookings");
  return save(async () => {
    const details = bookingDetails(form);
    const database = await staffDatabase();
    await database.from("bookings").insert(details).throwOnError();
  });
}

export async function saveBooking(id: string, form: FormData) {
  await requireStaff("owner", "manager", "bookings");
  return save(async () => {
    const details = bookingDetails(form);
    const database = await staffDatabase();
    const { data } = await database
      .from("bookings")
      .update(details)
      .eq("id", id)
      .select("id")
      .throwOnError();
    if (data.length === 0) throw new Mistake("This booking no longer exists. Go back to the list.");
  });
}

export async function deleteBooking(id: string): Promise<Result> {
  await requireStaff("owner", "manager");
  const result = await save(async () => {
    const database = await staffDatabase();
    await database.from("bookings").delete().eq("id", id).throwOnError();
  });
  if (result.error) return result;
  redirect("/admin/bookings");
}

export async function saveBookingRules(form: FormData) {
  await requireStaff("owner", "manager");
  return save(async () => {
    const gap = whole(text(form, "gap_days"), "Free days", 0, 30);
    if (gap === null) throw new Mistake("Enter the number of free days, or 0.");
    const database = await staffDatabase();
    await database
      .from("rental_settings")
      .update({ gap_days: gap, hold_before_deposit: form.has("hold_before_deposit") })
      .eq("id", true)
      .throwOnError();
  });
}


export async function changePassword(form: FormData) {
  await requireStaff();
  return save(async () => {
    // Not trimmed: a space can be part of a password
    const current = String(form.get("current") ?? "");
    const next = String(form.get("next") ?? "");
    if (!current) throw new Mistake("Enter your current password.");
    if (next.length < 10) throw new Mistake("Use at least 10 characters for the new password.");
    if (next === current) throw new Mistake("Choose a password that's different from the current one.");

    const { auth } = await staffDatabase();
    const { data } = await auth.getClaims();
    const { error: refused } = await auth.signInWithPassword({
      email: data?.claims.email ?? "",
      password: current,
    });
    if (refused?.code === "invalid_credentials") {
      throw new Mistake("The current password isn't right. Check it and try again.");
    }
    if (refused) throw refused;

    const { error } = await auth.updateUser({ password: next });
    if (error?.code === "weak_password") {
      throw new Mistake("That password is too easy to guess. Choose another one.");
    }
    if (error) throw error;
    // Anyone still using the old password has to sign in again
    await auth.signOut({ scope: "others" });
  });
}