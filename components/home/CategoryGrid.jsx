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
          <Link key={slug} href={`/products/category/${slug}`} prefetch={false} className="focus-ring group overflow-hidden rounded-xl border border-brand-100 bg-white">
            <div className="relative aspect-[4/3] overflow-hidden bg-footer">
              <Image src={src} alt={alt} fill unoptimized sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
            </div>
            <h3 className="px-3 py-3 text-center text-sm font-semibold text-brand-900 sm:text-base">{name}</h3>
          </Link>
        ))}
      </div>
      <div className="mt-8 text-center"><Action {...button} /></div>
    </Section>
  );
}
