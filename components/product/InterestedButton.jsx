"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { buildLeadMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

const styles = {
  solid: "bg-whatsapp-solid text-white shadow-sm hover:bg-whatsapp-hover active:bg-whatsapp-pressed",
  outline: "border-[1.5px] border-whatsapp bg-white text-whatsapp-solid hover:border-whatsapp-dark hover:bg-whatsapp-solid hover:text-white active:bg-whatsapp-hover active:text-white",
};

export default function InterestedButton({
  product,
  variant,
  variantStyle = "solid",
  size = "md",
  fullWidth = true,
}) {
  const pathname = usePathname() || "/";
  const [logging, setLogging] = useState(false);
  const activeTimer = useRef(null);
  const pageUrl = siteUrl ? `${siteUrl}${pathname}` : pathname;
  const productPath = `/products/${product.slug}`;
  const productUrl = pathname === productPath ? pageUrl : `${siteUrl || "http://localhost:3000"}${productPath}`;
  const sku = variant?.sku || "";
  const name = product.displayName || product.nameEn;
  const message = buildLeadMessage({ name: product.nameEn, sku, url: productUrl });

  function recordLead() {
    if (activeTimer.current !== null) return;

    try {
      const body = JSON.stringify({
        productId: product.id,
        sku,
        page: window.location.href,
      });

      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon("/api/leads", blob)) return;
      }

      const request = fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
      setLogging(true);
      const finish = () => {
        if (activeTimer.current !== timer) return;
        activeTimer.current = null;
        setLogging(false);
      };
      const timer = window.setTimeout(finish, 500);
      request.catch(() => {}).finally(() => {
        window.clearTimeout(timer);
        finish();
      });
      activeTimer.current = timer;
    } catch {
      // The native link still opens WhatsApp.
    }
  }

  const iconSize = size === "lg" ? "h-[22px] w-[22px]" : "h-5 w-5";

  return (
    <a
      href={buildWhatsAppUrl(number, message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={recordLead}
      aria-label={`Enquire about ${name} on WhatsApp`}
      aria-busy={logging || undefined}
      className={`group/interested relative z-10 inline-flex min-w-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-whatsapp-solid motion-safe:active:scale-95 motion-reduce:transition-none ${
        size === "lg" ? "h-[52px] px-4 text-[15px]" : "h-11 px-0 text-sm sm:px-4"
      } ${fullWidth ? "w-full" : ""} ${styles[variantStyle]}`}
    >
      {logging ? (
        <span aria-hidden="true" className={`${iconSize} shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin`} />
      ) : (
        <span
          aria-hidden="true"
          className={`${iconSize} shrink-0 bg-current [mask:url(https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/icons/whatsapp.svg)_center/contain_no-repeat] motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-in-out [@media(hover:hover)]:motion-safe:group-hover/interested:scale-110`}
        />
      )}
      Interested
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`${iconSize} shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-in-out [@media(hover:hover)]:motion-safe:group-hover/interested:translate-x-[3px]`}>
        <path d="M5 12h14m-7-7 7 7-7 7" />
      </svg>
    </a>
  );
}
