"use client";

import { useId, useRef, useState } from "react";

const inputClass = "showroom-control focus-ring mt-2 w-full";

export default function CatalogueDownloadForm({ slug, name }) {
  const dialog = useRef(null);
  const titleId = useId();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  async function download(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form));
    setPending(true);
    setNotice(null);

    try {
      const response = await fetch("/api/catalogue-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, catalogue: slug }),
      });
      if (!response.ok) {
        const result = await response.json();
        setNotice({ error: true, message: result.error || "The download couldn’t be started. Please try again." });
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
      form.reset();
      dialog.current?.close();
      setNotice({ message: "Your download has started." });
    } catch {
      setNotice({ error: true, message: "The download couldn’t be started. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-5 border-t border-showroom-line pt-3">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Download ${name} PDF`}
        className="showroom-action focus-ring w-full"
        onClick={() => {
          setNotice(null);
          dialog.current?.showModal();
        }}
      >
        Download PDF
      </button>
      <p role="status" className={notice && !notice.error ? "mt-3 text-sm text-green-900" : "sr-only"}>
        {notice && !notice.error ? notice.message : ""}
      </p>

      <dialog ref={dialog} aria-labelledby={titleId} className="showroom-panel m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto p-5 backdrop:bg-black/50 sm:p-6">
        <h2 id={titleId} className="text-xl font-semibold text-brand-900">Download {name}</h2>
        <p className="mt-2 text-sm text-muted">We save your details with the catalogue you download.</p>
        <form action="/api/catalogue-download" method="post" onSubmit={download} aria-busy={pending} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-brand-900">
            Name (required)
            <input name="name" autoComplete="name" required maxLength={120} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-brand-900">
            Mobile number (required)
            <input name="phone" type="tel" autoComplete="tel" required maxLength={30} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-brand-900">
            Message (optional)
            <textarea name="message" rows={3} maxLength={2000} className={inputClass} />
          </label>
          {notice?.error && <p role="alert" className="text-sm text-red-800">{notice.message}</p>}
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="focus-ring min-h-11 rounded-lg px-3 text-sm font-medium text-brand-700">
              Close
            </button>
            <button type="submit" disabled={pending} className="showroom-action focus-ring disabled:opacity-60">
              {pending ? "Preparing PDF…" : "Download PDF"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
