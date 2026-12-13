import { searchByName } from "@/lib/data";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 60) ?? "";
  return Response.json({ results: q.trim().length < 2 ? [] : searchByName(q) });
}
