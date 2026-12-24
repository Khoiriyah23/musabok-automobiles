import { sanity } from "./client";

export type CarListItem = {
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number;
  status: "available" | "reserved";
  photo: string | null;
};

const carsForSaleQuery = `*[_type == "car" && status != "sold"] | order(_createdAt desc) {
  "slug": slug.current,
  make,
  model,
  year,
  price,
  status,
  "photo": photos[0].asset->url
}`;

export function getCarsForSale() {
  return sanity.fetch<CarListItem[]>(carsForSaleQuery);
}