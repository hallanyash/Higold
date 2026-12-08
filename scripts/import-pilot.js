import "dotenv/config";
import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import mongoose from "mongoose";
import connectDB from "../lib/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Variant from "../models/Variant.js";
import { pilotImportSchema, zodErrors } from "../lib/validators.js";
import cloudinary, { isCloudinaryConfigured } from "../lib/cloudinary.js";

const DEFAULT_FILE = "data/pilot-products.json";

function findDuplicates(values) {
  const seen = new Set();
  const duplicates = new Set();

  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }

  return [...duplicates];
}

function titleCase(value) {
  return String(value || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

async function loadFile(filePath) {
  let raw;
  try {
    raw = await readFile(filePath, "utf8");
  } catch {
    throw new Error(
      `Could not read ${filePath}. Copy examples/pilot-products.example.json to ${DEFAULT_FILE} first.`
    );
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error?.message || error}`);
  }
}

async function findLocalImages(products, imagesDir) {
  const pending = [];
  if (!imagesDir) return pending;

  for (const product of products) {
    for (const variant of product.variants) {
      if (variant.images.length) continue;
      if (!/^[a-z\d_-]+$/i.test(variant.sku)) {
        throw new Error(`Cannot use SKU as an image filename: ${variant.sku}`);
      }
      const imagePath = resolve(imagesDir, `${variant.sku}.jpg`);
      const file = await stat(imagePath).catch(() => null);
      if (!file?.isFile() || file.size < 1 || file.size > 10_000_000) {
        throw new Error(`Expected a JPEG under 10 MB at ${imagePath}`);
      }
      const assetName = variant.imageRevision ? `${variant.sku}-${variant.imageRevision}` : variant.sku;
      pending.push({ imagePath, variant, publicId: `catalogue/${product.slug}/${assetName}` });
    }
  }
  return pending;
}

async function checkSkuOwnership(products) {
  const intendedProduct = new Map(products.flatMap(({ slug, variants }) =>
    variants.map(({ sku }) => [sku, slug])
  ));
  const existing = await Variant.find({ sku: { $in: [...intendedProduct.keys()] } })
    .select("sku product")
    .populate("product", "slug")
    .lean();
  const conflict = existing.find(({ sku, product }) => intendedProduct.get(sku) !== product?.slug);
  if (conflict) throw new Error(`SKU ${conflict.sku} already belongs to a different product. Review the batch before importing.`);
}

async function importPilot(filePath, imagesDir, validateOnly) {
  const parsed = pilotImportSchema.safeParse(await loadFile(filePath));
  if (!parsed.success) {
    console.error("Pilot file validation failed:");
    for (const issue of zodErrors(parsed.error)) {
      console.error(`- ${issue.field}: ${issue.message}`);
    }
    process.exitCode = 1;
    return;
  }

  const { categories, products } = parsed.data;

  const duplicateSlugs = findDuplicates(products.map((product) => product.slug));
  const duplicateSkus = findDuplicates(
    products.flatMap((product) => product.variants.map((variant) => variant.sku))
  );

  if (duplicateSlugs.length || duplicateSkus.length) {
    if (duplicateSlugs.length) {
      console.error(`Duplicate product slugs: ${duplicateSlugs.join(", ")}`);
    }
    if (duplicateSkus.length) {
      console.error(`Duplicate variant SKUs: ${duplicateSkus.join(", ")}`);
    }
    process.exitCode = 1;
    return;
  }

  const localImages = await findLocalImages(products, imagesDir);
  if (validateOnly) {
    const variantCount = products.reduce((total, product) => total + product.variants.length, 0);
    console.log(`Validated ${products.length} products, ${variantCount} variants and ${localImages.length} local images.`);
    return;
  }

  if (localImages.length && !isCloudinaryConfigured()) {
    throw new Error("Set the Cloudinary cloud name, API key and API secret in .env before uploading.");
  }

  await connectDB();
  await Promise.all([Category.init(), Product.init(), Variant.init()]);
  await checkSkuOwnership(products);

  for (const { imagePath, variant, publicId } of localImages) {
    const image = await cloudinary.uploader.upload(imagePath, {
      public_id: publicId,
      resource_type: "image",
      overwrite: false,
    });
    variant.images = [{ url: image.secure_url, publicId: image.public_id }];
    console.log(`Prepared image for ${variant.sku}`);
  }

  const categoryIds = new Map();

  for (const category of categories) {
    const doc = await Category.findOneAndUpdate(
      { slug: category.slug },
      { $set: category },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryIds.set(category.slug, doc._id);
  }

  for (const product of products) {
    const categorySlug = product.category;

    if (!categoryIds.has(categorySlug)) {
      const doc = await Category.findOneAndUpdate(
        { slug: categorySlug },
        { $setOnInsert: { name: titleCase(categorySlug), slug: categorySlug, order: 0 } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      categoryIds.set(categorySlug, doc._id);
    }
  }

  let productCount = 0;
  let variantCount = 0;

  for (const product of products) {
    const { variants, category, ...fields } = product;
    const categoryId = categoryIds.get(category);

    const productDoc = await Product.findOneAndUpdate(
      { slug: fields.slug },
      {
        $set: {
          ...fields,
          cataloguePage: fields.cataloguePage ?? null,
          category: categoryId,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    for (const variant of variants) {
      const { sku, supplierModel, color, material, size, price, images } = variant;

      await Variant.findOneAndUpdate(
        { sku, product: productDoc._id },
        {
          $set: {
            sku,
            supplierModel: supplierModel || "",
            color: color || "",
            material: material || "",
            size: size || {},
            price: price ?? null,
            images: images.map((image) => ({
              url: image.url,
              publicId: image.publicId || "",
            })),
            product: productDoc._id,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      variantCount += 1;
    }

    productCount += 1;
  }

  console.log(
    `Pilot import complete: ${categoryIds.size} categories, ${productCount} products, ${variantCount} variants.`
  );
  console.log(`Source: ${filePath}`);
}

const args = process.argv.slice(2);
const validateOnly = args.includes("--validate-only");
const [filePath = DEFAULT_FILE, imagesDir] = args.filter((arg) => arg !== "--validate-only");

importPilot(filePath, imagesDir, validateOnly)
  .catch((error) => {
    console.error(`Pilot import failed: ${error?.message || error}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
