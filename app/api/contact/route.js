import { readJsonRequest } from "@/lib/api-request";
import { sendContactEmail } from "@/lib/contact-email";
import { normaliseDownloadPhone } from "@/lib/phone";
import { rateLimit } from "@/lib/rate-limit";
import { contactEnquirySchema } from "@/lib/validators";
import ContactEnquiry from "@/models/ContactEnquiry";

function reply(body, status, headers = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export async function POST(request) {
  const { payload, status, error } = await readJsonRequest(request);
  if (status) return reply({ error }, status);

  const result = contactEnquirySchema.safeParse(payload);
  const phone = normaliseDownloadPhone(result.data?.phone);
  if (!result.success || !phone) {
    return reply({ error: "Enter your name and a valid phone number. Check any optional details you entered." }, 400);
  }

  try {
    const limit = await rateLimit(request, "contact");
    if (!limit.success) {
      return reply({ error: "Too many messages. Please try again in a minute." }, 429, { "Retry-After": String(limit.retryAfter) });
    }
    const enquiry = await ContactEnquiry.create({ ...result.data, phone });
    await sendContactEmail(enquiry).catch((failure) => {
      console.warn("[contact] enquiry saved but email notification failed:", String(enquiry._id), failure.message);
    });
    return reply({ ok: true }, 201);
  } catch (error) {
    console.error("[contact] could not save enquiry:", error?.name);
    return reply({ error: "We couldn’t save your message. Please try again or contact us by phone." }, 503);
  }
}
