import { Router } from "express";
import { protect } from "../middlewares/authMiddleware";
import { authorize, doctorApproved } from "../middlewares/roleMiddleware";
import { UserRole } from "../entities/User";
import { getAdminAnalytics, getDoctorAnalytics } from "../controllers/analyticsController";

const router = Router();

router.use(protect)

router.get('/admin', authorize(UserRole.ADMIN), getAdminAnalytics);
router.get('/doctor', authorize(UserRole.DOCTOR), doctorApproved, getDoctorAnalytics);

export default router;