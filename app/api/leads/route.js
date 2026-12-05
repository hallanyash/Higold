import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Lead from "@/models/Lead";
import { leadSchema, zodErrors } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

function noStore(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request) {
  const ip = clientIp(request);
  const limit = rateLimit(`leads:${ip}`, 6, 60_000);

  if (!limit.success) {
    return noStore({ ok: false, error: "Too many requests. Please try again shortly." }, 429);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return noStore({ ok: false, error: "Invalid request." }, 400);
  }

  const parsed = leadSchema.safeParse(payload);
  if (!parsed.success) {
    return noStore({ ok: false, error: "Invalid request.", fields: zodErrors(parsed.error) }, 400);
  }

  try {
    await connectDB();
    await Lead.create({
      product: parsed.data.productId,
      sku: parsed.data.sku,
      page: parsed.data.page,
    });

    return noStore({ ok: true }, 201);
  } catch (error) {
    console.error("[leads] failed to record lead:", error?.message || error);
    return noStore({ ok: false, error: "Unable to record enquiry." }, 500);
  }
}
