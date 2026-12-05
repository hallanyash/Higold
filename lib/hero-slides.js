import connectDB from "@/lib/db";
import HeroSlide from "@/models/HeroSlide";

export async function getActiveHeroSlides() {
  await connectDB();

  const slides = await HeroSlide.find({ isActive: true, "imageDesktop.url": { $gt: "" } })
    .sort({ order: 1, _id: 1 })
    .select("title subtitle ctaLabel ctaHref imageDesktop.url imageMobile.url altText order -_id")
    .lean();

  return slides;
}
