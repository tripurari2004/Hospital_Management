import { AppDataSource } from "../config/database";
import { Appointment, AppointmentStatus, PaymentStatus } from "../entities/Appointment";
import { ApprovalStatus, Doctor } from "../entities/Doctor";
import { Payment, PaymentTransactionStatus, PaymentType } from "../entities/Payment";
import { AuthRequest } from "../middlewares/authMiddleware";
import { Response } from "express";
import { razorpay } from "../utils/razorpay";
import config from "../config/config";
import crypto from "crypto";
import { notify } from "../utils/notification";
import { NotificationType } from "../entities/Notification";

const appRepo = () => AppDataSource.getRepository(Appointment)
const doctorRepo = () => AppDataSource.getRepository(Doctor)
const paymentRep = () => AppDataSource.getRepository(Payment)

// create appointment and razorpay order
export const createAppointment = async (req: AuthRequest, res: Response) => {
    try {
        const { doctorId, departmentId, appointmentDate, timeSlot, reason } = req.body;
        if (!doctorId || !appointmentDate || !timeSlot) return res.status(404).json({ message: "Missing required fields" });

        const doctor = await doctorRepo().findOne({ where: { id: doctorId, approvalStatus: ApprovalStatus.APPROVED }, relations: ['user', 'department'] });
        if (!doctor) return res.status(404).json({ message: "Doctor not found" })

        const slotTaken = await appRepo().findOne({ where: { doctor: { id: doctorId }, appointmentDate: appointmentDate } })
        if (slotTaken) return res.status(400).json({ message: 'This slot is already booked. Please choose another time.' });

        const duplicate = await appRepo().findOne({ where: { patient: { id: req.user?.id }, doctor: { id: doctorId }, appointmentDate: appointmentDate, status: AppointmentStatus.CONFIRMED } })
        if (duplicate) return res.status(400).json({ message: "You already have a confirmed appointment with this doctor on this date." });

        const amountPaisa = Math.round(doctor.consultationFee * 100)
        const order = await razorpay.orders.create({
            amount: amountPaisa,
            currency: 'INR',
            receipt: `appt_${Date.now()}`
        })

        const appointment = appRepo().create({
            patient: { id: req.user?.id },
            doctor: { id: doctorId },
            department: { id: departmentId || doctor.department?.id },
            appointmentDate,
            timeSlot,
            reason,
            status: AppointmentStatus.PENDING,
            paymentStatus: PaymentStatus.PENDING,
            paymentAmount: doctor.consultationFee.toString(),
            razorpayOrderId: order.id,
        })
        await appRepo().save(appointment)

        const payment = paymentRep().create({
            patient: { id: req.user?.id as string },
            paymentType: PaymentType.APPOINTMENT,
            bookingId: appointment.id,
            amount: doctor.consultationFee,
            status: PaymentTransactionStatus.PENDING,
            razorpayOrderId: order.id,
        })
        await paymentRep().save(payment)

        return res.status(201).json({
            message: 'Appointment created. Complete payment to confirm',
            appointmentId: appointment.id,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
            },
            razorpayKeyId: config.RAZORPAY_KEY_ID
        })

    } catch (err) {
        return res.status(500).json({ message: 'Internal server error' })
    }
}

