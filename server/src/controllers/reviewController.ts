import { AppDataSource } from "../config/database";
import { Appointment, AppointmentStatus } from "../entities/Appointment";
import { Doctor } from "../entities/Doctor";
import { Review } from "../entities/Review";
import { AuthRequest } from "../middlewares/authMiddleware";
import { Response } from "express";

const reviewRepo = () => AppDataSource.getRepository(Review)
const appRepo = () => AppDataSource.getRepository(Appointment)
const doctorRepo = () => AppDataSource.getRepository(Doctor)


//patient submits review 
export const createReview = async (req: AuthRequest, res: Response) => {
    try {
        const { appointmentId, rating, comment } = req.body
        if (!appointmentId || !rating) return res.status(400).json({ message: "appointmentId and rating are required" })

        const ratingNum = parseInt(rating)
        if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) return res.status(400).json({ message: "Rating must be a number between 1 and 5" })

        const appointment = await appRepo().findOne({ where: { id: appointmentId, patient: { id: req.user?.id } }, relations: ["doctor", "doctor.user"] })
        if (!appointment) return res.status(404).json({ message: "Appointment not found" })
        if (appointment.status !== AppointmentStatus.COMPLETED) return res.status(400).json({ message: "You can only review a completed appointment" })

        const existing = await reviewRepo().findOne({ where: { appointment: { id: appointmentId } } })
        if (existing) return res.status(400).json({ message: "You have already reviewed this appointment" })

        const review = reviewRepo().create({
            patient: { id: req.user?.id },
            doctor: { id: appointment.doctor.id },
            appointment: { id: appointmentId },
            rating: ratingNum,
            comment: comment || null,
        })

        await reviewRepo().save(review)

        return res.status(201).json({
            message: "Review submitted successfully",
            review,
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//get all reviews for a doctor
export const getDoctorReviews = async (req: AuthRequest, res: Response) => {
    try {
        const { page = "1", limit = "10" } = req.query
        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const doctor = await doctorRepo().findOne({ where: { id: req.params.doctorId as string } })
        if (!doctor) return res.status(404).json({ message: "Doctor not found" })

        const [reviews, total] = await reviewRepo()
            .createQueryBuilder("r")
            .leftJoinAndSelect("r.patient", "patient")
            .where("r.doctor.id = :id", { id: req.params.doctorId })
            .orderBy("r.createdAt", "DESC")
            .skip(skip)
            .take(limitNum)
            .getManyAndCount()


        const ratingResult = await reviewRepo()
            .createQueryBuilder("r")
            .select("AVG(r.rating)", "avg")
            .addSelect("COUNT(r.id)", "count")
            .where("r.doctor.id = :id", { id: req.params.doctorId })
            .getRawOne()

        return res.status(200).json({
            reviews,
            averageRating: parseFloat(ratingResult.avg) || 0,
            totalReviews: parseInt(ratingResult.count) || 0,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum),
            },
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//patient views their own submitted reviews
export const getMyReviews = async (req: AuthRequest, res: Response) => {
    try {
        const reviews = await reviewRepo().find({ where: { patient: { id: req.user?.id } }, relations: ["doctor", "doctor.user", "appointment"], order: { createdAt: "DESC" }, })
        return res.status(200).json({ reviews })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

// check if a review exist for a given appointemnt
export const getReviewByAppointment = async (req: AuthRequest, res: Response) => {
    try {
        const review = await reviewRepo().findOne({ where: { appointment: { id: req.params.appointmentId as string }, patient: { id: req.user?.id } }, relations: ["doctor", "doctor.user"] })
        return res.status(200).json({
            reviewed: !!review,
            review: review || null,
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}