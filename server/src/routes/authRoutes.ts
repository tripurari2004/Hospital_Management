import { Router } from "express";
import { getMe, login, logout, refresh, registerDoctor, registerPatient, resendOtp, verifyOtpHandler } from "../controllers/authController";
import { protect } from "../middlewares/authMiddleware";

const router = Router();

router.post('/register/patient', registerPatient);
router.post('/register/doctor', registerDoctor);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post('/verify-otp', verifyOtpHandler);
router.post('/resend-otp', resendOtp);

export default router;