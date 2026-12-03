import { Router } from "express";
import { getUser, updateMe } from "../controllers/users.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.put("/me", protect, updateMe);
router.get("/:id", getUser);
export default router;
