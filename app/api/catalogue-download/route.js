import { open } from "node:fs/promises";
import { Readable } from "node:stream";
import { catalogues } from "@/config/catalogue-downloads";
import { getCatalogueFile, normaliseDownloadPhone } from "@/lib/catalogue-downloads";
import connectDB from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import CatalogueDownloadLead from "@/models/CatalogueDownloadLead";

export const runtime = "nodejs";

const cacheHeaders = { "Cache-Control": "private, no-store" };

function error(message, status) {
  return Response.json({ error: message }, { status, headers: cacheHeaders });
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    || request.headers.get("x-real-ip") || "unknown";
  if (!rateLimit(`catalogue-download:${ip}`, 8, 60_000).success) {
    return error("Too many requests. Try again in a minute.", 429);
  }

  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return error("Unsupported request format.", 415);
  }
  const payload = await request.json().catch(() => null);
  if (!payload) return error("Invalid request.", 400);
  const catalogue = catalogues.find(({ slug }) => slug === payload?.catalogue);
  if (!catalogue) return error("Catalogue not found.", 404);

  const phone = normaliseDownloadPhone(payload.phone);
  if (!phone) return error("Enter a valid mobile number. Use a country code for numbers outside India.", 400);

  const file = await getCatalogueFile(catalogue.slug);
  if (!file) return error("This catalogue is not available yet.", 404);

  let handle;
  try {
    handle = await open(file);
    const { size } = await handle.stat();
    await connectDB();
    await CatalogueDownloadLead.create({ phone, catalogue: catalogue.slug });

    return new Response(Readable.toWeb(handle.createReadStream()), {
      headers: {
        ...cacheHeaders,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${catalogue.slug}.pdf"`,
        "Content-Length": String(size),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (failure) {
    await handle?.close().catch(() => {});
    console.error("[catalogue-download] could not prepare download:", failure?.name);
    return error("The download couldn’t be started. Please try again.", 503);
  }
}
