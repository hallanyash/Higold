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

async function checkDatabase() {
  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    return true;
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
    return false;
  }
}

let cachedStatus;
let expiresAt = 0;
let pendingCheck;

export async function GET() {
  if (Date.now() >= expiresAt) {
    pendingCheck ??= checkDatabase().then((connected) => {
      cachedStatus = connected;
      expiresAt = Date.now() + 15_000;
    }).finally(() => { pendingCheck = undefined; });
    await pendingCheck;
  }
  return healthResponse({ ok: cachedStatus, database: cachedStatus ? "connected" : "unavailable" }, cachedStatus ? 200 : 503);
}
