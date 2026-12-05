import { getActiveHeroSlides } from "@/lib/hero-slides";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 600;

export async function GET() {
  try {
    return Response.json(await getActiveHeroSlides(), {
      headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=60" },
    });
  } catch (error) {
    console.error("[hero-slides] failed to load slides:", error?.message || error);
    return Response.json(
      { error: "Hero slides are temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
