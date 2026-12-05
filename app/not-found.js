import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">404</p>
      <h1 className="showroom-title mt-3">Page not found</h1>
      <p className="mt-4 text-muted">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="focus-ring showroom-action mt-8"
      >
        Back home
      </Link>
    </div>
  );
}
