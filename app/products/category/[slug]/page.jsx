import { notFound } from "next/navigation";
import ProductListing from "@/components/product-listing";
import { findProductCategory, storefrontProductCategories } from "@/config/product-categories";
import { site } from "@/config/site";

export async function generateMetadata({ params, searchParams }) {
  const category = findProductCategory((await params).slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: true } };

  const page = Number((await searchParams)?.page);
  const path = `/products/category/${category.slug}`;
  const canonical = Number.isSafeInteger(page) && page > 1 ? `${path}?page=${page}` : path;
  const children = storefrontProductCategories.find(({ slug }) => slug === category.slug)?.children ?? [];
  const description = children.length
    ? `Explore ${category.name.toLowerCase()} furniture from ${site.name}, including ${new Intl.ListFormat("en", { type: "conjunction" }).format(children.map(({ name }) => name.toLowerCase()))}. View product details and enquire on WhatsApp.`
    : `Browse ${category.name.toLowerCase()} from ${site.name}. View product photos and available specifications, or enquire on WhatsApp.`;

  return {
    title: category.name,
    description,
    alternates: { canonical },
    openGraph: { title: category.name, description, url: canonical },
  };
}

export default async function ProductCategoryPage({ params, searchParams }) {
  const category = findProductCategory((await params).slug);
  if (!category) notFound();

  return <ProductListing category={category} searchParams={searchParams} />;
}
