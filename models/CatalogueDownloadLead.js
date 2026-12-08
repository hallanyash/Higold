import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, required: true, match: /^\+[1-9]\d{7,14}$/ },
  message: { type: String, trim: true, maxlength: 2000 },
  catalogue: { type: String, required: true, maxlength: 80 },
  createdAt: { type: Date, default: Date.now },
}, { versionKey: false });

export default mongoose.models.CatalogueDownloadLead || mongoose.model("CatalogueDownloadLead", schema);
