import { Router } from "express";
import { createReview, getDoctorReviews, getMyReviews, getReviewByAppointment } from "../controllers/reviewController";
import { protect } from "../middlewares/authMiddleware";
import { authorize } from "../middlewares/roleMiddleware";
import { UserRole } from "../entities/User";

const router = Router()

router.get('/doctor/:doctorId', getDoctorReviews);

router.use(protect)

router.post('/', authorize(UserRole.PATIENT), createReview);
router.get('/my', authorize(UserRole.PATIENT), getMyReviews);
router.get('/appointment/:appointmentId', authorize(UserRole.PATIENT), getReviewByAppointment);

export default router;