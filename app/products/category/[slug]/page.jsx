import { notFound } from "next/navigation";
import ProductListing from "@/components/product-listing";
import { findProductCategory } from "@/config/product-categories";

export async function generateMetadata({ params }) {
  const category = findProductCategory((await params).slug);
  return category ? { title: category.name } : {};
}

export default async function ProductCategoryPage({ params, searchParams }) {
  const category = findProductCategory((await params).slug);
  if (!category) notFound();

  return <ProductListing category={category} searchParams={searchParams} />;
}
