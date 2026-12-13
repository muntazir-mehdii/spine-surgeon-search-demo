import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

// Demo password unless ADMIN_PASSWORD is set in Vercel. Production would use Supabase Auth.
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "spine-admin-2026";
const SECRET = process.env.ADMIN_SECRET ?? "gse-demo-secret-change-me";
export const COOKIE = "gse-admin";

export function sign(value: string) {
  return `${value}.${createHmac("sha256", SECRET).update(value).digest("hex")}`;
}

export function verify(token: string | undefined) {
  if (!token) return false;
  const i = token.lastIndexOf(".");
  const expected = sign(token.slice(0, i));
  const a = Buffer.from(token), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return Number(token.slice(0, i)) > Date.now();
}

export function checkPassword(pw: string) {
  const a = Buffer.from(pw), b = Buffer.from(ADMIN_PASSWORD);
  return a.length === b.length && timingSafeEqual(a, b);
}
