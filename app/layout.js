import "./globals.css";
import Script from "next/script";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { site } from "@/config/site";

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - Product Catalogue`,
    template: `%s - ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} - Product Catalogue`,
    description: site.description,
    url: site.url,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1F3A6E",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Script id="gtm-data-layer" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TSG6TF34"
          strategy="afterInteractive"
        />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
