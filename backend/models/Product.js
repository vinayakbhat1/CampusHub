import mongoose from "mongoose";

export const CATEGORIES = ["books", "electronics", "furniture", "kitchen", "clothing", "stationery", "other"];
export const CONDITIONS = ["new", "like new", "good", "fair"];

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, required: [true, "Description is required"], trim: true, minlength: 5, maxlength: 2000 },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"], max: 10000000 },
    category: { type: String, enum: CATEGORIES, required: true },
    condition: { type: String, enum: CONDITIONS, required: true },
    age: { type: String, trim: true, maxlength: 40, default: "" },
    image: { type: mongoose.Schema.Types.ObjectId, ref: "Image", required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    isSold: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ createdAt: -1 });

export default mongoose.model("Product", productSchema);
