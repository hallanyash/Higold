import mongoose from "mongoose";

const { Schema } = mongoose;

const productSchema = new Schema(
  {
    nameEn: { type: String, required: true, trim: true, maxlength: 200 },
    nameZh: { type: String, trim: true, default: "", maxlength: 200 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 220 },
    category: { type: Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    description: { type: String, default: "", maxlength: 5000 },
    material: { type: String, default: "", trim: true, maxlength: 200 },
    isFeatured: { type: Boolean, default: false },
    catalogueSource: { type: String, default: "", trim: true, maxlength: 200 },
    cataloguePage: { type: Number, default: null, min: 0 },
  },
  { timestamps: true }
);

productSchema.index(
  { nameEn: "text", material: "text", description: "text" },
  { name: "product_search", weights: { nameEn: 6, material: 3, description: 1 } }
);

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
