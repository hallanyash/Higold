import mongoose from "mongoose";

const { Schema } = mongoose;

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
  },
  { _id: false }
);

const heroSlideSchema = new Schema({
  title: { type: String, trim: true },
  subtitle: { type: String, trim: true },
  ctaLabel: { type: String, trim: true },
  ctaHref: { type: String, trim: true },
  imageDesktop: { type: imageSchema, required: true },
  imageMobile: imageSchema,
  altText: { type: String, required: true, trim: true },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now, immutable: true },
});

heroSlideSchema.index({ isActive: 1, order: 1, _id: 1 });

// TODO: Add admin slide management with Cloudinary uploads and ordering.
export default mongoose.models.HeroSlide || mongoose.model("HeroSlide", heroSlideSchema);
