import mongoose from "mongoose";

const schema = new mongoose.Schema({
  phone: { type: String, required: true, match: /^\+[1-9]\d{7,14}$/ },
  catalogue: { type: String, required: true, maxlength: 80 },
  createdAt: { type: Date, default: Date.now },
}, { versionKey: false });

export default mongoose.models.CatalogueDownloadLead || mongoose.model("CatalogueDownloadLead", schema);
