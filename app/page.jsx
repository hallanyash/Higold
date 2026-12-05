import HeroCarousel from "@/components/home/HeroCarousel";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import AboutStrip from "@/components/home/AboutStrip";
import FactoryShowPreview from "@/components/home/FactoryShowPreview";
import CatalogueDownloadCTA from "@/components/home/CatalogueDownloadCTA";
import AgentCTA from "@/components/home/AgentCTA";
import LatestNews from "@/components/home/LatestNews";
import ContactCTA from "@/components/home/ContactCTA";
import { home, placeholderSlides } from "@/config/home";
import { site } from "@/config/site";
import { getCategoryTree } from "@/lib/categories";
import { getActiveHeroSlides } from "@/lib/hero-slides";
import { getFeaturedProducts } from "@/lib/products";

export const revalidate = 600;

export function generateMetadata() {
  return {
    title: home.title,
    description: home.description,
    alternates: { canonical: "/" },
    openGraph: {
      title: home.title,
      description: home.description,
      type: "website",
      siteName: site.name,
      url: "/",
      images: [{ url: placeholderSlides[0].imageDesktop.url, alt: placeholderSlides[0].altText }],
    },
  };
}

function logUnavailable(result, section) {
  if (result.status === "rejected") {
    console.error(`[home] ${section} unavailable:`, result.reason?.message || result.reason);
  }
}

export default async function HomePage() {
  const [slides, categoryTree, featured] = await Promise.allSettled([
    getActiveHeroSlides(),
    getCategoryTree(),
    getFeaturedProducts(),
  ]);

  logUnavailable(slides, "hero slides");
  logUnavailable(categoryTree, "categories");
  logUnavailable(featured, "products");

  const liveSlides = slides.value?.length ? slides.value : placeholderSlides;
  const catalogueCategories = new Map((categoryTree.value ?? []).map(({ slug, name }) => [slug, name]));
  const categories = home.categories.items.map((category) => ({
    ...category,
    name: catalogueCategories.get(category.slug) ?? category.name,
  }));
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    logo: site.logo ? new URL(site.logo, site.url).href : undefined,
    contactPoint: site.whatsappNumber || site.contact.email ? {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: site.whatsappNumber ? `+${site.whatsappNumber.replace(/\D/g, "")}` : undefined,
      email: site.contact.email || undefined,
    } : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
      }} />
      <HeroCarousel slides={liveSlides} />
      <CategoryGrid categories={categories} />
      <FeaturedProducts products={featured.value ?? []} unavailable={featured.status === "rejected"} />
      <AboutStrip />
      <FactoryShowPreview />
      <CatalogueDownloadCTA />
      <AgentCTA />
      <LatestNews />
      <ContactCTA />
    </>
  );
}
