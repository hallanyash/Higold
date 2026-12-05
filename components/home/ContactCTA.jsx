import { home } from "@/config/home";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { CallToAction } from "./Section";

export default function ContactCTA() {
  const { contact } = home;
  const button = site.whatsappNumber
    ? { href: buildWhatsAppUrl(site.whatsappNumber, contact.greeting), label: contact.label }
    : contact.fallback;

  return <CallToAction content={{ ...contact, button }} className="bg-footer" external={Boolean(site.whatsappNumber)} />;
}
