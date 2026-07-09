import { AppDataSource } from "../config/database"
import { Appointment, AppointmentStatus } from "../entities/Appointment"
import { Department } from "../entities/Department"
import { Doctor } from "../entities/Doctor"
import { LabBooking, LabBookingStatus } from "../entities/LabBooking"
import { Payment, PaymentTransactionStatus } from "../entities/Payment"
import { Prescription } from "../entities/Prescription"
import { Review } from "../entities/Review"
import { User, UserRole } from "../entities/User"
import { Response } from "express"
import { AuthRequest } from "../middlewares/authMiddleware"


const appRepo = () => AppDataSource.getRepository(Appointment)
const labRepo = () => AppDataSource.getRepository(LabBooking)
const paymentRepo = () => AppDataSource.getRepository(Payment)
const doctorRepo = () => AppDataSource.getRepository(Doctor)
const userRepo = () => AppDataSource.getRepository(User)
const deptRepo = () => AppDataSource.getRepository(Department)
const presRepo = () => AppDataSource.getRepository(Prescription)
const reviewRepo = () => AppDataSource.getRepository(Review)

//full hospital analytics
export const getAdminAnalytics = async (req: AuthRequest, res: Response) => {
    try {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const todayStr = today.toISOString().split("T")[0]
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        weekAgo.setHours(0, 0, 0, 0)

        const monthAgo = new Date()
        monthAgo.setDate(monthAgo.getDate() - 30)
        monthAgo.setHours(0, 0, 0, 0)

        const [totalPatients, totalDoctors, totalDepartments, appointmentsToday, appointmentsThisWeek, pendingLabTests, pendingDoctorApprovals] = await Promise.all([
            userRepo().count({ where: { role: UserRole.PATIENT } }),
            userRepo().count({ where: { role: UserRole.DOCTOR } }),
            deptRepo().count(),
            appRepo()
                .createQueryBuilder("a")
                .where("a.appointmentDate = :today", { today: todayStr })
                .getCount(),

            appRepo()
                .createQueryBuilder("a")
                .where("a.createdAt >= :weekAgo", { weekAgo })
                .getCount(),

            labRepo().count({ where: { status: LabBookingStatus.CONFIRMED } }),

            doctorRepo().count({ where: { approvalStatus: "PENDING" as any } }),
        ])

        const revenueRaw = await paymentRepo()
            .createQueryBuilder("p")
            .select("p.paymentType", "type")
            .addSelect("SUM(p.amount)", "total")
            .where("p.status = :status", {
                status: PaymentTransactionStatus.SUCCESS
            })
            .andWhere("p.createdAt >= :weekAgo", { weekAgo })
            .groupBy("p.paymentType")
            .getRawMany()

        const revenue = { appointment: 0, lab: 0, total: 0 }
        revenueRaw.forEach((r) => {
            const amt = parseFloat(r.total) || 0
            if (r.type === "APPOINTMENT") revenue.appointment = amt
            if (r.type === "LAB_BOOKING") revenue.lab = amt
            revenue.total += amt
        })


        const dailyAppointments = await appRepo()
            .createQueryBuilder("a")
            .select("DATE(a.appointmentDate)", "date")
            .addSelect("COUNT(*)", "count")
            .where("a.appointmentDate >= :weekAgo", {
                weekAgo: weekAgo.toISOString().split("T")[0]
            })
            .groupBy("DATE(a.appointmentDate)")
            .orderBy("date", "ASC")
            .getRawMany()


        const departmentStats = await appRepo()
            .createQueryBuilder("a")
            .select("department.name", "name")
            .addSelect("COUNT(a.id)", "count")
            .leftJoin("a.department", "department")
            .where("a.createdAt >= :monthAgo", { monthAgo })
            .groupBy("department.name")
            .orderBy("count", "DESC")
            .limit(5)
            .getRawMany()

        const labStats = await labRepo()
            .createQueryBuilder("lb")
            .select("lb.testType", "testType")
            .addSelect("COUNT(*)", "count")
            .where("lb.createdAt >= :monthAgo", { monthAgo })
            .groupBy("lb.testType")
            .orderBy("count", "DESC")
            .getRawMany()

        const statusBreakdown = await appRepo()
            .createQueryBuilder("a")
            .select("a.status", "status")
            .addSelect("COUNT(*)", "count")
            .where("a.createdAt >= :monthAgo", { monthAgo })
            .groupBy("a.status")
            .getRawMany()

        return res.status(200).json({
            analytics: {
                overview: {
                    totalPatients,
                    totalDoctors,
                    totalDepartments,
                    appointmentsToday,
                    appointmentsThisWeek,
                    pendingLabTests,
                    pendingDoctorApprovals,
                },
                revenue,
                charts: {
                    dailyAppointments,
                    departmentStats,
                    labStats,
                    statusBreakdown,
                },
            },
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//doctor analytics
export const getDoctorAnalytics = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } } })
        if (!doctor) return res.status(404).json({ message: "Doctor profile not found" })

        const monthStart = new Date()
        monthStart.setDate(1)
        monthStart.setHours(0, 0, 0, 0)

        const sixMonthsAgo = new Date()
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
        sixMonthsAgo.setHours(0, 0, 0, 0)

        const [totalAppointments, appointmentsThisMonth, completedTotal, cancelledTotal, totalPrescriptions, averageRatingRaw] = await Promise.all([
            appRepo().count({ where: { doctor: { id: doctor.id } } }),

            appRepo()
                .createQueryBuilder("a")
                .where("a.doctor.id = :id", { id: doctor.id })
                .andWhere("a.createdAt >= :start", { start: monthStart })
                .getCount(),

            appRepo().count({ where: { doctor: { id: doctor.id }, status: AppointmentStatus.COMPLETED } }),
            appRepo().count({ where: { doctor: { id: doctor.id }, status: AppointmentStatus.CANCELLED } }),

            presRepo().count({ where: { doctor: { id: doctor.id } } }),

            reviewRepo()
                .createQueryBuilder("r")
                .select("AVG(r.rating)", "avg")
                .addSelect("COUNT(r.id)", "count")
                .where("r.doctor.id = :id", { id: doctor.id })
                .getRawOne(),
        ])


        const totalHandled = completedTotal + cancelledTotal
        const completionRate = totalHandled > 0 ? Math.round((completedTotal / totalHandled) * 100) : 0

        const topLabTest = await presRepo()
            .createQueryBuilder("p")
            .select("p.suggestedTestType", "testType")
            .addSelect("COUNT(*)", "count")
            .where("p.doctor.id = :id", { id: doctor.id })
            .andWhere("p.labTestSuggested = true")
            .groupBy("p.suggestedTestType")
            .orderBy("count", "DESC")
            .limit(1)
            .getRawOne()

        const monthlyTrend = await appRepo()
            .createQueryBuilder("a")
            .select("TO_CHAR(a.createdAt, 'YYYY-MM')", "month")
            .addSelect("COUNT(*)", "count")
            .where("a.doctor.id = :id", { id: doctor.id })
            .andWhere("a.createdAt >= :sixMonths", { sixMonths: sixMonthsAgo })
            .groupBy("TO_CHAR(a.createdAt, 'YYYY-MM')")
            .orderBy("month", "ASC")
            .getRawMany()

        const recentReviews = await reviewRepo().find({ where: { doctor: { id: doctor.id } }, relations: ["patient"], order: { createdAt: "DESC" }, take: 5, })

        return res.status(200).json({
            analytics: {
                overview: {
                    totalAppointments,
                    appointmentsThisMonth,
                    completedTotal,
                    cancelledTotal,
                    completionRate,
                    totalPrescriptions,
                    averageRating: parseFloat(averageRatingRaw?.avg) || 0,
                    totalReviews: parseInt(averageRatingRaw?.count) || 0,
                    topLabTest: topLabTest?.testType || "N/A",
                },
                charts: {
                    monthlyTrend,
                },
                recentReviews,
            },
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}