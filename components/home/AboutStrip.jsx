import Image from "next/image";
import { home } from "@/config/home";
import { countPublishedProducts } from "@/lib/products";
import { Action, Heading, Section } from "./Section";

export default async function AboutStrip() {
  const { title, text, image, stats, button } = home.about;
  const productCount = await countPublishedProducts().catch((error) => {
    console.error("[home] product count unavailable:", error?.name);
    return null;
  });

  return (
    <Section className="bg-white">
      <Heading>{title}</Heading>
      <div className="mt-9 grid items-center gap-8 md:grid-cols-2 lg:gap-14">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-footer">
          <Image src={image.src} alt={image.alt} unoptimized fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <p className="leading-relaxed text-stone-600">{text}</p>
          <dl className="my-7 grid grid-cols-3 gap-3 border-y border-brand-100 py-5">
            {stats.map(({ key, value, label }) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-stone-600">{label}</dt>
                <dd className={`mt-1 font-semibold text-brand-700 ${key === "markets" ? "text-base lg:whitespace-nowrap lg:text-[clamp(0.875rem,1.4vw,1.125rem)]" : "text-2xl"}`}>
                  {key === "product-count"
                    ? productCount === null ? <span aria-label="Count unavailable">—</span> : `${productCount}+`
                    : value}
                </dd>
              </div>
            ))}
          </dl>
          <Action {...button} />
        </div>
      </div>
    </Section>
  );
}
