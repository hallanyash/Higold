import { createHash } from "node:crypto";
import { isIP } from "node:net";
import connectDB from "./db.js";

const limits = {
  contact: { visitor: 5, global: 60 },
  leads: { visitor: 6, global: 120 },
  "catalogue-download": { visitor: 4, global: 30 },
};

const indexedDatabases = new WeakMap();

async function increment(collection, key, limit, expiresAt) {
  const update = [{ $set: {
    count: { $min: [{ $add: [{ $ifNull: ["$count", 0] }, 1] }, limit + 1] },
    expiresAt,
  } }];
  const options = { upsert: true, returnDocument: "after" };
  try {
    return await collection.findOneAndUpdate({ _id: key }, update, options);
  } catch (error) {
    if (error?.code !== 11000) throw error;
    return collection.findOneAndUpdate({ _id: key }, update, options);
  }
}

export async function rateLimit(request, route) {
  const { connection } = await connectDB();
  const db = connection.db;
  const collection = db.collection("api_rate_limits");
  if (!indexedDatabases.has(db)) {
    indexedDatabases.set(db, collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
      .catch((error) => {
        indexedDatabases.delete(db);
        throw error;
      }));
  }
  await indexedDatabases.get(db);

  const now = Date.now();
  const minute = Math.floor(now / 60_000);
  const reset = (minute + 1) * 60_000;
  const expiresAt = new Date(reset + 60_000);
  const { visitor, global } = limits[route];
  const retryAfter = Math.ceil((reset - now) / 1000);
  const ip = request.headers.get("x-real-ip")?.trim();
  if (process.env.TRUST_HOSTINGER_REAL_IP === "true" && ip && isIP(ip)) {
    const key = createHash("sha256").update(ip.toLowerCase()).digest("hex");
    const bucket = await increment(collection, route + ":" + minute + ":" + key, visitor, expiresAt);
    if (bucket.count > visitor) return { success: false, retryAfter };
  }

  const bucket = await increment(collection, route + ":" + minute, global, expiresAt);
  return { success: bucket.count <= global, retryAfter };
}
