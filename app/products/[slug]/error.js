"use client";

import Link from "next/link";

export default function ProductError({ reset }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Temporary issue</p>
      <h1 className="mt-3 font-display text-3xl text-brand-900 sm:text-4xl">
        We could not load this product
      </h1>
      <p className="mt-4 text-muted">
        Please try again in a moment. If the problem continues, contact us on WhatsApp.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="focus-ring inline-flex rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
        >
          Try again
        </button>
        <Link
          href="/"
          className="focus-ring inline-flex rounded-full border border-accent-500 px-6 py-3 text-sm font-semibold text-brand-800 transition hover:border-brand-500"
        >
          Back to the catalogue
        </Link>
      </div>
    </div>
  );
}
