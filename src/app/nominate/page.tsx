"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";

export default function Nominate() {
  const [list, save] = useStore("nominations");
  const [form, setForm] = useState({ name: "", email: "", surgeon: "", note: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter an email address, for example name@example.com.";
    if (!form.surgeon.trim()) er.surgeon = "Enter the surgeon's name, and their city if you know it.";
    setErrors(er);
    if (Object.keys(er).length) return;
    save([{ id: crypto.randomUUID(), at: new Date().toISOString(), ...form }, ...list]);
    setSent(true);
  };

  const field = (k: keyof typeof form, label: string, opts: { type?: string; area?: boolean; hint?: string; auto?: string } = {}) => (
    <div>
      <label htmlFor={k} className="block font-bold mb-2">{label}{opts.area && <span className="font-normal text-muted"> (optional)</span>}</label>
      {opts.hint && <p id={`${k}-hint`} className="text-muted text-[.95rem] -mt-1 mb-2">{opts.hint}</p>}
      {opts.area ? (
        <textarea id={k} rows={5} className="field" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      ) : (
        <input id={k} type={opts.type ?? "text"} autoComplete={opts.auto} className="field" value={form[k]}
          aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : opts.hint ? `${k}-hint` : undefined}
          onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      )}
      {errors[k] && <p id={`${k}-err`} className="mt-2 text-warn font-semibold">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-[760px] px-5 pt-12">
      <h1 className="text-[2.4rem] sm:text-[3rem] font-semibold">Nominate a surgeon</h1>
      <p className="mt-4 text-[1.15rem] text-muted">Patients, families and doctors can suggest a surgeon for our team to review. We read every nomination.</p>
      {sent ? (
        <div role="status" className="mt-10 card p-8 rise">
          <p className="font-serif text-[1.8rem] font-semibold">Thank you, {form.name.split(" ")[0]}. Your nomination is in.</p>
          <p className="mt-3 text-muted text-[1.05rem]">It has gone to our office inbox. If we need more details, we will write to {form.email}.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-line" onClick={() => { setSent(false); setForm({ name: "", email: "", surgeon: "", note: "" }); }}>Nominate another surgeon</button>
            <Link href="/" className="btn">Back to home</Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-10 card p-7 sm:p-9 grid gap-6">
          {field("name", "Your name", { auto: "name" })}
          {field("email", "Your email", { type: "email", auto: "email" })}
          {field("surgeon", "Surgeon you are nominating", { hint: "Their full name and the city they practise in." })}
          {field("note", "Why are you nominating them?", { area: true })}
          <button type="submit" className="btn w-full sm:w-auto sm:justify-self-start">Send nomination</button>
        </form>
      )}
    </div>
  );
}
