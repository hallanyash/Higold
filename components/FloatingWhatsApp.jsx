"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { home } from "@/config/home";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const [sectionVisible, setSectionVisible] = useState(false);

  useEffect(() => {
    if (pathname !== "/" || !site.whatsappNumber || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => setSectionVisible(entry.isIntersecting));
    const findSection = () => {
      const section = document.getElementById(home.contact.sectionId);
      if (!section) return false;
      observer.observe(section);
      return true;
    };
    const waitForSection = new MutationObserver(() => {
      if (findSection()) waitForSection.disconnect();
    });
    if (!findSection()) waitForSection.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      waitForSection.disconnect();
    };
  }, [pathname]);

  if (!site.whatsappNumber) return null;
  if (pathname === "/" && sectionVisible) return null;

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
