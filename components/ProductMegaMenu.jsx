import Link from "next/link";
import { productsMenu } from "@/config/navigation";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import styles from "./ProductMegaMenu.module.css";

const menuFocus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700";

function Arrow({ className = "", chevron = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-4 w-4 shrink-0 ${className}`}>
      <path d={chevron ? "m9 6 6 6-6 6" : "M4 12h15m-6-6 6 6-6 6"} />
    </svg>
  );
}

function FeaturedCard({ href }) {
  const { label, title, description, actionLabel } = productsMenu.featured;
  return (
    <div role="presentation" className="self-start rounded-xl bg-[#F3F3F3] p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent-600">{label}</p>
      <p className="mt-3 text-xl font-semibold leading-tight text-brand-700">{title}</p>
      <p className="mt-2 text-sm text-[#6B6B6B]">{description}</p>
      <Link href={href} role="menuitem" prefetch={false} className={`mt-5 inline-flex items-center gap-2 rounded-md bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800 ${menuFocus} focus-visible:ring-offset-2`}>
        {actionLabel}
        <Arrow />
      </Link>
    </div>
  );
}

export default function ProductMegaMenu({
  id, label, href, categories, panelRef, onMouseEnter, onMouseLeave, onBlur, onKeyDown,
}) {
  const whatsapp = site.whatsappNumber
    ? buildWhatsAppUrl(site.whatsappNumber, productsMenu.whatsapp.message)
    : null;

  return (
    <div
      id={id}
      ref={panelRef}
      role="menu"
      aria-label={label}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      className={`absolute inset-x-0 top-full hidden max-h-[min(70vh,calc(100dvh-88px))] overflow-y-auto rounded-b-2xl border-t border-[#E5E5E5] bg-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.18)] xl:block ${styles.panel}`}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div role="presentation" className="grid grid-cols-[280px_minmax(0,1fr)] gap-10 py-6">
          <FeaturedCard href={href} />
          <div role="presentation" className="columns-3 gap-x-10">
            {categories.map((category) => (
              <div role="presentation" key={category.slug} className="mb-8 break-inside-avoid">
                <Link href={`/products/category/${category.slug}`} role="menuitem" prefetch={false} className={`inline-flex items-center gap-2 rounded-sm text-[15px] font-semibold text-brand-700 hover:text-brand-900 ${menuFocus}`}>
                  {category.name}
                  {!category.children?.length && <Arrow />}
                </Link>
                <div aria-hidden="true" className="mt-2 h-0.5 w-6 bg-brand-700" />
                {category.children?.length > 0 && (
                  <ul role="presentation" className="mt-2">
                    {category.children.map((child) => (
                      <li role="presentation" key={child.slug}>
                        <Link href={`/products/category/${child.slug}`} role="menuitem" prefetch={false} className={`group -mx-2 flex items-center justify-between gap-1 rounded-md px-2 py-2 text-sm font-normal text-[#6B6B6B] transition-colors duration-150 hover:bg-[#F3F6FB] hover:text-brand-700 ${menuFocus}`}>
                          {child.name}
                          <Arrow chevron className="-translate-x-0.5 opacity-0 transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transform-none motion-reduce:transition-none" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
        <div role="presentation" className="flex items-center justify-between gap-6 border-t border-[#E5E5E5] py-4">
          <Link href={href} role="menuitem" prefetch={false} className={`inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-brand-700 hover:underline ${menuFocus}`}>
            All Products <Arrow />
          </Link>
          {whatsapp && (
            <a href={whatsapp} role="menuitem" target="_blank" rel="noopener noreferrer" className={`rounded-sm text-sm text-[#6B6B6B] hover:text-brand-700 hover:underline ${menuFocus}`}>
              {productsMenu.whatsapp.label}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
