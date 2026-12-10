"use client";

import { useState } from "react";
import ButtonIcon from "@/components/ButtonIcon";
import { normaliseDownloadPhone } from "@/lib/phone";

const inputClass = "focus-ring showroom-control mt-2 w-full";

export default function ContactForm() {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);
  const [phoneError, setPhoneError] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setNotice(null);
    const phone = normaliseDownloadPhone(values.phone);
    if (!phone) {
      setPhoneError(true);
      form.elements.namedItem("phone")?.focus();
      return;
    }
    setPhoneError(false);
    setPending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, phone }),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok) {
        form.reset();
        setNotice({ ok: true, text: "Thanks. Your enquiry has been received." });
      } else {
        setNotice({ ok: false, text: result?.error || "We couldn’t submit your message. Please try again or contact us by phone." });
      }
    } catch {
      setNotice({ ok: false, text: "We couldn’t submit your message. Please try again or contact us by phone." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form action="/api/contact" method="post" onSubmit={submit} className="showroom-panel p-5 sm:p-6 md:p-8" aria-labelledby="contact-form-title" aria-busy={pending}>
      <h2 id="contact-form-title" className="text-xl font-semibold text-brand-900">Send us a message</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold text-brand-900">
          Name <span className="font-normal text-stone-600">(required)</span>
          <input name="name" autoComplete="name" required maxLength={120} className={inputClass} />
        </label>
        <div>
          <label htmlFor="contact-phone" className="text-sm font-semibold text-brand-900">
            Phone <span className="font-normal text-stone-600">(required)</span>
          </label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} className={`${inputClass} aria-[invalid=true]:border-red-700`} aria-invalid={phoneError || undefined} aria-describedby="contact-phone-help" onChange={() => setPhoneError(false)} />
          <p id="contact-phone-help" role={phoneError ? "alert" : undefined} className={`mt-2 text-xs ${phoneError ? "text-red-800" : "text-stone-600"}`}>
            {phoneError ? "Enter a valid phone number." : "For numbers outside India, include the + country code."}
          </p>
        </div>
        <label className="text-sm font-semibold text-brand-900 sm:col-span-2">
          Email <span className="font-normal text-stone-600">(optional)</span>
          <input name="email" type="email" autoComplete="email" maxLength={200} className={inputClass} />
        </label>
        <label className="text-sm font-semibold text-brand-900 sm:col-span-2">
          Message <span className="font-normal text-stone-600">(optional)</span>
          <textarea name="message" rows={5} maxLength={2000} className={inputClass} />
        </label>
      </div>
      <button type="submit" disabled={pending} className="focus-ring showroom-action mt-5 w-full gap-2 disabled:opacity-60 sm:w-auto">
        <ButtonIcon name="send" />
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
