import mongoose from "mongoose";

const { Schema } = mongoose;

const leadSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sku: { type: String, required: true, trim: true, maxlength: 120, index: true },
    page: { type: String, required: true, trim: true, maxlength: 500 },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { versionKey: false }
);

leadSchema.index({ createdAt: -1 });

const Lead = mongoose.models.Lead || mongoose.model("Lead", leadSchema);

export default Lead;
