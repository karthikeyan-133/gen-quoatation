import mongoose from "mongoose";

const executiveSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    designation: { type: String, required: true },
    department: { type: String, required: true },
    email: { type: String, lowercase: true, default: "" },
    phone: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Executive", executiveSchema);
