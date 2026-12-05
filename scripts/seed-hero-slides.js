import "dotenv/config";
import mongoose from "mongoose";
import { placeholderSlides } from "../config/home.js";
import connectDB from "../lib/db.js";
import HeroSlide from "../models/HeroSlide.js";

try {
  await connectDB();

  for (const slide of placeholderSlides) {
    await HeroSlide.updateOne(
      { "imageDesktop.url": slide.imageDesktop.url },
      { $setOnInsert: { ...slide, isActive: true } },
      { upsert: true, runValidators: true }
    );
  }

  console.log(`Ensured ${placeholderSlides.length} placeholder hero slides exist.`);
} catch (error) {
  console.error("Hero slide seed failed:", error?.message || error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
