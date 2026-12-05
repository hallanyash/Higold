import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function healthResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET() {
  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    return healthResponse({ ok: true, database: "connected" });
  } catch (error) {
    console.error("[health] database check failed:", error?.message || error);
    return healthResponse({ ok: false, database: "unavailable" }, 503);
  }
}
