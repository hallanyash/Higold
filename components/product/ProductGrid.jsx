import Link from "next/link";
import ProductCard from "./ProductCard";

export const productGridClass = "grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4";

export default function ProductGrid({ products }) {
  if (!products.length) {
    return (
      <div className="rounded-2xl border border-card-border bg-white px-4 py-10 text-center">
        <p className="font-semibold text-brand-navy">No products found</p>
        <Link href="/products" className="focus-ring mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white hover:bg-brand-800">
          Browse all products
        </Link>
      </div>
    );
  }

  return (
    <div className={productGridClass}>
      {products.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 4} />)}
    </div>
  );
}
