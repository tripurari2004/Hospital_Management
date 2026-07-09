import { Router } from "express"
import { getAprrovedDoctors, getAvailableSlots, getDocotrDashboard, getDoctorAppointments, getDoctorProfile, getOwnProfile, markAppointmentComplete, markNoShow, updateDoctorProfile} from "../controllers/doctorController"
import { protect } from "../middlewares/authMiddleware"
import { authorize, doctorApproved } from "../middlewares/roleMiddleware"
import { UserRole } from "../entities/User"

const router = Router()

// protected routes
router.get("/me/dashboard", protect, authorize(UserRole.DOCTOR), doctorApproved, getDocotrDashboard)
router.get("/me/profile", protect, authorize(UserRole.DOCTOR), doctorApproved, getOwnProfile)
router.patch("/me/profile", protect, authorize(UserRole.DOCTOR), doctorApproved, updateDoctorProfile)
router.get("/me/appointments", protect, authorize(UserRole.DOCTOR), doctorApproved, getDoctorAppointments)
router.patch("/me/appointments/:id/complete", protect, authorize(UserRole.DOCTOR), doctorApproved, markAppointmentComplete)
router.patch("/me/appointments/:id/no-show", protect, authorize(UserRole.DOCTOR), doctorApproved, markNoShow)

// public routes
router.get("/", getAprrovedDoctors)
router.get("/:id/slots", getAvailableSlots)
router.get("/:id", getDoctorProfile)

export default router