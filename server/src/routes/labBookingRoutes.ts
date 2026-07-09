import { Router } from "express"
import { cancelLabBooking, completeLabBooking, createLabBooking, getAllLabBookings, getLabBookingById, getLabSlots, getMyLabBookings, verifyLabPayment } from "../controllers/labBookingController"
import { protect } from "../middlewares/authMiddleware"
import { authorize } from "../middlewares/roleMiddleware"
import { UserRole } from "../entities/User"

const router = Router()

// public
router.get("/slots", getLabSlots)


router.use(protect)

// patient routes
router.post("/", authorize(UserRole.PATIENT), createLabBooking)
router.post("/verify-payment", authorize(UserRole.PATIENT), verifyLabPayment)
router.get("/my", authorize(UserRole.PATIENT), getMyLabBookings)
router.patch("/:id/cancel", authorize(UserRole.PATIENT), cancelLabBooking)

// admin routes
router.get("/admin/all", authorize(UserRole.ADMIN), getAllLabBookings)
router.patch("/:id/complete", authorize(UserRole.ADMIN), completeLabBooking)

// single booking
router.get("/:id", authorize(UserRole.PATIENT), getLabBookingById)

export default router