import Image from "next/image";
import { home } from "@/config/home";
import { Action, Heading } from "./Section";

export default function FurnitureCraftGallery() {
  const { title, intro, images, showIllustrativeCaption, caption, button } = home.craftGallery;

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

        <div className="mt-7 text-center"><Action {...button} /></div>
      </div>
    </section>
  );
}
