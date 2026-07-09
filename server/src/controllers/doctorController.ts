import { Response } from "express";
import { AppDataSource } from "../config/database";
import { ApprovalStatus, Doctor } from "../entities/Doctor";
import { Appointment, AppointmentStatus } from "../entities/Appointment";
import { Review } from "../entities/Review";
import { AuthRequest } from "../middlewares/authMiddleware";
import { Prescription } from "../entities/Prescription";

const doctorRepo = () => AppDataSource.getRepository(Doctor)
const appRepo = () => AppDataSource.getRepository(Appointment)
const reviewRepo = () => AppDataSource.getRepository(Review)

// get all doctor
export const getAprrovedDoctors = async (req: AuthRequest, res: Response) => {
    try {
        const { keyword, departmentId, sortBy = 'createdAt', order = 'DESC', page = '1', limit = '10' } = req.query;
        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const qb = doctorRepo()
            .createQueryBuilder('doctor')
            .leftJoinAndSelect('doctor.user', 'user')
            .leftJoinAndSelect('doctor.department', 'department')
            .where('doctor.approvalStatus = :status', { status: ApprovalStatus.APPROVED })
            .andWhere('user.isActive = true')

        if (keyword) qb.andWhere('(doctor.specialization ILIKE :kw OR user.name ILIKE :kw)', { kw: `%${keyword}%` });

        if (departmentId) qb.andWhere('department.id = :departmentId', { departmentId });

        const allowedSort: Record<string, string> = { fee: 'doctor.consultationFee', experience: 'doctor.experienceYears', createdAt: 'doctor.createdAt' };

        const sortColumn = allowedSort[sortBy as string] ?? 'doctor.createdAt'
        const sortOrder = (order as string).toUpperCase() === 'ASC' ? 'ASC' : 'DESC'
        qb.orderBy(sortColumn, sortOrder)

        qb.skip(skip).take(limitNum)

        const [doctors, total] = await qb.getManyAndCount();

        const enriched = await Promise.all(
            doctors.map(async (doc) => {
                const ratingResult = await reviewRepo()
                    .createQueryBuilder('review')
                    .select('AVG(review.rating)', 'avg')
                    .addSelect('COUNT(review.id)', 'count')
                    .where('review.doctor.id = :id', { id: doc.id })
                    .getRawOne()

                return {
                    ...doc,
                    averageRating: parseFloat(ratingResult.avg) || 0,
                    totalReviews: parseInt(ratingResult.count) || 0,
                }
            })
        )

        return res.status(200).json({
            doctors: enriched,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum)
            }
        })
    }
    catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

// get single doctor
export const getDoctorProfile = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { id: req.params.id as string, approvalStatus: ApprovalStatus.APPROVED }, relations: ['user', 'department'] })
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        const ratingResult = await reviewRepo()
            .createQueryBuilder("review")
            .select("AVG(review.rating)", "avg")
            .addSelect("COUNT(review.id)", "count")
            .where("review.doctor.id = :id", { id: doctor.id })
            .getRawOne()

        const reviews = await reviewRepo().find({
            where: { doctor: { id: doctor.id } },
            relations: ["patient"],
            order: { createdAt: "DESC" },
            take: 5
        })

        return res.status(200).json({
            doctor: {
                ...doctor,
                averageRating: parseFloat(ratingResult.avg) || 0,
                totalReviews: parseInt(ratingResult.count) || 0,
            }
        })
    }
    catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

//generateSLot
const generateSlots = (start: string, end: string, intervalMinutes: number): string[] => {
    const slots: string[] = []

    const [startH, startM] = start.split(":").map(Number)
    const [endH, endM] = end.split(":").map(Number)

    let current = startH * 60 + startM
    const endTotal = endH * 60 + endM

    while (current < endTotal) {
        const h = Math.floor(current / 60).toString().padStart(2, "0")
        const m = (current % 60).toString().padStart(2, "0")
        slots.push(`${h}:${m}`)
        current += intervalMinutes
    }

    return slots
}

