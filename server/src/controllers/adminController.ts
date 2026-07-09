import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { User, UserRole } from "../entities/User";
import { ApprovalStatus, Doctor } from "../entities/Doctor";
import { Department } from "../entities/Department";
import { Appointment, AppointmentStatus } from "../entities/Appointment";
import { LabBooking } from "../entities/LabBooking";
import { Payment } from "../entities/Payment";
import { Notification, NotificationType } from "../entities/Notification";
import { AuthRequest } from "../middlewares/authMiddleware";


const userRepo = () => AppDataSource.getRepository(User)
const doctorRepo = () => AppDataSource.getRepository(Doctor)
const deptRepo = () => AppDataSource.getRepository(Department)
const appRepo = () => AppDataSource.getRepository(Appointment)
const labRepo = () => AppDataSource.getRepository(LabBooking)
const paymentRepo = () => AppDataSource.getRepository(Payment)
const notifRepo = () => AppDataSource.getRepository(Notification)

// notification
const createNotification = async (userId: string, title: string, message: string, type: NotificationType) => {
    const notif = notifRepo().create({
        user: { id: userId },
        title,
        message,
        type,
    })
    await notifRepo().save(notif)
}

// get PENDING doctors
export const getPendingDoctors = async (req: AuthRequest, res: Response) => {
    try {
        const doctors = await doctorRepo().find({
            where: { approvalStatus: ApprovalStatus.PENDING },
            relations: ['user', 'department'],
            order: { createdAt: 'ASC' },
        })

        res.status(200).json({ doctors })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// get all doctors along with query also
export const getAllDoctors = async (req: AuthRequest, res: Response) => {
    try {
        const { status } = req.query;

        const where: any = {}
        if (status) where.aprovalStatus = status;

        const doctors = await doctorRepo().find({
            where,
            relations: ['user', 'department'],
            order: { createdAt: 'DESC' },
        })

        return res.status(200).json({ doctors })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// get single doctor
export const getDoctorById = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({
            where: { id: req.params.id as string },
            relations: ['user', 'department']
        })

        if (!doctor) return res.status(404).json({ message: 'Doctor not found' })
        return res.status(200).json({ doctor })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// approve doctor
export const approveDoctor = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({
            where: { id: req.params.id as string },
            relations: ['user']
        })

        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        if (doctor.approvalStatus === ApprovalStatus.APPROVED) return res.status(400).json({ message: `Doctor ia already approved` });

        doctor.approvalStatus = ApprovalStatus.APPROVED
        await doctorRepo().save(doctor)

        await createNotification(doctor.user.id, 'Account Approves', 'Your doctor registration has been approved. You can now log in.', NotificationType.DOCTOR_APPROVED)

        return res.status(200).json({
            message: 'Doctor approved successfully',
            doctor
        })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` });
    }
}

// block doctor
export const blockDoctor = async (req: AuthRequest, res: Response) => {
    try {
        const { reason } = req.body
        const doctor = await doctorRepo().findOne({
            where: { id: req.params.id as string },
            relations: ['user'],
        })

        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        doctor.approvalStatus = ApprovalStatus.BLOCKED
        doctor.user.isActive = false
        await doctorRepo().save(doctor)
        await userRepo().save(doctor.user)

        await createNotification(doctor.user.id, 'Account Blocked', reason || 'Your account has been blocked. Please contact admin', NotificationType.DOCTOR_BLOCKED);
        res.status(200).json({ message: 'Doctor blocked successfully' })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error, ${err}` });
    }
}

