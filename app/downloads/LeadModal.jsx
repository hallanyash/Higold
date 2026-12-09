"use client";

import { useId, useRef, useState } from "react";
import ButtonIcon from "@/components/ButtonIcon";
import { normaliseIndianMobile } from "@/lib/phone";

const storageKey = "higold.catalogueContact";
const inputClass = "showroom-control focus-ring mt-2 w-full aria-[invalid=true]:border-red-700";

async function requestCatalogue(pdfUrl, slug, details, signal) {
  const response = await fetch(pdfUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...details, catalogue: slug }),
    signal,
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.error || "The download could not be started. Please try again.");
  }

  if (response.headers.get("content-type")?.split(";")[0] !== "application/pdf") {
    throw new Error("The catalogue could not be downloaded. Please try again.");
  }
  return response.blob();
}

export default function LeadModal({ slug, name, pdfUrl }) {
  const dialog = useRef(null);
  const form = useRef(null);
  const activeRequest = useRef(null);
  const id = useId();
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [failure, setFailure] = useState("");

  function open() {
    form.current.reset();
    setErrors({});
    setFailure("");
    setStatus("idle");

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (typeof saved?.name === "string") form.current.elements.namedItem("name").value = saved.name.slice(0, 120);
      const mobile = normaliseIndianMobile(saved?.phone);
      if (mobile) form.current.elements.namedItem("phone").value = mobile;
    } catch {
      // The download form also works when browser storage is unavailable.
    }
    dialog.current.showModal();
  }

  function cancelRequest() {
    activeRequest.current?.abort();
    activeRequest.current = null;
  }

  async function submit(event) {
    event.preventDefault();
    if (activeRequest.current || status === "success") return;

    const values = new FormData(event.currentTarget);
    const customerName = String(values.get("name") ?? "").trim();
    const phone = normaliseIndianMobile(values.get("phone"));
    const invalid = {};
    if (!customerName || customerName.length > 120) invalid.name = "Enter your name (up to 120 characters).";
    if (!phone) invalid.phone = "Enter a 10-digit Indian mobile number, optionally starting with +91.";
    setErrors(invalid);
    setFailure("");

    const firstError = Object.keys(invalid)[0];
    if (firstError) {
      form.current.elements.namedItem(firstError)?.focus();
      return;
    }

    const controller = new AbortController();
    activeRequest.current = controller;
    setStatus("loading");

    try {
      const details = { name: customerName, phone };
      const pdf = await requestCatalogue(pdfUrl, slug, details, controller.signal);
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = url;
      link.download = slug + ".pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      try {
        localStorage.setItem(storageKey, JSON.stringify(details));
      } catch {
        // A storage failure does not affect the download.
      }
      setStatus("success");
    } catch (error) {
      if (controller.signal.aborted) return;
      setFailure(error instanceof Error ? error.message : "The download could not be started.");
      setStatus("idle");
    } finally {
      if (activeRequest.current === controller) activeRequest.current = null;
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={"Download " + name + " PDF"} className="showroom-action focus-ring w-full gap-2" onClick={open}>
        <ButtonIcon name="download" />
        Download PDF
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={id + "-title"}
        aria-describedby={id + "-help"}
        onClose={cancelRequest}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl bg-transparent p-0 backdrop:bg-black/50"
      >
        <div className="showroom-panel p-5 sm:p-6">
          <h2 id={id + "-title"} className="text-xl font-semibold text-brand-900">Download {name}</h2>
          <form ref={form} noValidate onSubmit={submit} aria-busy={status === "loading"} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-brand-900">
              Name (required)
              <input name="name" autoComplete="name" required maxLength={120} className={inputClass} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? id + "-name-error" : undefined} />
              {errors.name && <span id={id + "-name-error"} className="mt-1 block text-red-800">{errors.name}</span>}
            </label>
            <label className="block text-sm font-semibold text-brand-900">
              Mobile number (required)
              <input name="phone" type="tel" autoComplete="tel" required maxLength={30} className={inputClass} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? id + "-phone-error" : undefined} />
              {errors.phone && <span id={id + "-phone-error"} className="mt-1 block text-red-800">{errors.phone}</span>}
            </label>
            {failure && <p role="alert" className="text-sm text-red-800">{failure}</p>}
            <p role="status" className={status === "success" ? "text-sm font-medium text-green-900" : "sr-only"}>
              {status === "success" ? "Your download has started." : ""}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button type="button" onClick={() => dialog.current.close()} className="focus-ring min-h-11 rounded-lg px-3 text-sm font-medium text-brand-700">Close</button>
              <button type="submit" disabled={status !== "idle"} className="showroom-action focus-ring gap-2 disabled:opacity-60">
                <ButtonIcon name="download" />
                {status === "loading" ? "Preparing PDF..." : "Download PDF"}
              </button>
            </div>
          </form>
          <p id={id + "-help"} className="mt-4 text-sm text-stone-700">We&apos;ll share the catalogue and may follow up on WhatsApp.</p>
        </div>
      </dialog>
    </>
  );
}
