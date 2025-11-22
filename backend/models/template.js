import mongoose from "mongoose";

const TemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    fileUrl: { type: String, required: true },
    layout: { type: Object, default: {} }, 
  },
  { timestamps: true }
);

export default mongoose.model("Template", TemplateSchema);
