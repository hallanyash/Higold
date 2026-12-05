import ProductListing from "@/components/product-listing";

export const metadata = {
  title: "Products",
  description: "Browse our furniture catalogue and view product details.",
};

export default function ProductsPage({ searchParams }) {
  return <ProductListing searchParams={searchParams} />;
}
