import Link from "next/link";
import Image from "next/image";
import logo from "@/app/logo.webp";
import { footer } from "@/config/footer";
import { home } from "@/config/home";
import { site } from "@/config/site";

const linkClass = "focus-ring rounded hover:text-brand-700 hover:underline";
const headingClass = "text-lg font-semibold text-brand-900";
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

function LinkColumn({ heading, links }) {
  return (
    <nav aria-label={`Footer ${heading.toLowerCase()} links`}>
      <h2 className={headingClass}>{heading}</h2>
      <ul className="mt-3 space-y-2">
        {links.filter(({ href }) => href).map(({ href, label }) => (
          <li key={label}><Link href={href} prefetch={false} className={linkClass}>{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

const socialPaths = {
  instagram: "M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Zm4 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm6-1h.01",
  facebook: "M14 22v-9h3l.5-4H14V7c0-1 .4-2 2-2h2V2h-3c-3 0-5 2-5 5v2H7v4h3v9",
  youtube: "M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8Zm7 1 5 3-5 3V9Z",
};

export default function SiteFooter() {
  const whatsappNumber = site.whatsappNumber.replace(/\D/g, "");
  const whatsapp = whatsappNumber ? `https://wa.me/${whatsappNumber}` : null;
  const { address, email, phones, gstin } = site.contact;
  const directions = address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : null;
  const social = footer.social.filter(({ href }) => href.trim());
  const legal = footer.legal.filter(({ href }) => href);

  return (
    <footer className="border-t border-showroom-line bg-showroom-canvas">
      <div className="showroom-shell grid gap-8 py-12 text-[15px] text-stone-700 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.5fr]">
        <div className="order-2 lg:order-none">
          <Link href="/" className="focus-ring inline-flex max-w-full rounded">
            <Image src={logo} alt={site.name} unoptimized className="h-auto w-36 sm:w-40" />
          </Link>
          <p className="mt-3 max-w-xs leading-relaxed">{footer.tagline}</p>
          {social.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {social.map(({ label, icon, href }) => (
                <li key={icon}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`${linkClass} inline-flex size-11 items-center justify-center rounded-full border border-showroom-line text-brand-900`}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                      <path d={socialPaths[icon]} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="order-3 lg:order-none"><LinkColumn heading="Products" links={footer.products} /></div>
        <div className="order-4 lg:order-none"><LinkColumn heading="Company" links={footer.company} /></div>

        <div className="order-1 min-w-0 lg:order-none">
          <h2 className={headingClass}>Contact</h2>
          <ul className="mt-3 space-y-2 break-words">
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
            {phones.length > 0 && home.contact.hours && (
              <li className="flex items-center gap-2 text-sm">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={iconClass}>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {home.contact.hours}
              </li>
            )}
            {address && (
              <li>
                <span className="block font-semibold text-brand-900">Warehouse</span>
                <span>{address}</span>
                <a href={directions} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-1 block w-fit font-semibold text-brand-900 underline underline-offset-4`}>Get directions</a>
              </li>
            )}
            {gstin && <li><span className="block text-xs font-medium text-stone-600">GSTIN</span><span>{gstin}</span></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-showroom-line bg-footer">
        <div className="showroom-shell flex flex-wrap items-center justify-between gap-3 pb-20 pt-4 text-sm text-stone-700 lg:pb-5">
          <p>&copy; {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>
            Created by{" "}
            <a href="https://pixelgrowthstudio.online" className={`${linkClass} font-semibold underline underline-offset-4`}>
              Pixelgrowthstudio
            </a>
          </p>
          {legal.length > 0 && (
            <nav aria-label="Footer legal links" className="flex flex-wrap gap-4">
              {legal.map(({ href, shortLabel }) => <Link key={shortLabel} href={href} className={linkClass}>{shortLabel}</Link>)}
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
