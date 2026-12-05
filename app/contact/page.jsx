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
  const { email } = site.contact;
  const whatsapp = digits ? buildWhatsAppUrl(digits, home.contact.greeting) : null;
  const contactLink = "focus-ring rounded font-medium text-brand-700 hover:underline";

  return (
    <section className="bg-footer">
      <div className="mx-auto max-w-7xl px-6 py-14 md:py-20">
        <h1 className="text-4xl font-semibold leading-tight text-brand-900 md:text-5xl">Contact Us</h1>
        <div aria-hidden="true" className="mt-4 h-1 w-12 rounded-full bg-brand-700" />
        <p className="mt-5 max-w-xl leading-relaxed text-stone-700">
          Ask us about a product, available finishes, or delivery.
        </p>

        <div className="mt-10 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] lg:gap-10">
          <aside className="rounded-2xl border border-brand-100 bg-white p-6 md:p-8" aria-labelledby="contact-details">
            <h2 id="contact-details" className="text-xl font-semibold text-brand-900">Contact details</h2>
            <dl className="mt-5 divide-y divide-brand-100">
              {phones.length > 0 && (
                <div className="pb-4">
                  <dt className="text-sm font-semibold text-brand-900">Phone</dt>
                  {phones.map((phone) => (
                    <dd key={phone} className="mt-2">
                      <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={contactLink}>{phone}</a>
                    </dd>
                  ))}
                </div>
              )}
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-900">Email</dt>
                <dd className="mt-2 break-words text-stone-700">
                  {email
                    ? <a href={`mailto:${email}`} className={contactLink}>{email}</a>
                    : <>sales@example.com <span className="text-sm text-stone-600">(placeholder)</span></>}
                </dd>
              </div>
              {site.contact.address && (
                <div className="py-4">
                  <dt className="text-sm font-semibold text-brand-900">Address</dt>
                  <dd className="mt-2 text-stone-700">{site.contact.address}</dd>
                </div>
              )}
            </dl>
            {whatsapp && <div className="mt-4"><Action href={whatsapp} label="Chat on WhatsApp" external /></div>}
          </aside>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
