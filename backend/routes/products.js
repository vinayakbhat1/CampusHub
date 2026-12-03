import { Router } from "express";
import { createProduct, getProduct, listProducts, removeProduct, updateProduct } from "../controllers/products.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();
router.get("/", listProducts);
router.get("/:id", getProduct);
router.post("/", protect, upload.single("image"), createProduct);
router.patch("/:id", protect, upload.single("image"), updateProduct);
router.delete("/:id", protect, removeProduct);
export default router;
