import { zipInfo } from "@/lib/data";

export async function GET(req: Request) {
  const z = new URL(req.url).searchParams.get("z") ?? "";
  const info = /^\d{5}$/.test(z) ? zipInfo(z) : null;
  return Response.json(info ? { ok: true, city: info.city, st: info.st } : { ok: false });
}
