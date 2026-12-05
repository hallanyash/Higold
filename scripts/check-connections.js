import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../lib/db.js";
import { cloudinary, isCloudinaryConfigured } from "../lib/cloudinary.js";

async function checkMongo() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured.");
  }

  await connectDB();
  await mongoose.connection.db.admin().ping();
  return mongoose.connection.name;
}

async function checkCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET."
    );
  }

  const result = await cloudinary.api.ping();
  return result?.status || "ok";
}

async function main() {
  let failed = false;

  try {
    const database = await checkMongo();
    console.log(`MongoDB: connected${database ? ` (database: ${database})` : ""}`);
  } catch (error) {
    failed = true;
    console.error(`MongoDB: failed - ${error?.message || error}`);
  }

  try {
    const status = await checkCloudinary();
    console.log(`Cloudinary: connected (${status})`);
  } catch (error) {
    failed = true;
    console.error(`Cloudinary: failed - ${error?.message || error}`);
  }

  if (failed) process.exitCode = 1;
}

main().finally(async () => {
  await mongoose.disconnect();
});
