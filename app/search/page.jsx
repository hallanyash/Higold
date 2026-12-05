import ProductListing from "@/components/product-listing";

export const metadata = { title: "Search products" };

export default function SearchPage({ searchParams }) {
  return <ProductListing searchParams={searchParams} search />;
}
