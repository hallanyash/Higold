import { Suspense } from "react";
import Link from "next/link";
import { Action } from "@/components/home/Section";
import { ProductResults } from "@/components/product-listing";
import ProductGrid, { searchProductGridClass } from "@/components/product/ProductGrid";
import ProductGridSkeleton from "@/components/product/ProductGridSkeleton";
import { home } from "@/config/home";
import { popularCategories, suggestedSearches } from "@/config/search";
import { site } from "@/config/site";
import { getFeaturedProducts, getSearchSuggestionProducts } from "@/lib/products";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import SearchForm from "./SearchForm";

export const metadata = {
  title: "Search products",
  robots: { index: false, follow: true },
};

const chip = "focus-ring inline-flex min-h-11 items-center rounded-full border border-showroom-line bg-white px-4 py-2 text-sm font-semibold text-brand-900 hover:border-brand-300 hover:bg-brand-50";

function PopularCategories() {
  return (
    <div>
      <h2 className="text-lg font-semibold text-brand-900">Popular categories</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {popularCategories.map(({ name, slug }) => (
          <li key={slug}><Link href={`/products/category/${slug}`} prefetch={false} className={chip}>{name}</Link></li>
        ))}
      </ul>
    </div>
  );
}

function NoResults({ query }) {
  const message = `Hello, I searched your furniture catalogue for “${query}”. Could you help me find a matching product?`;
  return (
    <div className="showroom-panel space-y-5 p-5 sm:p-8">
      <p className="font-semibold text-brand-900">0 results for &ldquo;{query}&rdquo;</p>
      <p className="text-stone-700">Try a shorter search or browse one of these categories.</p>
      <PopularCategories />
      {site.whatsappNumber && (
        <Action href={buildWhatsAppUrl(site.whatsappNumber, message)} label={home.contact.label} icon="whatsapp" external />
      )}
    </div>
  );
}

async function FeaturedSearchProducts() {
  let products;
  try {
    products = await getFeaturedProducts();
  } catch (error) {
    console.error("[search] featured products unavailable:", error?.name);
  }
  if (products?.length) return <ProductGrid products={products} gridClass={searchProductGridClass} />;
  return <p className="text-stone-700">Featured products are unavailable right now. You can still browse by category.</p>;
}

export default async function SearchPage({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100).replace(/\s+/g, " ").trim() : "";
  const page = Number(params.page);
  const requestedPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const skeleton = <ProductGridSkeleton gridClass={searchProductGridClass} />;
  const suggestionProducts = getSearchSuggestionProducts().catch((error) => {
    console.error("[search] suggestions unavailable:", error?.name);
    return [];
  });

  return (
    <section className="min-h-[60vh] bg-showroom-canvas">
      <div className="showroom-shell pb-24 pt-12 md:py-16">
        <h1 className="showroom-title">Search products</h1>
        <div aria-hidden="true" className="mt-4 h-0.5 w-10 bg-accent-500" />
        <SearchForm query={query} suggestionProducts={suggestionProducts} />

        <div className="mt-8">
          {query ? (
            <Suspense key={JSON.stringify([query, requestedPage])} fallback={skeleton}>
              <ProductResults requestedPage={requestedPage} query={query} baseHref="/search" emptyState={<NoResults query={query} />} />
            </Suspense>
          ) : (
            <>
              <PopularCategories />
              <div className="mt-6">
                <h2 className="text-lg font-semibold text-brand-900">Suggested searches</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {suggestedSearches.map((term) => (
                    <li key={term}><Link href={`/search?${new URLSearchParams({ q: term })}`} prefetch={false} className={chip}>{term}</Link></li>
                  ))}
                </ul>
              </div>
              <div className="mt-10">
                <h2 className="mb-4 font-display text-3xl text-brand-900">Featured products</h2>
                <Suspense fallback={skeleton}><FeaturedSearchProducts /></Suspense>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
