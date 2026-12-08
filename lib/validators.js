import { z } from "zod";

const MAX_DIMENSION_MM = 100_000;
const MAX_PRICE = 1_000_000_000;

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const leadSchema = z.object({
  productId: objectIdSchema,
  sku: z.string().trim().min(1).max(120),
  page: z.string().trim().min(1).max(500),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().pipe(z.union([z.literal(""), z.email().max(200)])).optional(),
  phone: z.string().trim().max(30).regex(/^[+\d\s().-]*\d[+\d\s().-]*$/),
  message: z.string().trim().max(2000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(8).max(200),
});

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(220)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only");

const optionalText = (max) => z.string().trim().max(max).optional().default("");

const dimensionSchema = z.number().nonnegative().max(MAX_DIMENSION_MM).nullish();

const dimensionSetSchema = z
  .object({
    l: dimensionSchema,
    w: dimensionSchema,
    h: dimensionSchema,
  })
  .partial();

export const importSizeSchema = z
  .object({
    l: dimensionSchema,
    w: dimensionSchema,
    h: dimensionSchema,
    min: dimensionSetSchema.nullish(),
    max: dimensionSetSchema.nullish(),
  })
  .partial();

function isCloudinaryImageUrl(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      url.pathname.includes("/image/upload/")
    );
  } catch {
    return false;
  }
}

export const importImageSchema = z.object({
  url: z
    .string()
    .trim()
    .url()
    .max(2_000)
    .refine(isCloudinaryImageUrl, "Image URL must be an HTTPS Cloudinary image URL"),
  publicId: optionalText(500),
});

export const importCategorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema.max(140),
  order: z.number().int().min(0).max(10_000).optional().default(0),
});

export const importVariantSchema = z.object({
  sku: z.string().trim().min(1).max(120),
  supplierModel: optionalText(120),
  color: optionalText(120),
  material: optionalText(200),
  size: importSizeSchema.optional(),
  price: z.number().nonnegative().max(MAX_PRICE).nullish(),
  images: z.array(importImageSchema).max(30).optional().default([]),
  imageRevision: z.string().regex(/^[a-z0-9-]+$/).max(32).optional(),
});

export const importProductSchema = z.object({
  nameEn: z.string().trim().min(1).max(200),
  nameZh: optionalText(200),
  slug: slugSchema,
  category: slugSchema.max(140),
  description: optionalText(5_000),
  material: optionalText(200),
  catalogueSource: optionalText(200),
  cataloguePage: z.number().int().min(0).max(100_000).nullish(),
  variants: z.array(importVariantSchema).min(1).max(100),
});

export const pilotImportSchema = z.object({
  categories: z.array(importCategorySchema).optional().default([]),
  products: z.array(importProductSchema).min(1),
});

export function sanitiseSearch(input) {
  if (typeof input !== "string") return "";
  return input
    .replace(/[*+~(){}[\]^"\\:<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

export function zodErrors(error) {
  return error?.issues?.map((issue) => ({
    field: issue.path?.join(".") || "form",
    message: issue.message,
  }));
}
