import { Router } from "express";
import { activateUser, approveDoctor, blockDoctor, createDepartment, deactivateUser, deleteDepartment, getAdminStats, getAllAppoitments, getAllDepartments, getAllDoctors, getAllUsers, getDoctorById, getPendingDoctors, updateDepartment, } from "../controllers/adminController";
import { protect } from "../middlewares/authMiddleware";
import { UserRole } from "../entities/User";
import { authorize } from "../middlewares/roleMiddleware";

const router = Router()

router.get("/departments", getAllDepartments)

router.use(protect)
router.use(authorize(UserRole.ADMIN))

// doctor management
router.get('/doctors/pending', getPendingDoctors)
router.get('/doctors', getAllDoctors)
router.get('/doctors/:id', getDoctorById)
router.patch('/doctors/:id/approve', approveDoctor)
router.patch('/doctor/:id/block', blockDoctor)

// user management
router.get('/users', getAllUsers)
router.patch('/users/:id/deactivate', deactivateUser)
router.patch('/users/:id/activate', activateUser)

// department management
router.post('/departments', createDepartment)
router.get('/departments', getAllDepartments)
router.patch('/departments/:id', updateDepartment)
router.delete('/departments/:id', deleteDepartment)

// analytics
router.get('/stats', getAdminStats)
router.get('/appointments', getAllAppoitments)

export default router;