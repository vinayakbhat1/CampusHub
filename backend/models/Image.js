import mongoose from "mongoose";

// Images live in MongoDB so they survive redeploys on hosts with ephemeral disks (Render, Railway).
const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Image", imageSchema);
