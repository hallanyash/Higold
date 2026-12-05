import Image from "next/image";
import Link from "next/link";
import { catalogues } from "@/config/catalogue-downloads";
import { getCatalogueFile } from "@/lib/catalogue-downloads";
import CatalogueDownloadForm from "./CatalogueDownloadForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Catalogue Downloads",
  description: "Explore our furniture catalogue collection.",
};

export default async function DownloadsPage() {
  const availability = await Promise.all(catalogues.map(({ slug }) => getCatalogueFile(slug)));
  return (
    <section className="bg-footer">
      <div className="showroom-shell py-12 md:py-20">
        <div className="max-w-2xl">
          <h1 className="showroom-title">Catalogue Downloads</h1>
          <div aria-hidden="true" className="mt-4 h-0.5 w-10 bg-accent-500" />
          <p className="mt-5 leading-relaxed text-stone-600">
            {availability.some(Boolean)
              ? "Enter your mobile number to download an available catalogue. We save your number with the catalogue you select."
              : "PDF copies of these four collections will be available here once published."}
          </p>
        </div>

        <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {catalogues.map(({ slug, name, description, image }, index) => (
            <li key={slug} className="showroom-panel flex min-w-0 flex-col overflow-hidden">
              <div className="relative aspect-[4/3] bg-card-surface">
                <Image src={image} alt="" fill unoptimized sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-semibold text-brand-900">{name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{description}</p>
                {availability[index]
                  ? <CatalogueDownloadForm slug={slug} name={name} />
                  : <p className="mt-5 border-t border-showroom-line pt-3 text-sm font-medium text-muted">PDF coming soon</p>}
              </div>
            </li>
          ))}
        </ul>

        <Link href="/products" className="focus-ring showroom-action mt-8">
          Browse online products
        </Link>
      </div>
    </section>
  );
}
