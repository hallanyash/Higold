import { cache } from "react";
import { unstable_cache } from "next/cache";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Variant from "@/models/Variant";
import { productCategories } from "@/config/product-categories";
import { serialiseProduct, serialiseProductCard } from "@/lib/serialize";

// Keep the original bedside and dressing table import off the storefront.
export const publishedProducts = {
  catalogueSource: { $ne: "Bedside and dressing table collection" },
};

export async function countPublishedProducts() {
  await connectDB();
  return Product.countDocuments(publishedProducts);
}

export const getSearchSuggestionProducts = unstable_cache(async () => {
  await connectDB();
  const products = await Product.find(publishedProducts)
    .select("nameEn slug category material tags")
    .populate("category", "name slug")
    .sort({ nameEn: 1, _id: 1 })
    .lean();
  const variants = await Variant.find({ product: { $in: products.map(({ _id }) => _id) } })
    .select("product sku material images.url")
    .sort({ _id: 1 })
    .lean();

  const byProduct = new Map();
  for (const { product, sku, material, images } of variants) {
    const key = String(product);
    const record = byProduct.get(key) ?? { skus: [], materials: new Set(), image: "" };
    record.skus.push(sku);
    if (material) record.materials.add(material);
    record.image ||= images?.[0]?.url || "";
    byProduct.set(key, record);
  }

  return products.map(({ _id, nameEn, slug, category, material, tags }) => {
    const variant = byProduct.get(String(_id));
    return {
      slug,
      name: nameEn,
      category: category?.name || "",
      material: [material, ...(variant?.materials ?? [])].filter(Boolean).join(" "),
      sku: category?.slug === "sofas" ? "" : variant?.skus.join(" ") || "",
      tags: Array.isArray(tags) ? tags : [],
      image: variant?.image || "",
    };
  });
}, ["search-suggestion-products"], { revalidate: 600 });

export async function getPublishedProductSitemapEntries() {
  await connectDB();
  return Product.find(publishedProducts)
    .select("slug category updatedAt -_id")
    .populate("category", "slug -_id")
    .sort({ slug: 1 })
    .lean();
}

function priceValue(variant) {
  return variant?.price === null || variant?.price === undefined
    ? Number.POSITIVE_INFINITY
    : Number(variant.price);
}

function compareVariants(a, b) {
  const aPrice = priceValue(a);
  const bPrice = priceValue(b);
  if (aPrice !== bPrice) return aPrice - bPrice;
  return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
}

function variantScore(variant) {
  const hasImage = variant?.images?.length ? 2 : 0;
  const hasPrice = Number.isFinite(priceValue(variant)) ? 1 : 0;
  return hasImage + hasPrice;
}

export const getProductBySlug = cache(async (slug) => {
  const cleanSlug = String(slug || "").trim().toLowerCase();
  if (!cleanSlug) return null;

  await connectDB();

  const product = await Product.findOne({ ...publishedProducts, slug: cleanSlug })
    .select("nameEn nameZh slug description material catalogueSource cataloguePage category")
    .populate("category", "name slug")
    .lean();

  if (!product) return null;

  const variants = await Variant.find({ product: product._id })
    .select("product sku color material size price images")
    .sort({ price: 1, createdAt: 1 })
    .lean();

  variants.sort(compareVariants);

  return serialiseProduct(product, variants);
});

export async function getNewProducts(limit = 8) {
  await connectDB();

  const products = await Product.find(publishedProducts)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("category", "name slug")
    .select("nameEn nameZh slug material category createdAt isNew isFeatured")
    .lean();

  return getProductCards(products);
}

