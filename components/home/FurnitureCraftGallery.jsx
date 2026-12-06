import Image from "next/image";
import { home } from "@/config/home";
import { Action, Heading, Section } from "./Section";

export default function FurnitureCraftGallery() {
  const { title, text, button } = home.craftGallery;
  const { images } = home.factory;

  return (
    <Section className="bg-footer">
      <Heading>{title}</Heading>
      <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
        {images.map((image) => (
          <div key={image.src} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white">
            <Image src={image.src} alt={image.alt} fill unoptimized sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-stone-600">{text}</p>
      <div className="mt-6 text-center"><Action {...button} /></div>
    </Section>
  );
}
