import { home } from "@/config/home";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export default function FloatingWhatsApp() {
  if (!site.whatsappNumber) return null;

  return (
    <a
      href={buildWhatsAppUrl(site.whatsappNumber, home.contact.greeting)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="focus-ring fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 grid size-12 place-items-center rounded-full bg-whatsapp-solid text-white shadow-lg hover:bg-whatsapp-hover motion-safe:transition-colors sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))] sm:size-14"
    >
      <span aria-hidden="true" className="size-6 bg-current [mask:url(https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/icons/whatsapp.svg)_center/contain_no-repeat]" />
    </a>
  );
}
