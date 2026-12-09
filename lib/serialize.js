const DIMENSION_KEYS = ["l", "w", "h"];

function serialiseImage(image) {
  if (!image?.url) return null;
  return { url: image.url, publicId: image.publicId || "" };
}

function serialiseDimension(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

function serialiseRange(range) {
  if (!range) return null;

  const dimensions = {};
  let hasDimensions = false;

  for (const key of DIMENSION_KEYS) {
    const value = serialiseDimension(range[key]);
    dimensions[key] = value;
    if (value !== null) hasDimensions = true;
  }

  return hasDimensions ? dimensions : null;
}

function serialiseSize(size) {
  if (!size) {
    return {
      l: null,
      w: null,
      h: null,
      min: null,
      max: null,
    };
  }

  return {
    l: serialiseDimension(size.l),
    w: serialiseDimension(size.w),
    h: serialiseDimension(size.h),
    min: serialiseRange(size.min),
    max: serialiseRange(size.max),
  };
}

function serialisePrice(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function serialiseVariant(variant) {
  return {
    id: String(variant._id),
    sku: variant.sku,
    color: variant.color || "",
    material: variant.material || "",
    size: serialiseSize(variant.size),
    price: serialisePrice(variant.price),
    images: (variant.images || []).map(serialiseImage).filter(Boolean),
  };
}

export function serialiseCategory(category) {
  if (!category || !category.name) return null;
  return {
    id: String(category._id),
    name: category.name,
    slug: category.slug,
  };
}

export function serialiseProduct(product, variants = []) {
  return {
    id: String(product._id),
    nameEn: product.nameEn,
    nameZh: product.nameZh || "",
    slug: product.slug,
    description: product.description || "",
    material: product.material || "",
    catalogueSource: product.catalogueSource || "",
    cataloguePage: product.cataloguePage ?? null,
    category: serialiseCategory(product.category),
    variants: variants.map(serialiseVariant),
  };
}

export function serialiseProductCard(product, variant, variants) {
  const images = new Map();
  for (const item of [variant, ...variants.filter((item) => item !== variant)]) {
    for (const image of item?.images || []) {
      if (!image.url || images.has(image.url)) continue;
      images.set(image.url, { url: image.url, blurDataURL: image.blurDataURL });
      if (images.size === 2) break;
    }
    if (images.size === 2) break;
  }
  return {
    id: String(product._id),
    nameEn: product.nameEn,
    nameZh: product.nameZh || "",
    slug: product.slug,
    material: variant?.material || product.material || "",
    category: serialiseCategory(product.category)?.name || "",
    categorySlug: product.category?.slug || "",
    sku: variant?.sku || "",
    images: [...images.values()],
    variantCount: variants.length,
    isNew: product.isNew === true,
    isFeatured: product.isFeatured === true,
    price: variant ? serialisePrice(variant.price) : null,
  };
}
