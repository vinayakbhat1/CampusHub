import { Router } from "express";
import { getThread, listConversations, markRead, sendMessage, unreadCount } from "../controllers/messages.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/", listConversations);
router.get("/unread/count", unreadCount); // must stay above "/:productId/:otherUserId"
router.patch("/read", markRead);
router.post("/", sendMessage);
router.get("/:productId/:otherUserId", getThread);
export default router;
