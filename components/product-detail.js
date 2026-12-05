"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import InterestedButton from "@/components/product/InterestedButton";
import { formatDimensions, formatPriceLabel } from "@/lib/format";

function variantLabel(variant, index) {
  const parts = [variant.color, formatDimensions(variant.size)].filter(Boolean);
  return parts.join(" - ") || `Option ${index + 1}`;
}

export default function ProductDetail({ product }) {
  const variants = useMemo(() => product.variants || [], [product.variants]);
  const [selection, setSelection] = useState(() => ({
    variantId: variants[0]?.id || null,
    imageIndex: 0,
  }));
  const { variantId, imageIndex } = selection;

  const variant = useMemo(
    () => variants.find((item) => item.id === variantId) || variants[0] || null,
    [variants, variantId]
  );

  const images = useMemo(() => {
    const source = variant?.images?.length ? variant.images : variants.flatMap((item) => item.images);
    const seen = new Set();
    return source.filter((image) => {
      if (!image?.url || seen.has(image.url)) return false;
      seen.add(image.url);
      return true;
    });
  }, [variant, variants]);

  const activeImage = images[imageIndex] || images[0] || null;
  const nameSku = variants.find(({ sku }) => sku && product.nameEn.endsWith(` ${sku}`))?.sku;
  const displayName = nameSku ? product.nameEn.slice(0, -nameSku.length).trimEnd() : product.nameEn;
  const isCoffeeTable = product.category?.slug === "coffee-tables";
  const specs = [
    ["Material", variant?.material || product.material],
    ["Dimensions", formatDimensions(variant?.size)],
    ["Colour", variant?.color],
    ["Catalogue", [product.catalogueSource, product.cataloguePage ? `Page ${product.cataloguePage}` : ""].filter(Boolean).join(" - ")],
  ].filter(([, value]) => value);

  return (
    <div className="mx-auto max-w-8xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="focus-ring rounded hover:text-brand-800">
              Home
            </Link>
          </li>
          {product.category ? (
            <>
              <li aria-hidden="true">/</li>
              <li>{product.category.name}</li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="text-brand-800">{displayName}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-4">
          <div className={`relative overflow-hidden rounded-3xl border border-brand-200 bg-white ${
            isCoffeeTable ? "aspect-[4/3] max-h-[440px]" : "aspect-square"
          }`}>
            {activeImage?.url ? (
              <Image
                src={activeImage.url}
                alt={`${displayName}${variant?.color ? ` in ${variant.color}` : ""}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={isCoffeeTable ? "object-contain p-4 sm:p-6" : "object-cover"}
              />
            ) : (
              <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">
                Product images coming soon
              </div>
            )}
          </div>

          {images.length > 1 ? (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              {images.slice(0, 10).map((image, index) => (
                <button
                  key={`${image.url}-${index}`}
                  type="button"
                  onClick={() =>
                    setSelection((current) => ({ ...current, imageIndex: index }))
                  }
                  className={`focus-ring relative aspect-square overflow-hidden rounded-xl border bg-white transition ${
                    index === imageIndex
                      ? "border-brand-500 ring-2 ring-brand-200"
                      : "border-brand-200 hover:border-brand-400"
                  }`}
                  aria-label={`View image ${index + 1} of ${images.length}`}
                  aria-pressed={index === imageIndex}
                >
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="140px"
                    className={isCoffeeTable ? "object-contain p-1" : "object-cover"}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-700">
            {product.category?.name || "Furniture"}
          </p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-brand-900 sm:text-4xl">
            {displayName}
          </h1>
          {product.nameZh ? <p className="mt-2 text-lg text-muted">{product.nameZh}</p> : null}

          <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
            <p className="font-display text-2xl text-brand-900">
              {formatPriceLabel(variant?.price)}
            </p>
            {variants.length > 1 ? (
              <p className="pb-1 text-sm text-muted">selected variant</p>
            ) : null}
          </div>

          {product.description ? (
            <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-muted">
              {product.description}
            </p>
          ) : null}

          {variants.length > 1 ? (
            <div className="mt-8">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-sm font-semibold text-brand-900">Choose a variant</h2>
                <span className="text-xs text-muted">{variants.length} options</span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {variants.map((item, index) => {
                  const selected = item.id === variant?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelection({ variantId: item.id, imageIndex: 0 })}
                      aria-pressed={selected}
                      className={`focus-ring rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-brand-500 bg-brand-100/70"
                          : "border-brand-200 bg-white hover:border-brand-400"
                      }`}
                    >
                      <span className="block text-sm font-medium text-brand-900">{variantLabel(item, index)}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {formatPriceLabel(item.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="mt-8 rounded-2xl border border-brand-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-900">Specifications</h2>
            <dl className="mt-4 divide-y divide-brand-100 text-sm">
              {specs.map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-6 py-3 first:pt-0 last:pb-0">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium text-brand-800">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-8 space-y-3">
            <InterestedButton
              product={{ id: product.id, nameEn: product.nameEn, displayName, slug: product.slug }}
              variant={{ sku: variant?.sku }}
              size="lg"
            />
            <p className="text-center text-xs leading-relaxed text-muted sm:text-left">
              Your message opens in WhatsApp with the selected product and page link filled in.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