//verify razorpay and confirm appointment
export const verifyPayment = async (req: AuthRequest, res: Response) => {
    try {
        const { appointmentId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
        if (!appointmentId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) return res.status(400).json({ message: "All payment fields required" });

        const body = razorpayOrderId + '|' + razorpayPaymentId
        const expected = crypto.createHmac('sha256', config.RAZORPAY_KEY_SECRET).update(body).digest('hex')
        if (expected !== razorpaySignature) return res.status(400).json({ message: "Payment verification failed. Invalid signature." })

        const appointment = await appRepo().findOne({ where: { id: appointmentId, patient: { id: req.user?.id }, razorpayOrderId: razorpayOrderId }, relations: ['patient', 'doctor', 'doctor.user', 'department'] })
        if (!appointment) return res.status(404).json({ message: "Appointment not found" })

        if (appointment.status === AppointmentStatus.CONFIRMED) return res.status(400).json({ message: 'Appointment already confirmed' });
        appointment.status = AppointmentStatus.CONFIRMED
        appointment.paymentStatus = PaymentStatus.SUCCESS
        appointment.razorpayPaymentId = razorpayPaymentId
        await appRepo().save(appointment)
        await paymentRep().update({ razorpayOrderId }, { status: PaymentTransactionStatus.SUCCESS, razorpayPaymentId: razorpayPaymentId })
        await notify(req.user?.id as string, "Appointment Confiremend", `Your appointment with Dr. ${appointment.doctor.user.name} on ${appointment.appointmentDate} at ${appointment.timeSlot} is confirmed.`, NotificationType.BOOKING_CONFIRMED)
        await notify(appointment.doctor.user.id, "New Appointment", `You have a new appointment with ${appointment.patient.name} on ${appointment.appointmentDate} at ${appointment.timeSlot}.`, NotificationType.BOOKING_CONFIRMED)

        res.status(200).json({
            message: 'Payment Verified. Appointment confirmed',
            appointment
        })
    } catch (err) {
        return res.status(500).json({ message: 'Internal server error' })
    }
}

// get patient own appointment along with filter
export const getMyAppointment = async (req: AuthRequest, res: Response) => {
    try {
        const { status, page = '1', limit = '10' } = req.query;
        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const qb = appRepo()
            .createQueryBuilder('a')
            .leftJoinAndSelect("a.doctor", "doctor")
            .leftJoinAndSelect("doctor.user", "doctorUser")
            .leftJoinAndSelect("a.department", "department")
            .leftJoinAndSelect("a.prescription", "prescription")
            .where("a.patient.id = :id", { id: req.user?.id })
            .orderBy("a.appointmentDate", "DESC")
            .addOrderBy("a.timeSlot", "ASC")
            .skip(skip)
            .take(limitNum)

        if (status) qb.andWhere('a.status = :status', { status })

        const [appointments, total] = await qb.getManyAndCount()

        return res.status(200).json({
            appointments,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum),
            },
        })
    } catch (err) {
        return res.status(500).json({ message: 'Internal server error' })
    }
}

//get single appointment details
export const getAppointmentById = async (req: AuthRequest, res: Response) => {
    try {
        const appointment = await appRepo().findOne({ where: { id: req.params.id as string }, relations: ['patient', 'doctor', 'doctor.user', 'department', 'prescription'] })
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        const isPatient = appointment.patient.id === req.user?.id
        const isDoctor = appointment.doctor.user.id === req.user?.id

        if (!isPatient && !isDoctor) return res.status(403).json({ message: 'Access denied' })
        return res.status(200).json({ appointment })

    } catch (err) {
        return res.status(500).json({ message: 'Internal server error' })
    }
}

