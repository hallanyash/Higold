import { Suspense } from "react";
import Link from "next/link";
import ProductGrid from "@/components/product/ProductGrid";
import ProductGridSkeleton from "@/components/product/ProductGridSkeleton";
import { getProductPage } from "@/lib/products";

const PAGE_SIZE = 24;
const linkClass = "focus-ring rounded-lg border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-900 hover:bg-brand-50";

async function ProductResults({ requestedPage, categorySlugs, query, baseHref }) {
  let catalogue;

  try {
    catalogue = await getProductPage(requestedPage, PAGE_SIZE, categorySlugs, query);
  } catch (error) {
    console.error("[products] catalogue unavailable:", error?.message || error);
    return <p className="text-center text-muted">The catalogue is temporarily unavailable.</p>;
  }

  function pageHref(page) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (page > 1) params.set("page", String(page));
    return params.size ? `${baseHref}?${params}` : baseHref;
  }

  return (
    <>
      {catalogue.products.length > 0 && (
        <p className="mb-5 text-sm text-muted">
          {catalogue.total} {catalogue.total === 1 ? "product" : "products"}{query && <> for &ldquo;{query}&rdquo;</>}
        </p>
      )}
      <ProductGrid products={catalogue.products} />
      {catalogue.pageCount > 1 && (
        <nav aria-label="Product pages" className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {catalogue.page > 1 && (
            <Link href={pageHref(catalogue.page - 1)} className={linkClass}>Previous</Link>
          )}
          <span className="text-sm text-muted">Page {catalogue.page} of {catalogue.pageCount}</span>
          {catalogue.page < catalogue.pageCount && (
            <Link href={pageHref(catalogue.page + 1)} className={linkClass}>Next</Link>
          )}
        </nav>
      )}
    </>
  );
}

export default async function ProductListing({ searchParams, category, search = false }) {
  const params = await searchParams;
  const page = Number(params.page);
  const requestedPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const query = search && typeof params.q === "string"
    ? params.q.trim().slice(0, 100).replace(/\s+/g, " ").trim()
    : "";
  const baseHref = search ? "/search" : category ? `/products/category/${category.slug}` : "/products";
  const categorySlugs = category
    ? [category.slug, ...(category.children ?? []).map((child) => child.slug)]
    : [];

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">
      <h1 className="text-center text-3xl font-semibold text-brand-900">{search ? "Search products" : category?.name ?? "Our Products"}</h1>
      <div aria-hidden="true" className="mx-auto mt-3 h-1 w-12 bg-brand-700" />
      {search && (
        <form role="search" action="/search" method="get" className="mx-auto mt-8 flex max-w-xl gap-2">
          <label htmlFor="product-search" className="sr-only">Search products</label>
          <input
            id="product-search"
            name="q"
            type="search"
            defaultValue={query}
            maxLength={100}
            required
            placeholder="Product name, category, material or SKU"
            className="focus-ring min-w-0 flex-1 rounded-lg border border-brand-200 bg-white px-3 py-2.5 text-base text-brand-900"
          />
          <button type="submit" className="focus-ring rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
            Search
          </button>
        </form>
      )}
      {category?.children?.length > 0 && (
        <nav aria-label="Subcategories" className="mt-6 flex flex-wrap justify-center gap-2">
          {category.children.map((child) => (
            <Link key={child.slug} href={`/products/category/${child.slug}`} prefetch={false} className={linkClass}>
              {child.name}
            </Link>
          ))}
        </nav>
      )}
      {(!search || query) && (
        <div className="mt-8">
          <Suspense key={JSON.stringify([baseHref, requestedPage, query])} fallback={<ProductGridSkeleton />}>
            <ProductResults requestedPage={requestedPage} categorySlugs={categorySlugs} query={query} baseHref={baseHref} />
          </Suspense>
        </div>
      )}
    </section>
  );
}
