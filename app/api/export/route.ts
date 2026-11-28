import { readEvents } from "@/lib/store";
import { keyOk, toCsv } from "@/lib/summary";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key");
  if (!keyOk(key)) return new Response("Locked", { status: 401 });
  const events = await readEvents();
  if (events === null) return new Response("No event store configured. See README.", { status: 404 });
  return new Response(toCsv(events), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kidsai-events-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
