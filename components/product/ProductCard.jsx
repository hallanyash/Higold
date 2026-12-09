import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { cloudinaryImage, IMAGE_SIZES } from "@/lib/images";
import { site } from "@/config/site";
import InterestedButton from "./InterestedButton";
import ProductCardImage from "./ProductCardImage";

export default function ProductCard({ product, priority = false }) {
  const name = product.sku && product.nameEn.endsWith(` ${product.sku}`)
    ? product.nameEn.slice(0, -product.sku.length).trimEnd()
    : product.nameEn;
  const category = product.category || "Furniture";
  const images = (product.images || []).slice(0, 2).map((image) => ({
    url: cloudinaryImage(image.url, IMAGE_SIZES.card),
  }));
  const meta = [product.material, product.variantCount > 1 ? `${product.variantCount} sizes` : ""]
    .filter(Boolean)
    .join(" · ");
  const price = formatPrice(product.price);
  const badge = product.isNew
    ? { text: "New", tone: "bg-brand-navy text-white" }
    : product.isFeatured ? { text: "Featured", tone: "bg-brand-accent text-brand-navy" } : null;

  return (
    <article className="group/card relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-card-border bg-white focus-within:ring-2 focus-within:ring-brand-navy focus-within:ring-offset-2 motion-safe:transition motion-safe:duration-200 motion-safe:ease-out [@media(hover:hover)]:hover:border-card-hover [@media(hover:hover)]:hover:shadow-[0_12px_30px_-12px_rgba(31,58,110,0.25)] [@media(hover:hover)]:motion-safe:hover:-translate-y-0.5">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-white p-4">
        <div className="relative h-full w-full min-w-0">
          <ProductCardImage primary={images[0]} secondary={images[1]} alt={`${name}, ${category}`} priority={priority} />
        </div>
        {badge && (
          <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-medium ${badge.tone}`}>{badge.text}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4 md:p-5">
        <p className="truncate text-xs font-medium text-card-label">{category}</p>
        <h3 className="mt-1 min-h-[2.75rem] text-sm font-semibold leading-snug text-brand-navy sm:text-base md:min-h-[2.9375rem] md:text-[17px]">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            <span className="line-clamp-2">{name}</span>
          </Link>
        </h3>
        {meta && <p className="hidden truncate text-[13px] text-card-meta md:block">{meta}</p>}
        <div className="mt-auto space-y-2 pt-3">
          {price && <p className="text-base font-semibold text-card-price">{price}</p>}
          {site.whatsappNumber && product.sku && (
            <InterestedButton
              product={{ id: product.id, nameEn: product.nameEn, displayName: name, slug: product.slug }}
              variant={{ sku: product.sku }}
              includeSku={product.categorySlug !== "sofas"}
            />
          )}
        </div>
      </div>
    </article>
  );
}
