import { cookies } from "next/headers";
import { COOKIE, checkPassword, sign } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (!password || !checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return Response.json({ ok: false, error: "That password is not right. Check caps lock and try again." }, { status: 401 });
  }
  const expires = Date.now() + 1000 * 60 * 60 * 8;
  (await cookies()).set(COOKIE, sign(String(expires)), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: new Date(expires) });
  return Response.json({ ok: true });
}
