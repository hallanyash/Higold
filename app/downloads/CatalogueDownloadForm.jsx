"use client";

import { useState } from "react";

export default function CatalogueDownloadForm({ slug, name }) {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  async function download(event) {
    event.preventDefault();
    if (pending) return;
    const phone = new FormData(event.currentTarget).get("phone");
    setPending(true);
    setNotice(null);

    try {
      const response = await fetch("/api/catalogue-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catalogue: slug, phone }),
      });
      if (!response.ok) {
        const result = await response.json();
        setNotice({ error: true, message: result.error });
        return;
      }

      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slug}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice({ message: "Your download has started." });
    } catch {
      setNotice({ error: true, message: "The download couldn’t be started. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form action="/api/catalogue-download" method="post" onSubmit={download} aria-label={`Download ${name}`} className="mt-5 border-t border-showroom-line pt-3">
      <label className="block text-sm font-semibold text-brand-900">
        Mobile number
        <input name="phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="+91" className="showroom-control focus-ring mt-2 w-full" />
      </label>
      <button type="submit" disabled={pending} className="showroom-action focus-ring mt-3 w-full disabled:opacity-60">
        {pending ? "Preparing PDF…" : "Download PDF"}
      </button>
      {notice && <p role={notice.error ? "alert" : "status"} className={`mt-3 text-sm ${notice.error ? "text-red-800" : "text-green-900"}`}>{notice.message}</p>}
    </form>
  );
}
