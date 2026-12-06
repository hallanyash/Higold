import Link from "next/link";
import Image from "next/image";
import logo from "@/app/logo.webp";
import { home } from "@/config/home";
import { storefrontProductCategories } from "@/config/product-categories";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const footerLinks = [
  { href: "/about", label: "About us" },
  { href: "/downloads", label: "Catalogue downloads" },
  { href: "/contact", label: "Contact Us" },
];

const linkClass = "focus-ring rounded hover:text-brand-700 hover:underline";
const contactLinkClass = `${linkClass} inline-flex max-w-full items-center gap-2`;
const iconClass = "size-4 shrink-0 text-brand-900";
const whatsappIconClass = "size-4 shrink-0 bg-whatsapp-solid [mask:url(https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/icons/whatsapp.svg)_center/contain_no-repeat]";

function MailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export default function SiteFooter() {
  const whatsapp = site.whatsappNumber
    ? buildWhatsAppUrl(site.whatsappNumber, home.contact.greeting)
    : null;
  const { address, email, phones, gstin } = site.contact;

  return (
    <footer className="border-t border-showroom-line bg-showroom-canvas">
      <div className="showroom-shell grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="focus-ring inline-flex max-w-full rounded">
            <Image src={logo} alt={site.name} unoptimized className="h-auto w-36 sm:w-40" />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone-600">{home.description}</p>
        </div>

        <nav aria-label="Footer product categories">
          <h2 className="font-semibold text-brand-900">Products</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            {storefrontProductCategories.map(({ name, slug }) => (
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
            {whatsapp && (
              <li>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={contactLinkClass}>
                  <span aria-hidden="true" className={whatsappIconClass} />
                  Chat on WhatsApp
                </a>
              </li>
            )}
            <li>
              {email ? (
                <a href={`mailto:${email}`} className={contactLinkClass}>
                  <MailIcon />
                  <span className="min-w-0 break-words">{email}</span>
                </a>
              ) : (
                <Link href="/contact" className={contactLinkClass}>
                  <MailIcon />
                  Send an enquiry
                </Link>
              )}
            </li>
            {phones.map((phone) => (
              <li key={phone}>
                <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={contactLinkClass}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}>
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 18 18 0 0 1-7.85-2.79 18 18 0 0 1-5.5-5.5A18 18 0 0 1 3.68 5.8 2 2 0 0 1 5.67 3.6h3a2 2 0 0 1 2 1.72l.41 2.83a2 2 0 0 1-.57 2.11l-1.27 1.27a14 14 0 0 0 5.5 5.5l1.27-1.27a2 2 0 0 1 2.11-.57l2.83.41A2 2 0 0 1 22 16.92Z" />
                  </svg>
                  {phone}
                </a>
              </li>
            ))}
            {address && <li><span className="font-medium text-brand-900">Warehouse</span><br />{address}</li>}
            {gstin && <li><span className="font-medium text-brand-900">GSTIN</span> {gstin}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-showroom-line bg-footer">
        <p className="showroom-shell py-4 text-xs text-muted">&copy; {new Date().getFullYear()} {site.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
