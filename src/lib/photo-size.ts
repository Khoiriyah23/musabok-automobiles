// Asks for each photo at the size the screen needs, so phones download less.
// The photo links already say their largest size, like ?w=1400&h=875
export default function photoSize({ src, width }: { src: string; width: number }) {
  const url = new URL(src);
  const largest = Number(url.searchParams.get("w"));
  const height = Number(url.searchParams.get("h"));
  const w = Math.min(width, largest);
  url.searchParams.set("w", String(w));
  url.searchParams.set("h", String(Math.round((w * height) / largest)));
  return url.href;
}