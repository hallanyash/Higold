import ButtonIcon from "@/components/ButtonIcon";
import { home } from "@/config/home";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Action } from "./Section";

export default function ContactCTA() {
  const { contact } = home;
  const number = site.whatsappNumber;
  const [phone] = site.contact.phones;
  const phoneHref = phone?.replace(/[^+\d]/g, "");

  return (
    <section id={contact.sectionId} className="bg-footer py-16 md:py-24">
      <div className="showroom-shell grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-balance font-display text-[30px] leading-tight tracking-tight text-brand-900 md:text-[38px]">{contact.title}</h2>
          <div aria-hidden="true" className="mt-4 h-0.5 w-10 bg-accent-500" />
          <p className="mt-4 text-stone-700">{contact.text}</p>

          {number ? (
            <>
              <ul className="mt-5 flex flex-wrap gap-2">
                {contact.quickStarts.map(({ label, message }) => (
                  <li key={label}>
                    <a href={buildWhatsAppUrl(number, message)} target="_blank" rel="noopener noreferrer" className="focus-ring inline-flex min-h-11 items-center rounded-full border border-brand-700 bg-white px-3.5 text-sm font-semibold text-brand-900 hover:bg-brand-50">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <a href={buildWhatsAppUrl(number, contact.greeting)} target="_blank" rel="noopener noreferrer" className="focus-ring mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-sm motion-safe:transition motion-safe:duration-200 [@media(hover:hover)]:hover:bg-[#1EBE5A] [@media(hover:hover)]:hover:shadow-md [@media(hover:hover)]:motion-safe:hover:-translate-y-0.5">
                <ButtonIcon name="whatsapp" />
                {contact.label}
              </a>
              <p className="mt-3 text-sm text-stone-700">{contact.responseTime} · {contact.hours}</p>
            </>
          ) : <div className="mt-5"><Action {...contact.fallback} /></div>}

          {phoneHref && (
            <a href={`tel:${phoneHref}`} className="focus-ring mt-3 inline-flex min-h-11 items-center rounded text-sm font-semibold text-brand-900 underline underline-offset-4">
              Or call us at {phone}
            </a>
          )}
        </div>

        {number && (
          <div aria-hidden="true" className="hidden rounded-2xl border border-showroom-line bg-white p-6 shadow-sm lg:block">
            <div className="space-y-4 rounded-xl bg-footer p-5">
              <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm leading-relaxed text-brand-900">{contact.chatPreview[0]}</p>
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-green-100 px-4 py-3 text-sm leading-relaxed text-brand-900">{contact.chatPreview[1]}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
