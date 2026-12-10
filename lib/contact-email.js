const recipients = [
  "enquiry@higoldoutdoorfurniture.in",
  "higoldoutdoorfurniture@gmail.com",
];

export async function sendContactEmail({ _id, name, phone, email, message }) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_EMAIL_FROM?.trim();
  if (!key || !from) throw new Error("Contact email is not configured.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `contact-enquiry/${_id}`,
    },
    body: JSON.stringify({
      from,
      to: recipients,
      subject: "New Higold website enquiry",
      ...(email ? { reply_to: email } : {}),
      text: [
        `Enquiry reference: ${_id}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        ...(email ? [`Email: ${email}`] : []),
        ...(message ? ["", "Message:", message] : []),
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) throw new Error(`Email provider returned HTTP ${response.status}.`);
}
