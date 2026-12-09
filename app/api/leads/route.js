import { NextResponse } from "next/server";
import { readJsonRequest } from "@/lib/api-request";
import { publicSiteUrl } from "@/config/site";
import { publishedProducts } from "@/lib/products";
import Product from "@/models/Product";
import Variant from "@/models/Variant";
import Lead from "@/models/Lead";
import { leadSchema, zodErrors } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function noStore(body, status = 200, headers = {}) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export async function POST(request) {
  const { payload, status, error } = await readJsonRequest(request);
  if (status) return noStore({ ok: false, error }, status);

  const parsed = leadSchema.safeParse(payload);
  if (!parsed.success) {
    return noStore({ ok: false, error: "Invalid request.", fields: zodErrors(parsed.error) }, 400);
  }

  try {
    const limit = await rateLimit(request, "leads");
    if (!limit.success) {
      return noStore({ ok: false, error: "Too many requests. Please try again shortly." }, 429, { "Retry-After": String(limit.retryAfter) });
    }
    const { productId, sku } = parsed.data;
    const [product, variant] = await Promise.all([
      Product.findOne({ ...publishedProducts, _id: productId }).select("slug").lean(),
      Variant.exists({ product: productId, sku }),
    ]);
    if (!product || !variant) return noStore({ ok: false, error: "Product option not found." }, 400);
    await Lead.create({
      product: parsed.data.productId,
      sku: parsed.data.sku,
      page: new URL("/products/" + encodeURIComponent(product.slug), publicSiteUrl).href,
    });

    return noStore({ ok: true }, 201);
  } catch (error) {
    console.error("[leads] failed to record lead:", error?.name);
    return noStore({ ok: false, error: "Unable to record enquiry." }, 500);
  }
}
