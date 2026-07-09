import { Router } from "express";
import { protect } from "../middlewares/authMiddleware";
import { authorize } from "../middlewares/roleMiddleware";
import { UserRole } from "../entities/User";
import { cancelAppointment, createAppointment, getAppointmentById, getMyAppointment, getPatientDashboard, verifyPayment } from "../controllers/appointmentController";


const router = Router()

router.use(protect)

router.post('/', authorize(UserRole.PATIENT), createAppointment);
router.post('/verify-payment', authorize(UserRole.PATIENT), verifyPayment);
router.get('/my', authorize(UserRole.PATIENT), getMyAppointment);
router.get('/dashboard', authorize(UserRole.PATIENT), getPatientDashboard);
router.patch('/:id/cancel', authorize(UserRole.PATIENT), cancelAppointment);
router.get('/:id', authorize(UserRole.PATIENT, UserRole.DOCTOR), getAppointmentById);

export default router;