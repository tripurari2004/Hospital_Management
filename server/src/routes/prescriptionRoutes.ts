import { Router } from "express";
import { protect } from "../middlewares/authMiddleware";
import { authorize, doctorApproved } from "../middlewares/roleMiddleware";
import { User, UserRole } from "../entities/User";
import { createPrescription, getMyPrescriptions, getPrescriptionByAppointment, getPrescriptionById, getWrittenPrescriptions, updatePrescription } from "../controllers/prescriptionController";


const router = Router()

router.use(protect)

router.post('/', authorize(UserRole.DOCTOR), doctorApproved, createPrescription);
router.patch('/:id', authorize(UserRole.DOCTOR), doctorApproved, updatePrescription);
router.get('/written', authorize(UserRole.DOCTOR), doctorApproved, getWrittenPrescriptions);
router.get('/my', authorize(UserRole.PATIENT), getMyPrescriptions);
router.get('/appointment/:appointmentid', authorize(UserRole.PATIENT, UserRole.DOCTOR), getPrescriptionByAppointment);
router.get('/:id', authorize(UserRole.PATIENT, UserRole.DOCTOR), getPrescriptionById);

export default router;