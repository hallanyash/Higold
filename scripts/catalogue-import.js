import { spawnSync } from "node:child_process";
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pilotImportSchema, zodErrors } from "../lib/validators.js";
import { readCataloguePdf } from "./catalogue-pdf.js";

const help = `Usage:
  npm run catalogue -- extract <catalogue.pdf> <new-review-dir>
  npm run catalogue -- prepare <reviewed.csv> <image-dir> <new-batch-dir>
  npm run catalogue -- combine <new-batch-dir> <batch-dir> <batch-dir> [...]
  npm run catalogue -- validate <batch-dir>
  npm run catalogue -- import <batch-dir> --apply`;

const headings = [
  "slug", "name", "category", "categoryName", "sku", "supplierModel", "nameZh",
  "description", "productMaterial", "material", "color", "catalogueSource", "cataloguePage",
  "length", "width", "height", "minLength", "minWidth", "minHeight",
  "maxLength", "maxWidth", "maxHeight", "price", "imageFile", "imageUrl", "imagePublicId",
];

async function writeJson(path, value) {
  await writeFile(path, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
}

async function extract(pdfFile, out) {
  if (extname(pdfFile).toLowerCase() !== ".pdf") throw new Error("Expected a PDF file.");
  const pdf = readCataloguePdf(await readFile(pdfFile));
  const images = new Map();
  const pages = pdf.pages.map(({ text, jpegs }, index) => ({
    page: index + 1,
    text,
    photos: jpegs.flatMap((id) => {
      const bytes = pdf.bytes(id);
      if (bytes.length < 3 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return [];
      const name = `pdf-image-${id}.jpg`;
      images.set(name, bytes);
      return [name];
    }),
  }));

  await mkdir(out);
  await mkdir(join(out, "images"));
  for (const [name, bytes] of images) {
    await writeFile(join(out, "images", name), bytes, { flag: "wx" });
  }
  await writeJson(join(out, "review.json"), { source: basename(pdfFile), pages });
  await writeFile(join(out, "review-notes.txt"), pages.map(({ page, text, photos }) =>
    `Page ${page}\nImages: ${photos.join(", ") || "(none)"}\n${text || "(no readable text layer)"}`
  ).join("\n\n"), { flag: "wx" });
  await writeFile(join(out, "products.csv"), headings.join(",") + "\n", { flag: "wx" });
  console.log(`Extracted ${images.size} embedded JPEGs across ${pages.length} pages. Review the text and images before mapping products in products.csv.`);
}

function readCsv(source) {
  const csv = source.replace(/^\uFEFF/, "");
  const field = /("(?:[^"]|"")*"|[^",\r\n]*)(,|\r\n|\n|\r|$)/gy;
  const rows = [];
  let values = [];
  while (field.lastIndex < csv.length) {
    const offset = field.lastIndex;
    const match = field.exec(csv);
    if (!match) throw new Error(`Malformed CSV near character ${offset + 1}.`);
    const [, cell, separator] = match;
    values.push((cell.startsWith('"') ? cell.slice(1, -1).replace(/""/g, '"') : cell).trim());
    if (separator !== ",") {
      rows.push(values);
      values = [];
    }
  }
  if (values.length) rows.push([...values, ""]);

  const [columns, ...records] = rows;
  if (!columns || new Set(columns).size !== columns.length) throw new Error("Expected a CSV header with unique columns.");
  if (columns.some((column) => !headings.includes(column))) throw new Error("CSV contains an unknown column. Use the supplied template headings.");
  for (const key of ["slug", "name", "category", "sku"]) {
    if (!columns.includes(key)) throw new Error(`Missing CSV column: ${key}.`);
  }
  return records.flatMap((values, index) => {
    if (!values.some(Boolean)) return [];
    if (values.length !== columns.length) throw new Error(`CSV record ${index + 2} has the wrong number of fields.`);
    return [{ record: index + 2, ...Object.fromEntries(columns.map((key, column) => [key, values[column]])) }];
  });
}

function numeric(row, key) {
  const value = row[key];
  if (!value) return undefined;
  if (!/^\d+(?:\.\d+)?$/.test(value)) throw new Error(`Record ${row.record}: ${key} must be a nonnegative number.`);
  return Number(value);
}

function dimensions(row) {
  const size = {};
  for (const [label, key] of [["Length", "l"], ["Width", "w"], ["Height", "h"]]) {
    const exact = numeric(row, label.toLowerCase());
    const min = numeric(row, `min${label}`);
    const max = numeric(row, `max${label}`);
    if ((min !== undefined && max !== undefined && min > max)
      || (exact !== undefined && (min !== undefined || max !== undefined))) {
      throw new Error(`Record ${row.record}: use an exact ${label.toLowerCase()} or a valid range.`);
    }
    if (exact !== undefined) size[key] = exact;
    if (min !== undefined) (size.min ??= {})[key] = min;
    if (max !== undefined) (size.max ??= {})[key] = max;
  }
  return size;
}

function addProductFields(product, fields, record) {
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === "") continue;
    if (product[key] !== undefined && product[key] !== value) {
      throw new Error(`Record ${record}: ${key} conflicts with an earlier row for ${product.slug}.`);
    }
    product[key] = value;
  }
}

