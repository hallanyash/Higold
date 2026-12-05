import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Action } from "@/components/home/Section";
import { home } from "@/config/home";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const pages = new Map([
  ["factory-show", { title: home.factory.title, text: home.factory.text }],
  ["become-an-agent", { title: home.agent.title, text: home.agent.text }],
  ["news", { title: home.news.title }],
  ["gomzee", { title: "Gomzee" }],
]);

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(pages.keys(), (info) => ({ info }));
}

export async function generateMetadata({ params }) {
  const page = pages.get((await params).info);
  return page ? { title: page.title, description: page.text } : {};
}

export default async function InformationPage({ params }) {
  const { info } = await params;
  const page = pages.get(info);
  if (!page) notFound();

  const whatsapp = site.whatsappNumber
    ? buildWhatsAppUrl(
      site.whatsappNumber,
      info === "become-an-agent" ? "Hello, I’m interested in becoming an agent." : home.contact.greeting
    )
    : null;
  const { address, email, phones } = site.contact;

  return (
    <section className="showroom-shell py-12 md:py-20">
      <h1 className="showroom-title">{page.title}</h1>
      <div aria-hidden="true" className="mt-4 h-0.5 w-10 bg-accent-500" />
      {page.text && <p className="mt-4 max-w-2xl leading-relaxed text-stone-600">{page.text}</p>}

      {info === "factory-show" && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {home.factory.images.map((image) => (
            <div key={image.src} className="showroom-panel relative aspect-[4/3] overflow-hidden">
              <Image src={image.src} alt={image.alt} unoptimized fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      )}

      {info === "news" && (
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {home.news.items.map((item) => (
            <article id={item.slug} key={item.slug} className="showroom-panel p-5">
              <h2 className="font-semibold text-brand-900">{item.title}</h2>
              <p className="mt-2 text-stone-600">{item.excerpt}</p>
              <Link href={item.slug === "search-by-sku" ? "/search" : "/products"} className="focus-ring mt-4 inline-block rounded font-medium text-brand-700 hover:underline">
                {item.slug === "search-by-sku" ? "Search products" : "Browse products"}
              </Link>
            </article>
          ))}
        </div>
      )}

      {info === "become-an-agent" && (
        <div className="mt-7 flex flex-wrap items-start gap-4">
          {whatsapp && <Action href={whatsapp} label="Open WhatsApp" external />}
          {email && <a href={`mailto:${email}`} className="focus-ring rounded text-brand-700 underline">{email}</a>}
          {phones.map((phone) => (
            <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="focus-ring rounded text-brand-700 underline">{phone}</a>
          ))}
          {address && <p className="text-stone-600">{address}</p>}
          {!whatsapp && !email && !phones.length && (
            <p className="text-stone-600">Sales contact details will be available here when published.</p>
          )}
        </div>
      )}
    </section>
  );
}
