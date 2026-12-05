import mongoose from "mongoose";

const { Schema } = mongoose;

const rangeSchema = new Schema(
  {
    l: { type: Number, default: null, min: 0 },
    w: { type: Number, default: null, min: 0 },
    h: { type: Number, default: null, min: 0 },
  },
  { _id: false }
);

const sizeSchema = new Schema(
  {
    l: { type: Number, default: null, min: 0 },
    w: { type: Number, default: null, min: 0 },
    h: { type: Number, default: null, min: 0 },
    min: { type: rangeSchema, default: null },
    max: { type: rangeSchema, default: null },
  },
  { _id: false }
);

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const variantSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sku: { type: String, required: true, unique: true, trim: true, maxlength: 120 },
    supplierModel: { type: String, default: "", trim: true, select: false },
    color: { type: String, default: "", trim: true, maxlength: 120 },
    material: { type: String, default: "", trim: true, maxlength: 200 },
    size: { type: sizeSchema, default: () => ({}) },
    price: { type: Number, default: null, min: 0, index: true },
    images: { type: [imageSchema], default: [] },
  },
  { timestamps: true }
);

const Variant = mongoose.models.Variant || mongoose.model("Variant", variantSchema);

export default Variant;
