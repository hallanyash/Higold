import Image from "next/image";
import Link from "next/link";
import { catalogues } from "@/config/catalogue-downloads";
import { home } from "@/config/home";
import { Heading } from "./Section";

export default function CatalogueDownloadCTA() {
  const { title, text, button, note } = home.catalogue;
  const lift = "motion-safe:transition-[transform,box-shadow,background-color] motion-safe:duration-200 [@media(hover:hover)]:hover:shadow-md [@media(hover:hover)]:motion-safe:hover:-translate-y-0.5";

  return (
    <section className="bg-white">
      <div className="showroom-shell py-10 text-center md:py-14">
        <Heading>{title}</Heading>
        <p className="mx-auto mt-4 max-w-xl text-stone-700">{text}</p>

        <ul className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {catalogues.map(({ slug, name, image, imageAlt }) => (
            <li key={slug}>
              <Link href={`${button.href}#${slug}`} prefetch={false} className={`focus-ring group flex h-full w-full flex-col rounded-xl ${lift}`}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-footer">
                  <Image src={image} alt={imageAlt} fill unoptimized loading="lazy" sizes="(min-width: 1024px) 25vw, (min-width: 360px) 50vw, 100vw" className="object-cover motion-safe:transition-transform motion-safe:duration-300 [@media(hover:hover)]:motion-safe:group-hover:scale-105" />
                </div>
                <span className="mt-3 min-h-[2lh] px-2 text-center text-base font-semibold leading-snug text-brand-900 md:text-lg">{name}</span>
              </Link>
            </li>
          ))}
        </ul>

        <Link href={button.href} prefetch={false} className={`focus-ring showroom-action mt-10 gap-2 ${lift}`}>
          {button.label}
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
        <p className="mt-3 text-sm text-stone-700">{note}</p>
      </div>
    </section>
  );
}