export async function getFeaturedProducts(limit = 8) {
  await connectDB();
  const query = (filter, size) => Product.find({ ...publishedProducts, ...filter })
    .sort({ isFeatured: -1, createdAt: -1, _id: -1 })
    .limit(size)
    .populate("category", "name slug")
    .select("nameEn nameZh slug material category isNew isFeatured")
    .lean();

  const categoryIds = new Map((await Category.find().select("slug").lean())
    .map(({ _id, slug }) => [slug, _id]));
  const groups = productCategories.map(({ slug, children }) =>
    [slug, ...children.map((child) => child.slug)].map((key) => categoryIds.get(key)).filter(Boolean)
  ).filter((ids) => ids.length);
  const selections = await Promise.all(groups.map((ids) => query({ category: { $in: ids } }, limit)));
  const featured = [];

  // Take one product from each room before taking another from any room.
  for (let index = 0; index < limit && featured.length < limit; index += 1) {
    for (const selection of selections) {
      if (selection[index]) featured.push(selection[index]);
      if (featured.length === limit) break;
    }
  }
  if (featured.length < limit) {
    featured.push(...await query({ _id: { $nin: featured.map(({ _id }) => _id) } }, limit - featured.length));
  }

  return getProductCards(featured);
}

function escapeSearch(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getSearchFilter(query) {
  const escaped = escapeSearch(query);
  const match = new RegExp(escaped, "i");
  const matchedGroupSlugs = productCategories
    .filter(({ name, slug }) => match.test(name) || match.test(slug))
    .flatMap(({ slug, children }) => [slug, ...children.map((child) => child.slug)]);

  const [categoryIds, variantProductIds] = await Promise.all([
    Category.distinct("_id", {
      $or: [{ name: match }, { slug: match }, { slug: { $in: matchedGroupSlugs } }],
    }),
    Variant.distinct("product", { $or: [{ sku: match }, { material: match }] }),
  ]);

  return {
    $or: [
      { nameEn: match },
      { nameZh: match },
      { material: match },
      { category: { $in: categoryIds } },
      { _id: { $in: variantProductIds } },
    ],
  };
}

async function getMixedCataloguePage(filter, offset, pageSize) {
  const products = await Product.aggregate([
    { $match: filter },
    { $project: { nameEn: 1, nameZh: 1, slug: 1, material: 1, category: 1, isNew: 1, isFeatured: 1 } },
    // Number each category's products before interleaving them across the catalogue.
    {
      $setWindowFields: {
        partitionBy: "$category",
        sortBy: { nameEn: 1, _id: 1 },
        output: {
          categoryPosition: { $sum: 1, window: { documents: ["unbounded", "current"] } },
        },
      },
    },
    { $sort: { categoryPosition: 1, category: 1, _id: 1 } },
    { $skip: offset },
    { $limit: pageSize },
    { $unset: "categoryPosition" },
  ]);

  return Product.populate(products, { path: "category", select: "name slug" });
}

export async function getProductPage(requestedPage, pageSize, categorySlugs = [], query = "") {
  await connectDB();
  const filter = { ...publishedProducts };
  if (categorySlugs.length) {
    filter.category = { $in: await Category.distinct("_id", { slug: { $in: categorySlugs } }) };
  }
  if (query) Object.assign(filter, await getSearchFilter(query));

  const total = await Product.countDocuments(filter);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const offset = (page - 1) * pageSize;
  const products = categorySlugs.length || query
    ? await Product.find(filter)
        .sort({ nameEn: 1, _id: 1 })
        .skip(offset)
        .limit(pageSize)
        .populate("category", "name slug")
        .select("nameEn nameZh slug material category isNew isFeatured")
        .lean()
    : await getMixedCataloguePage(filter, offset, pageSize);

  return { products: await getProductCards(products), page, pageCount, total };
}

async function getProductCards(products) {
  if (!products.length) return [];

  const variants = await Variant.find({ product: { $in: products.map((p) => p._id) } })
    .select("product sku color material size price images")
    .sort({ price: 1 })
    .lean();

  const variantsByProduct = new Map();
  for (const variant of variants) {
    const key = String(variant.product);
    const group = variantsByProduct.get(key) ?? [];
    group.push(variant);
    variantsByProduct.set(key, group);
  }

  return products.map((product) => {
    const group = variantsByProduct.get(String(product._id)) ?? [];
    const selected = group.reduce((best, variant) =>
      !best || variantScore(variant) > variantScore(best) ? variant : best, null);
    return serialiseProductCard(product, selected, group);
  });
}

export async function getCategories(limit = 12) {
  await connectDB();
  const categories = await Category.find({})
    .sort({ order: 1, name: 1 })
    .limit(limit)
    .lean();

  return categories.map((category) => ({
    id: String(category._id),
    name: category.name,
    slug: category.slug,
  }));
}
