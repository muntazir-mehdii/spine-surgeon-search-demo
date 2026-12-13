"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/Logo";

export default function Login() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    const d = await r.json();
    setBusy(false);
    if (d.ok) router.refresh(); else setErr(d.error);
  };
  return (
    <div className="min-h-dvh grid place-items-center px-5 py-16 bg-soft">
      <div className="w-full max-w-[460px]">
        <Link href="/" className="no-underline text-ink"><Logo /></Link>
        <form onSubmit={submit} className="mt-8 card p-8 grid gap-5">
          <div>
            <h1 className="text-[1.9rem] font-semibold">Site admin</h1>
            <p className="text-muted mt-1">Sign in to update videos, research and Medicare data.</p>
          </div>
          <div>
            <label htmlFor="pw" className="block font-bold mb-2">Password</label>
            <div className="relative">
              <input id="pw" type={show ? "text" : "password"} className="field pr-24" autoComplete="current-password" autoFocus value={pw}
                onChange={(e) => { setPw(e.target.value); setErr(""); }} aria-invalid={!!err} aria-describedby={err ? "pw-err" : undefined} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg font-bold text-accent text-[.92rem] hover:bg-soft">
                {show ? "Hide" : "Show"}
              </button>
            </div>
            {err && <p id="pw-err" role="alert" className="mt-2 text-warn font-semibold">{err}</p>}
          </div>
          <button className="btn w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </div>
    </div>
  );
}
