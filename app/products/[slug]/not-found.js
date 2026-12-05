import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Not found</p>
      <h1 className="mt-3 font-display text-3xl text-brand-900 sm:text-4xl">
        This product is no longer available
      </h1>
      <p className="mt-4 text-muted">
        The product may have been moved or removed from the catalogue.
      </p>
      <Link
        href="/"
        className="focus-ring mt-8 inline-flex rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
      >
        Back to the catalogue
      </Link>
    </div>
  );
}
