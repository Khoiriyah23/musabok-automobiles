import { supabase } from "@/lib/supabase";

// Asks the database a tiny real question. The keep-alive workflow calls this every 4 hours.
export const dynamic = "force-dynamic";

const reply = (ok: boolean) =>
  Response.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });

export async function GET() {
  try {
    const { error, status } = await supabase
      .from("rental_cars")
      .select("id", { count: "exact", head: true })
      .abortSignal(AbortSignal.timeout(10_000));
    return reply(!error && status < 300);
  } catch {
    return reply(false);
  }
}