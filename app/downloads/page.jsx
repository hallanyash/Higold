import Link from "next/link";
import { catalogueTitle, catalogues } from "@/config/catalogue-downloads";
import { getCatalogueFile } from "@/lib/catalogue-downloads";
import CatalogueCard from "./CatalogueCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: catalogueTitle,
  description: "Explore our furniture catalogue collection.",
};

export default async function DownloadsPage() {
  const availability = await Promise.all(catalogues.map(({ slug }) => getCatalogueFile(slug)));
  return (
    <section className="bg-footer">
      <div className="showroom-shell pb-28 pt-12 sm:pb-16 md:py-20">
        <div className="max-w-2xl">
          <h1 className="showroom-title">{catalogueTitle}</h1>
          <div aria-hidden="true" className="mt-4 h-0.5 w-10 bg-accent-500" />
          <p className="mt-5 leading-relaxed text-stone-600">
            {availability.some(Boolean)
              ? "Choose an available catalogue and enter your name and mobile number to download it."
              : "PDF copies of these four collections will be available here once published."}
          </p>
        </div>

        <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {catalogues.map((catalogue, index) => (
            <CatalogueCard key={catalogue.slug} catalogue={catalogue} available={Boolean(availability[index])} />
          ))}
        </ul>

        <div className="mt-6 text-center">
          <Link href="/products" className="focus-ring showroom-action">
            Browse online products
          </Link>
        </div>
      </div>
    </section>
  );
}
