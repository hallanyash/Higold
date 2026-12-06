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

function errorDetails(error) {
  return {
    name: error?.name,
    code: error?.code ?? error?.cause?.code,
    codeName: error?.codeName,
  };
}

export async function GET() {
  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    return healthResponse({ ok: true, database: "connected" });
  } catch (error) {
    const servers = error?.reason?.servers;
    console.error("[health] database check failed:", JSON.stringify({
      runtime: {
        node: process.version,
        openssl: process.versions.openssl,
        mongoose: mongoose.version,
      },
      uriConfigured: Boolean(process.env.MONGODB_URI),
      error: errorDetails(error),
      topology: error?.reason?.type,
      servers: servers instanceof Map
        ? Array.from(servers.values(), (server) => ({
            type: server.type,
            ...errorDetails(server.error),
          }))
        : undefined,
    }));
    return healthResponse({ ok: false, database: "unavailable" }, 503);
  }
}
