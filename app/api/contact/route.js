import connectDB from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { contactEnquirySchema } from "@/lib/validators";
import ContactEnquiry from "@/models/ContactEnquiry";

function reply(body, status) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    || request.headers.get("x-real-ip") || "unknown";
  if (!rateLimit(`contact:${ip}`, 5, 60_000).success) {
    return reply({ error: "Too many messages. Please try again in a minute." }, 429);
  }

  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return reply({ error: "Unsupported request format." }, 415);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }

  const result = contactEnquirySchema.safeParse(payload);
  if (!result.success) {
    return reply({ error: "Enter your name and a valid phone number. Check any optional details you entered." }, 400);
  }

  try {
    await connectDB();
    await ContactEnquiry.create(result.data);
    return reply({ ok: true }, 201);
  } catch (error) {
    console.error("[contact] could not save enquiry:", error?.name);
    return reply({ error: "We couldn’t save your message. Please try again or contact us by phone." }, 503);
  }
}
