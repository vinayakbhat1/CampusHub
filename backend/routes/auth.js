import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, me, register } from "../controllers/auth.js";
import { protect } from "../middleware/auth.js";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later" },
});

const router = Router();
router.post("/register", limiter, register);
router.post("/login", limiter, login);
router.get("/me", protect, me);
export default router;
