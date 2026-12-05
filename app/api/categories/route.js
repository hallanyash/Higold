import { NextResponse } from "next/server";
import { getCategoryTree } from "@/lib/categories";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 600;

export async function GET() {
  try {
    const categories = await getCategoryTree();
    return NextResponse.json(categories, {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    console.error("[categories] failed to load category tree:", error?.message || error);
    return NextResponse.json(
      { error: "Categories are temporarily unavailable." },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
