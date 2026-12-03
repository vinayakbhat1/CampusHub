import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: String, required: true, index: true }, // productId_userA_userB (sorted)
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: 1 });

export default mongoose.model("Message", messageSchema);
