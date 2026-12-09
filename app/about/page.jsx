import Image from "next/image";
import Link from "next/link";
import { Action, Heading, Section } from "@/components/home/Section";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const photo = {
  src: "/placeholders/hero-1.webp",
  alt: "An ivory sofa and oak coffee table in a sunlit living room",
};

const mapEmbedUrl = "https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3501.2806992306437!2d77.05721987550152!3d28.65131277565466!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjjCsDM5JzA0LjciTiA3N8KwMDMnMzUuMyJF!5e0!3m2!1sen!2sin!4v1796450059591!5m2!1sen!2sin";

const collections = [
  { name: "Living Room", slug: "living-room", text: "Explore coffee tables and TV units for the spaces where you unwind." },
  { name: "Dining Room", slug: "dining-room", text: "Find dining tables and sideboards for everyday meals and gatherings." },
  { name: "Office", slug: "office", text: "Browse desks and bookcases for work and storage." },
];

const enquirySteps = [
  { title: "Find a piece", text: "Browse by room or search for the furniture you have in mind." },
  { title: "Compare the details", text: "Open the product page to check its photos, dimensions, and available finishes or options." },
  { title: "Ask our team", text: "Tap Interested to open a WhatsApp message about the selected piece. Send it to ask about price, availability, or delivery." },
];

export const metadata = {
  title: "About Us",
  description: `Learn about ${site.name}, explore our furniture collections, and see how to enquire about a product.`,
};

export default function AboutPage() {
  const whatsapp = site.whatsappNumber
    ? buildWhatsAppUrl(site.whatsappNumber, "Hello, I’d like to know more about your furniture collection.")
    : null;

  return (
    <>
      <section className="bg-footer">
        <div className="showroom-shell grid items-center gap-9 py-12 md:grid-cols-2 md:gap-12 md:py-20">
          <div>
            <h1 className="showroom-title">About {site.name}</h1>
            <div aria-hidden="true" className="mt-5 h-0.5 w-10 bg-accent-500" />
            <p className="mt-6 max-w-prose text-base leading-relaxed text-stone-700 md:text-lg">
              At {site.name}, we help you find furniture that fits the way you live and work. From coffee tables and sideboards to dining tables and office chairs, our catalogue lets you compare photos, dimensions, and available finishes before you decide. When a piece catches your eye, our New Delhi team is a WhatsApp message away to help with pricing, availability, and delivery.
            </p>
            <div className="mt-7">
              <Action href="/products" label="Explore products" />
            </div>
          </div>
          <div className="showroom-panel relative aspect-[4/3] overflow-hidden bg-card-surface">
            <Image src={photo.src} alt={photo.alt} fill preload unoptimized sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <Section className="bg-white">
        <Heading>Explore Our Collections</Heading>
        <ul className="mt-9 grid gap-4 md:grid-cols-3">
          {collections.map(({ name, slug, text }) => (
            <li key={slug}>
              <Link href={`/products/category/${slug}`} prefetch={false} className="focus-ring showroom-panel block h-full p-5 hover:border-brand-300 hover:bg-showroom-canvas motion-safe:transition-colors md:p-6">
                <h3 className="text-lg font-semibold text-brand-900">{name}</h3>
                <p className="mt-2 leading-relaxed text-stone-600">{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section className="bg-footer">
        <Heading>How to Enquire</Heading>
        <ol className="mt-9 grid gap-6 md:grid-cols-3">
          {enquirySteps.map(({ title, text }, index) => (
            <li key={title} className="showroom-panel p-5 md:p-6">
              <span aria-hidden="true" className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">{index + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-brand-900">{title}</h3>
              <p className="mt-2 leading-relaxed text-stone-600">{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section className="bg-white">
        <Heading>Find Us</Heading>
        <div className="showroom-panel mt-8 overflow-hidden">
          <iframe
            src={mapEmbedUrl}
            title={`Location map for ${site.name}`}
            className="block h-[320px] w-full border-0 md:h-[450px]"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </Section>

      <Section className="bg-brand-700 text-center">
        <Heading inverse>Talk to Our Team</Heading>
        <p className="mx-auto mt-5 max-w-xl text-brand-50">Have a question about dimensions, finishes, or delivery?</p>
        <div className="mt-6">
          {whatsapp
            ? <Action href={whatsapp} label="Chat on WhatsApp" icon="whatsapp" inverse external />
            : <Action href="/contact" label="Contact us" inverse />}
        </div>
      </Section>
    </>
  );
}
