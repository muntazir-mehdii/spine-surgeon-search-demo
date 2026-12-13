import type { Metadata } from "next";
import { cookies } from "next/headers";
import { COOKIE, verify } from "@/lib/auth";
import { META } from "@/lib/data";
import AdminApp from "./AdminApp";
import Login from "./Login";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const ok = verify((await cookies()).get(COOKIE)?.value);
  return ok ? <AdminApp meta={META} /> : <Login />;
}