//cancel appointmennt with auto refund
export const cancelAppointment = async (req: AuthRequest, res: Response) => {
    const queryRunner = AppDataSource.createQueryRunner()
    await queryRunner.connect()
    await queryRunner.startTransaction()

    try {
        const appointment = await appRepo().findOne({
            where: {
                id: req.params.id as string,
                patient: { id: req.user?.id },
            },
            relations: ["patient", "doctor", "doctor.user"],
        })

        if (!appointment) {
            await queryRunner.rollbackTransaction()
            return res.status(404).json({ message: "Appointment not found" })
        }

        if (appointment.status === AppointmentStatus.CANCELLED) {
            await queryRunner.rollbackTransaction()
            return res.status(400).json({ message: "Appointment is already cancelled" })
        }

        if (appointment.status === AppointmentStatus.COMPLETED) {
            await queryRunner.rollbackTransaction()
            return res.status(400).json({ message: "Cannot cancel a completed appointment" })
        }

        let refundId: string | null = null

        if (
            appointment.paymentStatus === PaymentStatus.SUCCESS &&
            appointment.razorpayPaymentId
        ) {
            try {
                const amount = Number(appointment.paymentAmount)
                const refund = await razorpay.payments.refund(
                    appointment.razorpayPaymentId,
                    { amount: Math.round(amount * 100) }
                )
                refundId = refund.id
            } catch (refundErr: any) {
                console.log("Refund failed (test mode):", refundErr?.error?.description)
            }
        }

        appointment.status = AppointmentStatus.CANCELLED
        appointment.paymentStatus = refundId
            ? PaymentStatus.REFUNDED
            : appointment.paymentStatus

        await queryRunner.manager.save(appointment)

        if (refundId) {
            await queryRunner.manager.update(
                Payment,
                { bookingId: appointment.id, paymentType: PaymentType.APPOINTMENT },
                { status: PaymentTransactionStatus.REFUNDED, refundId }
            )
        }

        await queryRunner.commitTransaction()

        await notify(
            req.user?.id as string,
            "Appointment Cancelled",
            refundId
                ? `Your appointment has been cancelled. Refund of ₹${appointment.paymentAmount} will be processed in 5-7 business days.`
                : "Your appointment has been cancelled.",
            NotificationType.APPOINTMENT_CANCELLED
        )

        await notify(
            appointment.doctor.user.id,
            "Appointment Cancelled",
            `Appointment with ${appointment.patient.name} on ${appointment.appointmentDate} at ${appointment.timeSlot} has been cancelled.`,
            NotificationType.APPOINTMENT_CANCELLED
        )

        return res.status(200).json({
            message: refundId
                ? "Appointment cancelled. Refund initiated."
                : "Appointment cancelled.",
            refundId,
        })

    } catch (err) {
        await queryRunner.rollbackTransaction()
        return res.status(500).json({ message: "Server error", error: err })
    } finally {
        await queryRunner.release()
    }
}

// get patient appointment data
export const getPatientDashboard = async (req: AuthRequest, res: Response) => {
    try {
        const patientId = req.user?.id as string
        const [upcoming, pendingActions, recentPrescritpion] = await Promise.all([
            appRepo()
                .createQueryBuilder("a")
                .leftJoinAndSelect("a.doctor", "doctor")
                .leftJoinAndSelect("doctor.user", "doctorUser")
                .leftJoinAndSelect("a.department", "department")
                .where("a.patient.id = :id", { id: patientId })
                .andWhere("a.status = :status", { status: AppointmentStatus.CONFIRMED })
                .andWhere("a.appointmentDate >= :today", {
                    today: new Date().toISOString().split("T")[0]
                })
                .orderBy("a.appointmentDate", "ASC")
                .addOrderBy("a.timeSlot", "ASC")
                .take(5)
                .getMany(),


            appRepo()
                .createQueryBuilder("a")
                .leftJoinAndSelect("a.doctor", "doctor")
                .leftJoinAndSelect("doctor.user", "doctorUser")
                .leftJoinAndSelect("a.prescription", "prescription")
                .leftJoinAndSelect("prescription.labBookings", "labBookings")
                .where("a.patient.id = :id", { id: patientId })
                .andWhere("a.status = :status", { status: AppointmentStatus.COMPLETED })
                .andWhere("prescription.labTestSuggested = true")
                .andWhere("labBookings.id IS NULL")
                .orderBy("a.appointmentDate", "DESC")
                .getMany(),


            appRepo()
                .createQueryBuilder("a")
                .leftJoinAndSelect("a.doctor", "doctor")
                .leftJoinAndSelect("doctor.user", "doctorUser")
                .leftJoinAndSelect("a.prescription", "prescription")
                .where("a.patient.id = :id", { id: patientId })
                .andWhere("a.status = :status", { status: AppointmentStatus.COMPLETED })
                .andWhere("prescription.id IS NOT NULL")
                .orderBy("a.appointmentDate", "DESC")
                .take(3)
                .getMany(),
        ])

        return res.status(200).json({
            dashboard: {
                upcomingAppointments: upcoming,
                pendingLabActions: pendingActions,
                recentPrescritpion,
            }
        })
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}