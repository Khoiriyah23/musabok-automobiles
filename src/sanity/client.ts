import { createClient } from "@sanity/client";

export const sanity = createClient({
  projectId: "bmkjumw8",
  dataset: "production",
  apiVersion: "2026-12-01",
  useCdn: true,
  perspective: "published",
});