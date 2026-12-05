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

  return (
    <a
      href={buildWhatsAppUrl(number, message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={recordLead}
      aria-label={`Enquire about ${name} on WhatsApp`}
      aria-busy={logging || undefined}
      className={`group/interested relative z-10 inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-safe:active:scale-[0.98] motion-reduce:transition-none ${
        size === "lg" ? "h-[52px] px-4 text-[15px]" : "h-11 px-2 text-sm sm:px-4"
      } ${fullWidth ? "w-full" : ""} ${styles[variantStyle]}`}
    >
      {logging ? (
        <span aria-hidden="true" className="h-[18px] w-[18px] shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
      ) : (
        <svg aria-hidden="true" viewBox="0 0 32 32" className="h-[18px] w-[18px] shrink-0 fill-current">
          <path d="M19.11 17.36c-.29-.15-1.73-.85-2-.95-.27-.1-.47-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.22-.45-2.33-1.44-.86-.77-1.44-1.72-1.61-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.59-.9-2.18-.24-.57-.48-.49-.66-.5h-.56c-.2 0-.51.07-.78.37-.27.29-1.02.99-1.02 2.41s1.05 2.79 1.19 2.99c.15.2 2.06 3.15 5 4.42.7.3 1.24.48 1.67.62.7.22 1.34.19 1.84.12.56-.08 1.73-.71 1.98-1.39.24-.68.24-1.26.17-1.39-.07-.12-.27-.2-.56-.34ZM16.02 27.2h-.01a11.1 11.1 0 0 1-5.65-1.55l-.4-.24-4.2 1.1 1.12-4.1-.26-.42a11.06 11.06 0 0 1-1.7-5.92c0-6.13 5-11.12 11.14-11.12 2.97 0 5.76 1.16 7.86 3.26a11.04 11.04 0 0 1 3.25 7.87c0 6.13-5 11.12-11.15 11.12Zm9.48-20.6A13.26 13.26 0 0 0 16.02 3C8.7 3 2.75 8.95 2.75 16.26c0 2.34.61 4.62 1.78 6.63L2.66 29l6.27-1.64a13.24 13.24 0 0 0 6.32 1.61h.01c7.31 0 13.26-5.95 13.26-13.26 0-3.54-1.38-6.87-3.88-9.37Z" />
        </svg>
      )}
      Interested
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)]:motion-safe:group-hover/interested:translate-x-[3px]">
        <path d="M5 12h14m-7-7 7 7-7 7" />
      </svg>
    </a>
  );
}
