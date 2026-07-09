import { Router } from "express";
import { protect } from "../middlewares/authMiddleware";
import { clearAllRead, deleteNotification, getMyNotifications, markAllRead, markOneRead } from "../controllers/notificationController";

const router = Router()

router.use(protect)

router.get('/', getMyNotifications);
router.patch('/read-all', markAllRead);
router.delete('/clear-all', clearAllRead);
router.patch('/:id/read', markOneRead);
router.delete('/:id', deleteNotification);

export default router;