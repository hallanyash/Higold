import Link from "next/link";
import ProductCard from "./ProductCard";

export const productGridClass = "grid grid-cols-1 items-stretch gap-3 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4";

export const searchProductGridClass = "grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6";

export default function ProductGrid({ products, gridClass = productGridClass }) {
  if (!products.length) {
    return (
      <div className="showroom-panel px-4 py-10 text-center">
        <p className="font-semibold text-brand-navy">No products found</p>
        <Link href="/products" className="focus-ring showroom-action mt-4">
          Browse all products
        </Link>
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {products.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 4} />)}
    </div>
  );
}
