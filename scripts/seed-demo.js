import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../lib/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Variant from "../models/Variant.js";

function image(name) {
  return {
    url: `https://res.cloudinary.com/demo/image/upload/${name}.jpg`,
    publicId: `demo/${name}`,
  };
}

const categories = [
  { name: "Sofas", slug: "sofas", order: 1 },
  { name: "Chairs", slug: "chairs", order: 2 },
  { name: "Tables", slug: "tables", order: 3 },
  { name: "Beds", slug: "beds", order: 4 },
  { name: "Storage", slug: "storage", order: 5 },
];

const products = [
  {
    nameEn: "Aria 3-Seater Sofa",
    nameZh: "艾莉亚三人沙发",
    slug: "aria-3-seater-sofa",
    category: "sofas",
    material: "Performance fabric",
    catalogueSource: "Higold Living 2026",
    cataloguePage: 12,
    description:
      "A deep, low-profile sofa with feather-blend cushions and a solid hardwood frame. Designed for relaxed family living.",
    variants: [
      {
        sku: "HG-ARIA-3-GRY",
        supplierModel: "AR-300",
        color: "Graphite grey",
        material: "Performance fabric",
        size: { l: 2200, w: 950, h: 850 },
        price: 94500,
        images: [image("cld-sample"), image("cld-sample-2")],
      },
      {
        sku: "HG-ARIA-3-SND",
        supplierModel: "AR-300",
        color: "Sand beige",
        material: "Boucle",
        size: { l: 2200, w: 950, h: 850 },
        price: 98500,
        images: [image("cld-sample-3"), image("cld-sample-4")],
      },
    ],
  },
  {
    nameEn: "Nordic Lounge Chair",
    nameZh: "北欧休闲椅",
    slug: "nordic-lounge-chair",
    category: "chairs",
    material: "Oak and linen",
    catalogueSource: "Higold Living 2026",
    cataloguePage: 24,
    description:
      "A sculpted lounge chair with an exposed oak frame and a gently reclined seat. Light enough to move between rooms.",
    variants: [
      {
        sku: "HG-NORDIC-CHR-OAK",
        supplierModel: "NC-110",
        color: "Natural oak",
        material: "Oak and linen",
        size: { l: 720, w: 780, h: 840 },
        price: 32500,
        images: [image("cld-sample-5"), image("cld-sample")],
      },
      {
        sku: "HG-NORDIC-CHR-WAL",
        supplierModel: "NC-110",
        color: "Walnut",
        material: "Walnut and leather",
        size: { l: 720, w: 780, h: 840 },
        price: 36500,
        images: [image("cld-sample-2"), image("cld-sample-3")],
      },
    ],
  },
  {
    nameEn: "Marlow Extending Dining Table",
    nameZh: "马洛伸缩餐桌",
    slug: "marlow-extending-dining-table",
    category: "tables",
    material: "Solid oak",
    catalogueSource: "Higold Living 2026",
    cataloguePage: 36,
    description:
      "A solid oak dining table with a softly chamfered edge and a hand-finished matte surface. Extends to seat eight.",
    variants: [
      {
        sku: "HG-MARLOW-180",
        supplierModel: "MT-180",
        color: "Natural",
        material: "Solid oak",
        size: { l: 1800, w: 900, h: 760 },
        price: 78500,
        images: [image("cld-sample-4")],
      },
      {
        sku: "HG-MARLOW-220",
        supplierModel: "MT-220",
        color: "Natural",
        material: "Solid oak",
        size: {
          w: 1000,
          h: 760,
          min: { l: 1800 },
          max: { l: 2400 },
        },
        price: null,
        images: [image("cld-sample-5")],
      },
    ],
  },
  {
    nameEn: "Haven King Bed",
    nameZh: "港湾大床",
    slug: "haven-king-bed",
    category: "beds",
    material: "Engineered wood and fabric",
    catalogueSource: "Higold Living 2026",
    cataloguePage: 48,
    description:
      "An upholstered platform bed with a tall, padded headboard and a slatted base. Mattress sold separately.",
    variants: [
      {
        sku: "HG-HAVEN-K-OAT",
        supplierModel: "HB-500",
        color: "Oatmeal",
        material: "Fabric and engineered wood",
        size: { l: 2100, w: 1800, h: 1100 },
        price: 62000,
        images: [image("cld-sample-2")],
      },
    ],
  },
  {
    nameEn: "Linea Sideboard",
    nameZh: "利尼亚边柜",
    slug: "linea-sideboard",
    category: "storage",
    material: "Walnut veneer",
    catalogueSource: "Higold Living 2026",
    cataloguePage: 62,
    description:
      "A low sideboard with push-to-open doors, adjustable shelves and a cable cut-out for media use.",
    variants: [
      {
        sku: "HG-LINEA-SB-160",
        supplierModel: "LS-160",
        color: "Walnut",
        material: "Walnut veneer",
        size: { l: 1600, w: 450, h: 750 },
        price: 48500,
        images: [image("cld-sample")],
      },
      {
        sku: "HG-LINEA-SB-200",
        supplierModel: "LS-200",
        color: "Walnut",
        material: "Walnut veneer",
        size: { l: 2000, w: 450, h: 750 },
        price: 56500,
        images: [image("cld-sample-4")],
      },
    ],
  },
  {
    nameEn: "Siena Modular Sofa",
    nameZh: "锡耶纳模块沙发",
    slug: "siena-modular-sofa",
    category: "sofas",
    material: "Ivory boucle",
    catalogueSource: "Higold Living 2026",
    cataloguePage: 18,
    description:
      "A modular sofa that can be arranged as a three or four seater. Rounded boucle upholstery over a kiln-dried frame.",
    variants: [
      {
        sku: "HG-SIENA-MOD-3",
        supplierModel: "SM-3",
        color: "Ivory boucle",
        material: "Boucle",
        size: { l: 2600, w: 1000, h: 820 },
        price: 118000,
        images: [image("cld-sample-3"), image("cld-sample-5")],
      },
    ],
  },
];

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Add it to .env before seeding.");
    process.exit(1);
  }

  await connectDB();
  await Promise.all([Category.init(), Product.init(), Variant.init()]);

  const categoryIds = new Map();

  for (const category of categories) {
    const doc = await Category.findOneAndUpdate(
      { slug: category.slug },
      { $set: category },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryIds.set(category.slug, doc._id);
  }

  let productCount = 0;
  let variantCount = 0;

  for (const item of products) {
    const { variants, category, ...fields } = item;
    const categoryId = categoryIds.get(category);

    if (!categoryId) {
      throw new Error(`Unknown category "${category}" for product ${fields.slug}`);
    }

    const productDoc = await Product.findOneAndUpdate(
      { slug: fields.slug },
      { $set: { ...fields, category: categoryId } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    for (const variant of variants) {
      await Variant.findOneAndUpdate(
        { sku: variant.sku },
        { $set: { ...variant, product: productDoc._id } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      variantCount += 1;
    }

    productCount += 1;
  }

  console.log(
    `Demo seed complete: ${categoryIds.size} categories, ${productCount} products, ${variantCount} variants.`
  );
  console.log("Visit http://localhost:3000 to see the catalogue.");
}

seed()
  .catch((error) => {
    console.error("Demo seed failed:", error?.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
