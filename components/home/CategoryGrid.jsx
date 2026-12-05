import Image from "next/image";
import Link from "next/link";
import { home } from "@/config/home";
import { Action, Heading, Section } from "./Section";

export default function CategoryGrid({ categories }) {
  const { title, button } = home.categories;

  return (
    <Section id="catalogue" className="bg-white">
      <Heading>{title}</Heading>
      <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {categories.map(({ slug, name, src, alt }) => (
          <Link key={slug} href={`/products/category/${slug}`} prefetch={false} className="focus-ring showroom-panel group overflow-hidden hover:border-brand-300">
            <div className="relative aspect-[4/3] overflow-hidden bg-footer">
              <Image src={src} alt={alt} fill unoptimized sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover motion-safe:transition-transform motion-safe:duration-300 [@media(hover:hover)]:motion-safe:group-hover:scale-105" />
            </div>
            <h3 className="flex min-h-12 items-center justify-between gap-2 px-3 py-3 text-sm font-semibold text-brand-900 sm:px-5 sm:text-base">
              {name}
              <span aria-hidden="true" className="shrink-0 text-brand-700">→</span>
            </h3>
          </Link>
        ))}
      </div>
      <div className="mt-8 text-center"><Action {...button} /></div>
    </Section>
  );
}
