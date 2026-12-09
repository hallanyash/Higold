import Image from "next/image";
import { home } from "@/config/home";
import { Action, Heading } from "./Section";

export default function FurnitureCraftGallery() {
  const { title, intro, images, showIllustrativeCaption, caption, stats, button } = home.craftGallery;

  return (
    <section className="bg-footer py-16 pb-24 md:py-24">
      <div className="showroom-shell">
        <Heading>{title}</Heading>
        <p className="mx-auto mt-4 max-w-xl text-center leading-relaxed text-stone-700">{intro}</p>

        <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3">
          {images.map(({ src, alt, label }) => (
            <figure key={src} className="group">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white">
                <Image
                  src={src}
                  alt={alt}
                  fill
                  unoptimized
                  loading="lazy"
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-300 [@media(hover:hover)]:motion-safe:group-hover:scale-105"
                />
              </div>
              <figcaption className="mt-3 text-center text-base font-semibold text-brand-900">{label}</figcaption>
            </figure>
          ))}
        </div>
        {showIllustrativeCaption && <p className="mt-7 text-center text-xs leading-relaxed text-stone-600">{caption}</p>}

        <dl className="mx-auto mt-8 grid max-w-3xl grid-cols-3 gap-2 border-y border-showroom-line py-5 text-center sm:gap-6">
          {stats.map(({ value, label }) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="order-2 text-xs font-medium text-stone-700 sm:text-sm">{label}</dt>
              <dd className="order-1 font-display text-lg font-semibold leading-tight text-brand-900 sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 text-center"><Action {...button} /></div>
      </div>
    </section>
  );
}
