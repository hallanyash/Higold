import ContactForm from "./ContactForm";
import { Action } from "@/components/home/Section";
import { site } from "@/config/site";
import { home } from "@/config/home";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata = {
  title: "Contact Us",
  description: `Contact ${site.name} about products, availability, or delivery.`,
};

export default function ContactPage() {
  const digits = site.whatsappNumber.replace(/\D/g, "");
  const phones = site.contact.phones.length ? site.contact.phones : digits ? [`+${digits}`] : [];
  const { address, email, gstin } = site.contact;
  const whatsapp = digits ? buildWhatsAppUrl(digits, home.contact.greeting) : null;
  const contactLink = "focus-ring rounded font-medium text-brand-700 hover:underline";

  return (
    <section className="bg-footer">
      <div className="showroom-shell pb-24 pt-12 md:py-20">
        <h1 className="showroom-title">Contact Us</h1>
        <div aria-hidden="true" className="mt-4 h-0.5 w-10 bg-accent-500" />
        <p className="mt-5 max-w-xl leading-relaxed text-stone-700">
          Ask us about a product, available finishes, or delivery.
        </p>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 md:mt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] lg:gap-10">
          <aside className="showroom-panel p-5 sm:p-6 md:p-8" aria-labelledby="contact-details">
            <h2 id="contact-details" className="text-xl font-semibold text-brand-900">Contact details</h2>
            <dl className="mt-5 divide-y divide-showroom-line">
              {address && (
                <div className="pb-4">
                  <dt className="text-sm font-semibold text-brand-900">Warehouse</dt>
                  <dd className="mt-2 text-stone-700">{address}</dd>
                </div>
              )}
              {phones.length > 0 && (
                <div className="py-4">
                  <dt className="text-sm font-semibold text-brand-900">Phone</dt>
                  {phones.map((phone) => (
                    <dd key={phone} className="mt-2">
                      <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={contactLink}>{phone}</a>
                    </dd>
                  ))}
                </div>
              )}
              {whatsapp && (
                <div className="py-4">
                  <dt className="text-sm font-semibold text-brand-900">WhatsApp</dt>
                  <dd className="mt-2"><Action href={whatsapp} label={home.contact.label} icon="whatsapp" external /></dd>
                </div>
              )}
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-900">Email</dt>
                <dd className="mt-2 text-stone-700 [overflow-wrap:anywhere]">
                  {email
                    ? <a href={`mailto:${email}`} className={contactLink}>{email}</a>
                    : <>sales@example.com <span className="text-sm text-stone-600">(placeholder)</span></>}
                </dd>
              </div>
              {gstin && (
                <div className="py-4">
                  <dt className="text-sm font-semibold text-brand-900">GSTIN</dt>
                  <dd className="mt-2 text-stone-700">{gstin}</dd>
                </div>
              )}
            </dl>
          </aside>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
