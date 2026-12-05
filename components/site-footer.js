import Link from "next/link";
import Image from "next/image";
import logo from "@/app/logo.webp";
import { home } from "@/config/home";
import { productCategories } from "@/config/product-categories";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const footerLinks = [
  { href: "/about", label: "About us" },
  { href: "/factory-show", label: "Factory show" },
  { href: "/downloads", label: "Catalogue downloads" },
  { href: "/become-an-agent", label: "Become an agent" },
  { href: "/news", label: "News" },
];

const linkClass = "focus-ring rounded hover:text-brand-700 hover:underline";

export default function SiteFooter() {
  const whatsapp = site.whatsappNumber
    ? buildWhatsAppUrl(site.whatsappNumber, home.contact.greeting)
    : null;
  const { address, email, phones } = site.contact;

  return (
    <footer className="border-t border-brand-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="focus-ring inline-flex max-w-full rounded">
            <Image src={logo} alt={site.name} unoptimized className="h-auto w-36 sm:w-40" />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone-600">{home.description}</p>
        </div>

        <nav aria-label="Footer product categories">
          <h2 className="font-semibold text-brand-900">Products</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            {productCategories.map(({ name, slug }) => (
              <li key={slug}><Link href={`/products/category/${slug}`} prefetch={false} className={linkClass}>{name}</Link></li>
            ))}
            <li><Link href="/products" prefetch={false} className={linkClass}>All products</Link></li>
          </ul>
        </nav>

        <nav aria-label="Footer company links">
          <h2 className="font-semibold text-brand-900">Company</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            {footerLinks.map(({ href, label }) => (
              <li key={href}><Link href={href} className={linkClass}>{label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          <h2 className="font-semibold text-brand-900">Contact</h2>
          <ul className="mt-3 space-y-2 break-words text-sm text-stone-600">
            <li><Link href="/contact" className={linkClass}>Contact us</Link></li>
            {whatsapp && <li><a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>Chat on WhatsApp</a></li>}
            {email && <li><a href={`mailto:${email}`} className={linkClass}>{email}</a></li>}
            {phones.map((phone) => (
              <li key={phone}><a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={linkClass}>{phone}</a></li>
            ))}
            {address && <li>{address}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-100 bg-footer">
        <p className="mx-auto max-w-7xl px-6 py-4 text-xs text-stone-600">&copy; {new Date().getFullYear()} {site.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
