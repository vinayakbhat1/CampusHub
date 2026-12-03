import { Router } from "express";
import { addComment, createPost, listPosts, removePost } from "../controllers/posts.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.get("/", listPosts);
router.post("/", protect, createPost);
router.post("/:id/comments", protect, addComment);
router.delete("/:id", protect, removePost);
export default router;
