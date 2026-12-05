"use client";

import { useState } from "react";

const inputClass = "focus-ring mt-2 w-full min-w-0 rounded-lg border border-brand-200 bg-white px-3 py-2.5 text-base text-brand-900";

export default function ContactForm() {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setPending(true);
    setNotice(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (response.ok && result.ok) {
        form.reset();
        setNotice({ ok: true, text: "Thanks. Your enquiry has been received." });
      } else {
        setNotice({ ok: false, text: result.error || "We couldn’t submit your message. Please try again." });
      }
    } catch {
      setNotice({ ok: false, text: "We couldn’t submit your message. Please try again or contact us by phone." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form action="/api/contact" method="post" onSubmit={submit} className="rounded-2xl border border-brand-100 bg-white p-6 md:p-8" aria-labelledby="contact-form-title" aria-busy={pending}>
      <h2 id="contact-form-title" className="text-xl font-semibold text-brand-900">Send us a message</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold text-brand-900">
          Name
          <input name="name" autoComplete="name" required maxLength={120} className={inputClass} />
        </label>
        <label className="text-sm font-semibold text-brand-900">
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={200} className={inputClass} />
        </label>
        <label className="text-sm font-semibold text-brand-900 sm:col-span-2">
          Phone <span className="font-normal text-stone-600">(optional)</span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={30} className={inputClass} />
        </label>
        <label className="text-sm font-semibold text-brand-900 sm:col-span-2">
          Message
          <textarea name="message" rows={5} required maxLength={2000} className={inputClass} />
        </label>
      </div>
      <button type="submit" disabled={pending} className="focus-ring mt-5 min-h-11 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
        {pending ? "Sending…" : "Send message"}
      </button>
      {notice && (
        <p role={notice.ok ? "status" : "alert"} className={`mt-4 rounded-lg px-3 py-2 text-sm ${notice.ok ? "bg-green-50 text-green-900" : "bg-red-50 text-red-800"}`}>
          {notice.text}
        </p>
      )}
    </form>
  );
}
