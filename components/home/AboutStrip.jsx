import Image from "next/image";
import { home } from "@/config/home";
import { Action, Heading, Section } from "./Section";

export default function AboutStrip() {
  const { title, text, image, stats, button } = home.about;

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
            {stats.map(({ value, label }) => (
              <div key={label}>
                <dt className="text-sm text-stone-600">{label}</dt>
                <dd className="mt-1 text-2xl font-semibold text-brand-700">{value}</dd>
              </div>
            ))}
          </dl>
          <Action {...button} />
        </div>
      </div>
    </Section>
  );
}