//get availabe time slot
export const getAvailableSlots = async (req: AuthRequest, res: Response) => {
    try {
        const { date } = req.query;
        if (!date) return res.status(400).json({ message: 'Date query param requires (YYYY-MM-DD)' });

        const doctor = await doctorRepo().findOne({ where: { id: req.params.id as string, approvalStatus: ApprovalStatus.APPROVED } })
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        const allSlots = generateSlots("09:00", "17:00", 30)

        const booked = await appRepo().find({ where: { doctor: { id: req.params.id as string }, appointmentDate: date as string }, select: ['timeSlot'] });
        const bookedTimes = booked.map((a) => a.timeSlot)
        const slots = allSlots.map((slot: string) => ({
            time: slot,
            available: !bookedTimes.includes(slot)
        }))

        return res.status(200).json({ date, slots })
    }
    catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

// docotr dashboard
export const getDocotrDashboard = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } } })
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        const today = new Date().toISOString().split('T')[0]
        const monthStart = new Date()
        monthStart.setDate(1)
        monthStart.setHours(0, 0, 0, 0)

        const [todayAppointments, pendingPrescriptions, totalThisMonth, completedTotal, cancelledTotal] = await Promise.all([
            appRepo().find({ where: { doctor: { id: doctor.id }, appointmentDate: today, status: AppointmentStatus.CONFIRMED }, relations: ['patient'], order: { timeSlot: 'ASC' } }),

            appRepo()
                .createQueryBuilder("a")
                .leftJoinAndSelect("a.patient", "patient")
                .leftJoinAndSelect("a.prescription", "prescription")
                .where("a.doctor.id = :id", { id: doctor.id })
                .andWhere("a.status = :status", { status: AppointmentStatus.COMPLETED })
                .andWhere("prescription.id IS NULL")
                .orderBy("a.appointmentDate", "DESC")
                .getMany(),

            appRepo()
                .createQueryBuilder("a")
                .where("a.doctor.id = :id", { id: doctor.id })
                .andWhere("a.createdAt >= :start", { start: monthStart })
                .getCount(),

            appRepo().count({
                where: {
                    doctor: { id: doctor.id },
                    status: AppointmentStatus.COMPLETED,
                },
            }),

            appRepo().count({
                where: {
                    doctor: { id: doctor.id },
                    status: AppointmentStatus.CANCELLED,
                },
            }),
        ])

        const totalHandled = completedTotal + cancelledTotal
        const completionRate = totalHandled > 0 ? Math.round((completedTotal / totalHandled) * 100) : 0

        // most suggested lab test
        const labSuggestion = await AppDataSource
            .getRepository(Prescription)
            .createQueryBuilder("p")
            .select("p.suggestedTestType", "testType")
            .addSelect("COUNT(*)", "count")
            .where("p.doctor.id = :id", { id: doctor.id })
            .andWhere("p.labTestSuggested = true")
            .groupBy("p.suggestedTestType")
            .orderBy("count", "DESC")
            .limit(1)
            .getRawOne()

        return res.status(200).json({
            dashboard: {
                todayAppointments,
                pendingPrescriptions,
                stats: {
                    totalThisMonth,
                    completedTotal,
                    completionRate,
                    mostSuggestedTest: labSuggestion?.testType || "N/A",
                },
            },
        })
    }
    catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

// get dcotor appointment with filters
export const getDoctorAppointments = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } } })
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' })

        const { status, date } = req.query;
        const qb = appRepo()
            .createQueryBuilder('a')
            .leftJoinAndSelect('a.patient', 'patient')
            .leftJoinAndSelect("a.department", "department")
            .leftJoinAndSelect("a.prescription", "prescription")
            .where("a.doctor.id = :id", { id: doctor.id })
            .orderBy("a.appointmentDate", "DESC")
            .addOrderBy("a.timeSlot", "ASC")

        if (status) qb.andWhere('a.status = :status', { status });

        if (date) qb.andWhere('a.appointmentDate= :date', { date });

        const appointments = await qb.getMany()
        return res.status(200).json({ appointments })
    }
    catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

// doctor marks appointment as complete
export const markAppointmentComplete = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } } })
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' })

        const appointment = await appRepo().findOne({ where: { id: req.params.id as string, doctor: { id: doctor.id } }, relations: ['doctor'] })
        if (!appointment || appointment.doctor.id !== doctor.id) return res.status(404).json({ message: 'Appointment not found' })

        if (appointment.status !== AppointmentStatus.CONFIRMED) return res.status(400).json({ message: `Cannot complete an appointment with status: ${appointment.status}` })

        appointment.status = AppointmentStatus.COMPLETED
        await appRepo().save(appointment)

        return res.status(200).json({
            message: "Appointment marked as completed",
            appointment,
        })
    }
    catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

// doctors marks patient as no-show
export const markNoShow = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({
            where: { user: { id: req.user?.id } }
        })
        if (!doctor) return res.status(404).json({ message: "Doctor profile not found" })

        const appointment = await appRepo().findOne({
            where: { id: req.params.id as string, doctor: { id: doctor.id } }
        })
        if (!appointment) return res.status(404).json({ message: "Appointment not found" })

        if (appointment.status !== AppointmentStatus.CONFIRMED) {
            return res.status(400).json({
                message: "Can only mark confirmed appointments as no-show"
            })
        }

        appointment.status = AppointmentStatus.NO_SHOW
        await appRepo().save(appointment)

        return res.status(200).json({ message: "Appointment marked as no-show" })

    } catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

// doctor update profile
export const updateDoctorProfile = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } }, relations: ['user'] })
        if (!doctor) return res.status(404).json({ message: "Doctor profile not found" })

        const {
            bio,
            consultationFee,
            experienceYears,
            qualification,
            specialization,
        } = req.body

        if (bio !== undefined) doctor.bio = bio
        if (consultationFee !== undefined) doctor.consultationFee = Number(consultationFee)
        if (experienceYears !== undefined) doctor.experienceYears = Number(experienceYears)
        if (qualification !== undefined) doctor.qualification = qualification
        if (specialization !== undefined) doctor.specialization = specialization

        await doctorRepo().save(doctor)

        return res.status(200).json({
            message: "Profile updated",
            doctor,
        })
    }
    catch (err) {
        res.status(500).json({ message: `Server error: ${err}` })
    }
}

// doctor view their own profile
export const getOwnProfile = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } }, relations: ['user', 'department'] })
        if (!doctor) return res.status(404).json({ message: "Doctor profile not found" })

        return res.status(200).json({ doctor })
    }
    catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}