async function prepare(csvFile, imagesDir, out) {
  const rows = readCsv(await readFile(csvFile, "utf8"));
  const products = new Map();
  const categories = new Map();
  const localImages = new Map();
  const skus = new Set();
  for (const row of rows) {
    const { slug, name, category, sku, imageFile, imageUrl } = row;
    if (![slug, name, category, sku].every(Boolean)) throw new Error(`Record ${row.record}: slug, name, category and SKU are required.`);
    if (skus.has(sku.toLowerCase())) throw new Error(`Record ${row.record}: duplicate SKU ${sku}.`);
    skus.add(sku.toLowerCase());
    if (Boolean(imageFile) === Boolean(imageUrl)) throw new Error(`Record ${row.record}: supply either imageFile or imageUrl.`);

    if (imageFile) {
      if (!/^[a-z\d_-]+$/i.test(sku) || /[\\/:]/.test(imageFile) || !/\.jpe?g$/i.test(imageFile)) {
        throw new Error(`Record ${row.record}: use a filename ending in .jpg or .jpeg and a file-safe SKU.`);
      }
      const path = resolve(imagesDir, imageFile);
      const file = await stat(path).catch(() => null);
      if (!file?.isFile() || file.size < 3 || file.size > 10_000_000) {
        throw new Error(`Record ${row.record}: missing JPEG or file exceeds 10 MB: ${imageFile}.`);
      }
      const bytes = await readFile(path);
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
        throw new Error(`Record ${row.record}: ${imageFile} is not a JPEG.`);
      }
      localImages.set(sku, path);
    }

    if (row.categoryName) {
      const previous = categories.get(category);
      if (previous && previous.name !== row.categoryName) throw new Error(`Record ${row.record}: conflicting name for category ${category}.`);
      categories.set(category, { slug: category, name: row.categoryName });
    }

    const product = products.get(slug) ?? { slug, variants: [] };
    addProductFields(product, {
      nameEn: name, category, nameZh: row.nameZh, description: row.description,
      material: row.productMaterial, catalogueSource: row.catalogueSource,
    }, row.record);
    const page = numeric(row, "cataloguePage");
    if (page !== undefined) product.cataloguePage = Math.min(product.cataloguePage ?? page, page);
    product.variants.push({
      sku, supplierModel: row.supplierModel, color: row.color, material: row.material,
      size: dimensions(row), price: numeric(row, "price"),
      images: imageUrl ? [{ url: imageUrl, publicId: row.imagePublicId }] : [],
    });
    products.set(slug, product);
  }

  const parsed = pilotImportSchema.safeParse({ categories: [...categories.values()], products: [...products.values()] });
  if (!parsed.success) {
    throw new Error(zodErrors(parsed.error).map(({ field, message }) => `${field}: ${message}`).join("\n"));
  }

  await mkdir(out);
  await mkdir(join(out, "images"));
  for (const [sku, path] of localImages) await copyFile(path, join(out, "images", `${sku}.jpg`));
  await writeJson(join(out, "catalogue.json"), parsed.data);
  console.log(`Prepared ${products.size} products, ${skus.size} variants and ${localImages.size} local images in ${out}.`);
}

async function requirePreparedBatches(directories) {
  const missing = [];
  for (const directory of directories) {
    const manifest = join(directory, "catalogue.json");
    try {
      if (!(await stat(manifest)).isFile()) missing.push(manifest);
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "ENOTDIR") throw error;
      missing.push(manifest);
    }
  }
  if (missing.length) {
    throw new Error([
      "Missing prepared catalogue batch files:",
      ...missing.map((path) => `  ${path}`),
      "Use catalogue prepare with a reviewed CSV and its photos, or combine existing prepared batches to create this folder.",
    ].join("\n"));
  }
}

async function combine(out, batchDirs) {
  await requirePreparedBatches(batchDirs);
  const categories = new Map();
  const products = new Map();
  const skus = new Set();
  const images = new Map();

  for (const directory of batchDirs) {
    if (runImporter(directory, true) !== 0) throw new Error(`Batch validation failed: ${directory}`);
    const batch = pilotImportSchema.parse(JSON.parse(await readFile(join(directory, "catalogue.json"), "utf8")));
    for (const category of batch.categories) {
      const previous = categories.get(category.slug);
      if (previous && previous.name !== category.name) throw new Error(`Conflicting names for category ${category.slug}.`);
      if (!previous) categories.set(category.slug, category);
    }
    for (const product of batch.products) {
      if (products.has(product.slug)) {
        throw new Error(`Product slug ${product.slug} appears in more than one batch. Review its variants in a single batch.`);
      }
      products.set(product.slug, product);
      for (const variant of product.variants) {
        const key = variant.sku.toLowerCase();
        if (skus.has(key)) throw new Error(`Variant SKU ${variant.sku} appears in more than one batch.`);
        skus.add(key);
        if (!variant.images.length) images.set(variant.sku, join(directory, "images", `${variant.sku}.jpg`));
      }
    }
  }

  await mkdir(out);
  await mkdir(join(out, "images"));
  for (const [sku, path] of images) await copyFile(path, join(out, "images", `${sku}.jpg`));
  await writeJson(join(out, "catalogue.json"), {
    categories: [...categories.values()],
    products: [...products.values()],
  });
  console.log(`Combined ${batchDirs.length} catalogues into ${out}: ${products.size} products, ${skus.size} variants and ${images.size} local images.`);
}

function runImporter(batchDir, validationOnly) {
  const importer = fileURLToPath(new URL("./import-pilot.js", import.meta.url));
  const args = [importer, join(batchDir, "catalogue.json"), join(batchDir, "images")];
  if (validationOnly) args.push("--validate-only");
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === "extract" && args.length === 2) await extract(...args);
  else if (command === "prepare" && args.length === 3) await prepare(...args);
  else if (command === "combine" && args.length >= 3) await combine(args[0], args.slice(1));
  else if ((command === "validate" && args.length === 1)
    || (command === "import" && args.length === 2 && args[1] === "--apply")) {
    await requirePreparedBatches([args[0]]);
    process.exitCode = runImporter(args[0], command === "validate");
  }
  else if (!command || command === "--help") console.log(help);
  else throw new Error(help);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
