import { cache } from "react";
import { sanity } from "./client";

export type CarListItem = {
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number | null; // empty means customers ask for it
  status: "available" | "reserved";
  photo: string | null;
  colour: string | null;
  gearbox: string | null;
};

const carsForSaleQuery = `*[_type == "car" && status != "sold"] | order(_createdAt desc) {
  "slug": slug.current,
  make,
  model,
  year,
  price,
  status,
  "photo": photos[0].asset->url,
  colour,
  gearbox
}`;

export function getCarsForSale() {
  return sanity.fetch<CarListItem[]>(carsForSaleQuery);
}


export type CarPhoto = {
  key: string;
  view: string;
  url: string;
  preview: string | null; // tiny blurred copy, shown while the photo loads
  focus: { x: number; y: number } | null; // the point the staff chose to keep in view
};

export type Car = Omit<CarListItem, "status" | "photo"> & {
  status: "available" | "reserved" | "sold";
  photos: CarPhoto[];
  mileage: number | null;
  fuel: string | null;
  engine: string | null;
  power: number | null;
  body: string | null;
  seats: number | null;
  description: string | null;
};

const carQuery = `*[_type == "car" && slug.current == $slug][0] {
  "slug": slug.current,
  make,
  model,
  year,
  price,
  status,
  colour,
  gearbox,
  mileage,
  fuel,
  engine,
  power,
  body,
  seats,
  description,
  "photos": coalesce(photos[defined(asset)] {
    "key": _key,
    "view": coalesce(view, "Photo"),
    "url": asset->url,
    "preview": asset->metadata.lqip,
    "focus": hotspot { x, y }
  }, [])
}`;

// cache: the page and its share preview ask for the same car, so fetch it once
export const getCar = cache((slug: string) =>
  sanity.fetch<Car | null>(carQuery, { slug }),
);
