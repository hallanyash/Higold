import { open } from "node:fs/promises";
import { Readable } from "node:stream";
import { catalogues } from "@/config/catalogue-downloads";
import { getCatalogueFile } from "@/lib/catalogue-downloads";
import { normaliseIndianMobile } from "@/lib/phone";
import { readJsonRequest } from "@/lib/api-request";
import { rateLimit } from "@/lib/rate-limit";
import { contactEnquirySchema } from "@/lib/validators";
import CatalogueDownloadLead from "@/models/CatalogueDownloadLead";

export const runtime = "nodejs";

const cacheHeaders = { "Cache-Control": "private, no-store" };
const downloadDetailsSchema = contactEnquirySchema.pick({ name: true, message: true });

function error(message, status, headers = {}) {
  return Response.json({ error: message }, { status, headers: { ...cacheHeaders, ...headers } });
}

export async function POST(request) {
  const { payload, status, error: requestError } = await readJsonRequest(request);
  if (status) return error(requestError, status);

  const catalogue = catalogues.find(({ slug }) => slug === payload?.catalogue);
  if (!catalogue) return error("Catalogue not found.", 404);

  const phone = normaliseIndianMobile(payload.phone);
  if (!phone) return error("Enter a valid 10-digit Indian mobile number, optionally starting with +91.", 400);

  const details = downloadDetailsSchema.safeParse(payload);
  if (!details.success) {
    const field = details.error.issues[0]?.path[0];
    return error(field === "name" ? "Enter your name (up to 120 characters)." : "Enter a message of up to 2,000 characters or leave it blank.", 400);
  }

  const file = await getCatalogueFile(catalogue.slug);
  if (!file) return error("This catalogue is not available yet.", 404);

  let handle;
  try {
    const limit = await rateLimit(request, "catalogue-download");
    if (!limit.success) {
      return error("Too many requests. Try again in a minute.", 429, { "Retry-After": String(limit.retryAfter) });
    }
    handle = await open(file);
    const { size } = await handle.stat();
    await CatalogueDownloadLead.create({
      name: details.data.name,
      phone,
      message: details.data.message || undefined,
      catalogue: catalogue.slug,
    });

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