// get all users with optioinal role filter adn serach
export const getAllUsers = async (req: AuthRequest, res: Response) => {
    try {
        const { role, search } = req.query;

        const qb = userRepo().createQueryBuilder('user').orderBy('user.createdAt', 'DESC');
        if (role) qb.andWhere('user.role = :role', { role });
        if (search) qb.andWhere('(user.name ILIKE :search OR user.email ILIKE :search)', { search: `%${search}%` });

        const users = await qb.getMany()
        const safe = users.map(({ password, otp, ...rest }) => rest)
        return res.status(200).json({ users: safe })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// deactivate user
export const deactivateUser = async (req: AuthRequest, res: Response) => {
    try {
        const user = await userRepo().findOne({ where: { id: req.params.id as string } })
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.id === req.user?.id) return res.status(400).json({ message: `Cannot deactivate your own account` });

        user.isActive = false;
        await userRepo().save(user)

        return res.status(200).json({ message: 'User deactivated successfully' })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// activate user
export const activateUser = async (req: AuthRequest, res: Response) => {
    try {
        const user = await userRepo().findOne({ where: { id: req.params.id as string } })
        if (!user) return res.status(404).json({ message: 'USer not found' });

        user.isActive = true;
        await userRepo().save(user)
        return res.status(200).json({ message: 'User activated successfully' })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// add department
export const createDepartment = async (req: AuthRequest, res: Response) => {
    try {
        const { name, description } = req.body;

        if (!name) return res.status(400).json({ message: 'Department name is required' });
        const exists = await deptRepo().findOne({ where: { name } });
        if (exists) return res.status(400).json({ message: 'Department already exists' });

        const dept = deptRepo().create({
            name,
            description,
        })

        await deptRepo().save(dept)
        return res.status(201).json({ message: 'Department created', department: dept })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// get all departments
export const getAllDepartments = async (req: AuthRequest, res: Response) => {
    try {
        const departments = await deptRepo().find({ relations: ['doctors'], order: { name: 'ASC' } });
        return res.status(200).json({ departments })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// update department
export const updateDepartment = async (req: AuthRequest, res: Response) => {
    try {
        const dept = await deptRepo().findOne({ where: { id: req.params.id as string } });
        if (!dept) return res.status(404).json({ message: 'Department not found' });

        const { name, description, isActive } = req.body;
        if (name) dept.name = name;
        if (description !== undefined) dept.description = description;
        if (isActive !== undefined) dept.isActive = isActive;

        await deptRepo().save(dept)
        return res.status(200).json({ message: 'Department updated', department: dept })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// delete department
export const deleteDepartment = async (req: AuthRequest, res: Response) => {
    try {
        const dept = await deptRepo().findOne({ where: { id: req.params.id as string }, relations: ['doctors'] });
        if (!dept) return res.status(404).json({ message: 'Department not found' });

        if (dept.doctors && dept.doctors.length > 0) return res.status(400).json({ message: 'Cannot delete department with assigned doctors. Reassign or remove dectors first' });
        await deptRepo().remove(dept)

        return res.status(200).json({ message: 'Department deleted' })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// admin stats
export const getAdminStats = async (req: AuthRequest, res: Response) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0)

        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        weekAgo.setHours(0, 0, 0, 0)

        const [totalPatients,
            totalDoctors,
            pendingDoctors,
            totalDepartments,
            appointmentsToday,
            appointmentsThisWeek,
            pendingLabTests
        ] = await Promise.all([
            userRepo().count({ where: { role: UserRole.PATIENT } }),
            userRepo().count({ where: { role: UserRole.DOCTOR } }),
            doctorRepo().count({ where: { approvalStatus: ApprovalStatus.PENDING } }),
            deptRepo().count(),
            appRepo().createQueryBuilder('a').where('a.appointmentDate = :today', { today: today.toISOString().split('T')[0] }).getCount(),
            appRepo().createQueryBuilder('a').where('a.createdAt >= :weekAgo', { weekAgo }).getCount(),
            labRepo().count({ where: { status: 'PENDING' as any } })
        ])

        const revenueResult = await paymentRepo()
            .createQueryBuilder('p')
            .select('SUM(p.amount)', 'total')
            .addSelect('p.paymentType', 'type')
            .where("p.status = 'SUCCESS'")
            .andWhere('p.createdAt >= :weekAgo', { weekAgo })
            .groupBy('p.paymentType')
            .getRawMany()

        const revenue = {
            appointment: 0,
            lab: 0,
            total: 0
        }

        revenueResult.forEach((r) => {
            const amount = parseFloat(r.total) || 0
            if (r.type === 'APPOINTMENT') revenue.appointment = amount
            if (r.type === 'LAB_BOOKING') revenue.lab = amount
            revenue.total += amount
        })

        const dailyData = await appRepo()
            .createQueryBuilder("a")
            .select("DATE(a.appointmentDate)", "date")
            .addSelect("COUNT(*)", "count")
            .where("a.appointmentDate >= :weekAgo", {
                weekAgo: weekAgo.toISOString().split("T")[0]
            })
            .groupBy("DATE(a.appointmentDate)")
            .orderBy("date", "ASC")
            .getRawMany()

        return res.status(200).json({
            stats: {
                totalPatients,
                totalDoctors,
                pendingDoctors,
                totalDepartments,
                appointmentsToday,
                appointmentsThisWeek,
                pendingLabTests,
                revenue,
                dailyAppointments: dailyData,
            }
        })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// get all appointments along with optional filters
export const getAllAppoitments = async (req: AuthRequest, res: Response) => {
    try {
        const { status, date } = req.query

        const qb = appRepo()
            .createQueryBuilder("a")
            .leftJoinAndSelect("a.patient", "patient")
            .leftJoinAndSelect("a.doctor", "doctor")
            .leftJoinAndSelect("doctor.user", "doctorUser")
            .leftJoinAndSelect("a.department", "department")
            .orderBy("a.appointmentDate", "DESC")
            .addOrderBy("a.timeSlot", "ASC")

        if (status) {
            qb.andWhere("a.status = :status", { status })
        }

        if (date) {
            qb.andWhere("a.appointmentDate = :date", { date })
        }

        const appointments = await qb.getMany()

        return res.status(200).json({ appointments })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}