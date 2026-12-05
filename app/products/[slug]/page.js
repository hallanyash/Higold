import { notFound } from "next/navigation";
import ProductDetail from "@/components/product-detail";
import { getProductBySlug } from "@/lib/products";
import { cloudinaryImage } from "@/lib/images";
import { currencyCode } from "@/lib/format";
import { site } from "@/config/site";

export const revalidate = 300;
export const dynamicParams = true;

function truncate(text, length = 160) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= length) return clean;
  return `${clean.slice(0, length - 1).trimEnd()}...`;
}

function uniqueImages(product) {
  const seen = new Set();
  const urls = [];
  for (const variant of product.variants) {
    for (const image of variant.images) {
      if (!image?.url || seen.has(image.url)) continue;
      seen.add(image.url);
      urls.push(image.url);
    }
  }
  return urls;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found",
      robots: { index: false, follow: false },
    };
  }

  const description = truncate(
    product.description ||
      `${product.nameEn}${product.nameZh ? ` (${product.nameZh})` : ""} from the ${site.name} catalogue.`
  );
  const image = uniqueImages(product)[0];

  return {
    title: product.nameZh ? `${product.nameEn} - ${product.nameZh}` : product.nameEn,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.nameEn,
      description,
      url: `/products/${product.slug}`,
      images: image ? [{ url: cloudinaryImage(image, 1200), width: 1200 }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: product.nameEn,
      description,
      images: image ? [cloudinaryImage(image, 1200)] : [],
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const images = uniqueImages(product).map((url) => cloudinaryImage(url, 1200));
  const prices = product.variants
    .map((variant) => variant.price)
    .filter((price) => price !== null && Number.isFinite(Number(price)))
    .map(Number);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.nameEn,
    alternateName: product.nameZh || undefined,
    description: product.description || undefined,
    sku: product.variants[0]?.sku,
    material: product.material || undefined,
    category: product.category?.name || undefined,
    image: images.length ? images : undefined,
    brand: { "@type": "Brand", name: site.name },
    offers:
      prices.length > 0
        ? {
            "@type": "AggregateOffer",
            priceCurrency: currencyCode(),
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: prices.length,
            availability: "https://schema.org/InStock",
          }
        : undefined,
  };

  const jsonLdString = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />
      <ProductDetail product={product} />
    </>
  );
}
