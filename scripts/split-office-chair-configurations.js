import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../lib/db.js";
import Product from "../models/Product.js";
import Variant from "../models/Variant.js";

const source = "Fangsheng Office Chair Catalogue";
// Each row is a photo-verified configuration. The first one keeps the old slug.
const groups = {
  "001": { "High Back": [1], "Mid Back": [2], Visitor: [3] },
  "002": { "Mid Back": [1, 3], Visitor: [2, 4], "High Back": [5] },
  "003": { "Mid Back": [1, 4], "High Back": [2, 6], Visitor: [3, 5] },
  "018": { "Mid Back": [1], Visitor: [2], "High Back": [3] },
  "019": { "High Back": [1], "Mid Back": [2], Visitor: [3] },
  "089": { "High Back": [1], "Mid Back": [2], Visitor: [3] },
  "090": { "High Back": [1], "Mid Back": [2, 4], Visitor: [3, 5] },
  "091": { "Mid Back": [1], Visitor: [2], "High Back": [3] },
};

const plan = Object.entries(groups).map(([number, configurations]) => {
  const slug = `oc-${number}`;
  return {
    slug,
    listings: Object.entries(configurations).map(([type, numbers], index) => ({
      slug: index === 0 ? slug : `${slug}-${type.toLowerCase().replaceAll(" ", "-")}`,
      nameEn: `Office Chair ${number} – ${type}`,
      skus: numbers.map((value) => `OC-${number}-${String(value).padStart(2, "0")}`),
    })),
  };
});

async function splitListings(session) {
  for (const { slug, listings } of plan) {
    const original = await Product.findOne({ slug, catalogueSource: source }).session(session).lean();
    if (!original) throw new Error(`Expected office listing ${slug} was not found.`);

    const targets = await Product.find({ slug: { $in: listings.slice(1).map((item) => item.slug) } }).session(session).lean();
    const allowedOwners = new Set([original, ...targets].map(({ _id }) => String(_id)));
    const skus = new Set(listings.flatMap((item) => item.skus));
    const variants = await Variant.find({ $or: [{ product: { $in: [...allowedOwners] } }, { sku: { $in: [...skus] } }] })
      .select("sku product").session(session).lean();
    if (
      targets.some((target) => target.catalogueSource !== source || String(target.category) !== String(original.category))
      || variants.length !== skus.size
      || variants.some((variant) => !skus.has(variant.sku) || !allowedOwners.has(String(variant.product)))
    ) {
      throw new Error(`Unexpected variant ownership or configuration for ${slug}.`);
    }

    const { nameZh, category, description, material, catalogueSource, cataloguePage } = original;
    for (const listing of listings) {
      const target = await Product.findOneAndUpdate(
        { slug: listing.slug },
        {
          $set: { nameEn: listing.nameEn },
          $setOnInsert: { nameZh, category, description, material, catalogueSource, cataloguePage },
        },
        { upsert: true, returnDocument: "after", runValidators: true, session },
      );
      await Variant.updateMany({ sku: { $in: listing.skus } }, { $set: { product: target._id } }, { session });
    }
  }
}

const command = process.argv.slice(2);
try {
  if (command.length === 0) {
    for (const group of plan) {
      for (const listing of group.listings) console.log(`${listing.slug} | ${listing.nameEn} | ${listing.skus.join(", ")}`);
    }
  } else if (command.length === 1 && command[0] === "--apply") {
    const database = await connectDB();
    await database.connection.transaction(splitListings);
    console.log("Separated eight office chair listings into 24 configurations. SKUs and image records retained.");
  } else {
    throw new Error("Usage: node scripts/split-office-chair-configurations.js [--apply]");
  }
} catch (error) {
  console.error("Office chair correction failed:", error.name, error.code ?? "");
  if (error.name === "Error") console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
