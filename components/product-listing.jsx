import { Suspense } from "react";
import Link from "next/link";
import ProductGrid, { searchProductGridClass } from "@/components/product/ProductGrid";
import ProductGridSkeleton from "@/components/product/ProductGridSkeleton";
import { getProductPage } from "@/lib/products";

const ALL_PRODUCTS_PAGE_SIZE = 24;
const FILTERED_PAGE_SIZE = 25;
const linkClass = "focus-ring inline-flex min-h-11 items-center rounded-full border border-showroom-line bg-white px-4 py-2 text-sm font-semibold text-brand-900 hover:border-brand-300 hover:bg-brand-50";

function getPageNumbers(page, pageCount) {
  const start = Math.max(1, Math.min(page - 2, pageCount - 4));
  const end = Math.min(start + 4, pageCount);
  const numbers = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  if (start > 1) numbers.unshift(1);
  if (end < pageCount) numbers.push(pageCount);
  return numbers;
}

export async function ProductResults({ requestedPage, categorySlugs = [], query = "", baseHref, emptyState }) {
  let catalogue;

  try {
    const pageSize = baseHref === "/products" ? ALL_PRODUCTS_PAGE_SIZE : FILTERED_PAGE_SIZE;
    catalogue = await getProductPage(requestedPage, pageSize, categorySlugs, query);
  } catch (error) {
    console.error("[products] catalogue unavailable:", error?.message || error);
    return <p className="showroom-panel p-8 text-center text-muted">The catalogue is temporarily unavailable.</p>;
  }

  if (!catalogue.products.length && emptyState) return emptyState;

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
          {catalogue.total} {query
            ? <>{catalogue.total === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;</>
            : catalogue.total === 1 ? "product" : "products"}
        </p>
      )}
      <ProductGrid products={catalogue.products} gridClass={query ? searchProductGridClass : undefined} />
      {catalogue.pageCount > 1 && (
        <nav aria-label="Product pages" className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {catalogue.page > 1 && (
            <Link href={pageHref(catalogue.page - 1)} className={linkClass}>Previous</Link>
          )}
          {getPageNumbers(catalogue.page, catalogue.pageCount).map((page, index, numbers) => (
            <span key={page} className="inline-flex items-center gap-2">
              {index > 0 && page - numbers[index - 1] > 1 && (
                <span aria-hidden="true" className="text-muted">…</span>
              )}
              {page === catalogue.page ? (
                <span aria-current="page" aria-label={`Page ${page}`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-brand-900 px-3 text-sm font-semibold text-white">
                  {page}
                </span>
              ) : (
                <Link href={pageHref(page)} prefetch={false} aria-label={`Page ${page}`} className={linkClass}>
                  {page}
                </Link>
              )}
            </span>
          ))}
          {catalogue.page < catalogue.pageCount && (
            <Link href={pageHref(catalogue.page + 1)} className={linkClass}>Next</Link>
          )}
        </nav>
      )}
    </>
  );
}

export default async function ProductListing({ searchParams, category }) {
  const params = await searchParams;
  const page = Number(params.page);
  const requestedPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const baseHref = category ? `/products/category/${category.slug}` : "/products";
  const categorySlugs = category
    ? [category.slug, ...(category.children ?? []).map((child) => child.slug)]
    : [];

  return (
    <section className="bg-showroom-canvas">
      <div className="showroom-shell py-12 md:py-16">
        <h1 className="showroom-title">{category?.name ?? "Our Products"}</h1>
        <div aria-hidden="true" className="mt-4 h-0.5 w-10 bg-accent-500" />
        {category?.children?.length > 0 && (
          <nav aria-label="Subcategories" className="mt-6 flex flex-wrap gap-2">
            {category.children.map((child) => (
              <Link key={child.slug} href={`/products/category/${child.slug}`} prefetch={false} className={linkClass}>
                {child.name}
              </Link>
            ))}
          </nav>
        )}
        <div className="mt-8">
          <Suspense key={JSON.stringify([baseHref, requestedPage])} fallback={<ProductGridSkeleton />}>
            <ProductResults requestedPage={requestedPage} categorySlugs={categorySlugs} baseHref={baseHref} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
