export function GET() {
  return Response.json({ error: "Server-side suggestions are not configured." }, {
    status: 501,
    headers: { "Cache-Control": "no-store" },
  });
}
