import Image from "next/image";
import LeadModal from "./LeadModal";

/** @param {{ catalogue: import("../../config/catalogue").Catalogue, available: boolean }} props */
export default function CatalogueCard({ catalogue, available }) {
  const { name, description, image, imageAlt } = catalogue;
  return (
    <li id={catalogue.slug} tabIndex={-1} className="showroom-panel focus-ring flex min-w-0 scroll-mt-32 flex-col overflow-hidden motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 [@media(hover:hover)]:hover:shadow-lg [@media(hover:hover)]:motion-safe:hover:-translate-y-1">
      <div className="relative h-32 bg-card-surface sm:h-auto sm:aspect-[4/3]">
        <Image src={image} alt={imageAlt} fill loading="lazy" unoptimized sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-semibold text-brand-900">{name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-700">{description}</p>
        <div className="mt-auto pt-5">
          {available
            ? <LeadModal slug={catalogue.slug} name={name} pdfUrl={catalogue.pdfUrl} />
            : <p className="text-sm font-medium text-stone-700">PDF coming soon</p>}
        </div>
      </div>
    </li>
  );
}
