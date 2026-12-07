import "dotenv/config";
import { mkdir, mkdtemp, open, readFile } from "node:fs/promises";
import { join } from "node:path";
import { BSON, MongoClient } from "mongodb";

const args = process.argv.slice(2);
const clearCatalogue = args.length === 1 && args[0] === "--clear-catalogue";
const catalogueCollections = new Set(["products", "variants", "categories"]);

async function saveVerified(file, value) {
  const contents = BSON.EJSON.stringify(value, { relaxed: false });
  const handle = await open(file, "wx", 0o600);
  try {
    await handle.writeFile(contents, "utf8");
    await handle.sync();
  } finally {
    await handle.close();
  }
  const saved = await readFile(file, "utf8");
  if (saved !== contents) throw new Error("Backup verification failed.");
  BSON.EJSON.parse(saved, { relaxed: false });
}

async function backupDatabase(db, session) {
  const collections = await db.listCollections().toArray();
  if (!collections.some(({ name }) => name === "products")) {
    throw new Error("The configured database has no products collection.");
  }
  await mkdir("data", { recursive: true });
  const folder = await mkdtemp(join("data", "atlas-backup-"));
  const manifest = [];
  for (const [index, metadata] of collections.entries()) {
    const collection = db.collection(metadata.name);
    const documents = metadata.type === "view" ? [] : await collection.find({}, { session }).toArray();
    const indexes = metadata.type === "view" ? [] : await collection.indexes();
    const file = `collection-${index}.ejson`;
    await saveVerified(join(folder, file), { metadata, indexes, documents });
    manifest.push({ name: metadata.name, file, documents: documents.length });
  }
  await saveVerified(join(folder, "manifest.ejson"), { collections: manifest });
  console.log(`Verified backup: ${folder} (${manifest.length} collections)`);
  return manifest;
}

let client;
let session;
try {
  if (args.length && !clearCatalogue) throw new Error("Use --clear-catalogue to reset the catalogue after backup.");
  if (!process.env.MONGODB_URI) throw new Error("MongoDB connection is not configured.");
  client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db();
  session = client.startSession();
  if (clearCatalogue) session.startTransaction({ readConcern: { level: "snapshot" } });
  const manifest = await backupDatabase(db, session);
  if (clearCatalogue) {
    for (const { name, documents } of manifest.filter(({ name }) => catalogueCollections.has(name))) {
      const { deletedCount } = await db.collection(name).deleteMany({}, { session });
      if (deletedCount !== documents) throw new Error("Catalogue changed during backup.");
    }
    await session.commitTransaction();
    console.log("Cleared products, variants, and categories.");
  }
} catch (error) {
  if (session?.inTransaction()) await session.abortTransaction().catch(() => {});
  console.error("Backup or catalogue reset did not complete:", error.name, error.code ?? "");
  process.exitCode = 1;
} finally {
  await session?.endSession();
  await client?.close();
}
