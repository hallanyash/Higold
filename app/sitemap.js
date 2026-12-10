import { unstable_cache } from "next/cache";
import { productCategories } from "@/config/product-categories";
import { site } from "@/config/site";
import { getPublishedProductSitemapEntries } from "@/lib/products";

export const dynamic = "force-dynamic";

const getCatalogueEntries = unstable_cache(
  getPublishedProductSitemapEntries,
  ["published-product-sitemap"],
  { revalidate: 600 },
);

export default async function sitemap() {
  const pages = ["/", "/about", "/contact", "/products", "/downloads"].map((path) => ({
    url: new URL(path, site.url).href,
  }));

  let products;
  try {
    products = await getCatalogueEntries();
  } catch (error) {
    console.error("[sitemap] catalogue unavailable:", error?.name);
    return pages;
  }

  const stocked = new Set(products.map((product) => product.category?.slug));
  const categories = productCategories.flatMap(({ slug, children }) => {
    const populatedChildren = children.filter((child) => stocked.has(child.slug));
    return stocked.has(slug) || populatedChildren.length
      ? [slug, ...populatedChildren.map((child) => child.slug)]
      : [];
  });

  return [
    ...pages,
    ...categories.map((slug) => ({ url: new URL(`/products/category/${slug}`, site.url).href })),
    ...products.map(({ slug, updatedAt }) => ({
      url: new URL(`/products/${slug}`, site.url).href,
      lastModified: updatedAt,
    })),
  ];
}
