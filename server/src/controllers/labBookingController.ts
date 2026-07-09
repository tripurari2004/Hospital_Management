import { AppDataSource } from "../config/database";
import { LabBooking, LabBookingStatus, LabPaymentStatus } from "../entities/LabBooking";
import { Payment, PaymentTransactionStatus, PaymentType } from "../entities/Payment";
import { LabTestType, Prescription } from "../entities/Prescription";
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { razorpay } from "../utils/razorpay";
import { NotificationType } from "../entities/Notification";
import { notify } from "../utils/notification";
import crypto from "crypto"

const labRepo = () => AppDataSource.getRepository(LabBooking)
const prescriptionRepo = () => AppDataSource.getRepository(Prescription)
const paymentRepo = () => AppDataSource.getRepository(Payment)

const LAB_PRICES: Record<string, number> = {
    BLOOD_TEST: 300,
    URINE_TEST: 200,
    XRAY: 500,
    MRI: 2500,
}

const LAB_NAMES: Record<string, string> = {
    BLOOD_TEST: "Hematology Lab",
    URINE_TEST: "Biochemistry Lab",
    XRAY: "Radiology Lab",
    MRI: "MRI Scan Centre",
}

// available lab slots
const generateLabSlots = (start: string, end: string, intervalMinutes: number): string[] => {
    const slots: string[] = []
    const [sh, sm] = start.split(":").map(Number)
    const [eh, em] = end.split(":").map(Number)
    let current = sh * 60 + sm
    const endTotal = eh * 60 + em

    while (current < endTotal) {
        const h = Math.floor(current / 60).toString().padStart(2, "0")
        const m = (current % 60).toString().padStart(2, "0")
        slots.push(`${h}:${m}`)
        current += intervalMinutes
    }
    return slots
}

// get available slot with filter option
export const getLabSlots = async (req: AuthRequest, res: Response) => {
    try {
        const { testType, date } = req.query

        if (!testType || !date) {
            return res.status(400).json({
                message: "testType and date are required"
            })
        }

        if (!Object.keys(LAB_PRICES).includes(testType as string)) {
            return res.status(400).json({
                message: `Invalid testType. Must be one of: ${Object.keys(LAB_PRICES).join(", ")}`
            })
        }

        const allSlots = generateLabSlots("08:00", "16:00", 20)

        const booked = await labRepo()
            .createQueryBuilder("lb")
            .select("lb.slotTime")
            .where("lb.testType = :testType", { testType })
            .andWhere("lb.slotDate = :date", { date })
            .andWhere("lb.status IN (:...statuses)", {
                statuses: [LabBookingStatus.CONFIRMED, LabBookingStatus.PENDING]
            })
            .getMany()

        const bookedTimes = booked.map((b) => b.slotTime)

        const slots = allSlots.map((slot) => ({
            time: slot,
            available: !bookedTimes.includes(slot),
        }))

        return res.status(200).json({
            testType,
            date,
            labName: LAB_NAMES[testType as string],
            price: LAB_PRICES[testType as string],
            slots,
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

// patient creates lab booking with payment
export const createLabBooking = async (req: AuthRequest, res: Response) => {
    try {
        const { prescriptionId, slotDate, slotTime } = req.body

        if (!prescriptionId || !slotDate || !slotTime) {
            return res.status(400).json({
                message: "prescriptionId, slotDate and slotTime are required"
            })
        }

        const prescription = await prescriptionRepo().findOne({
            where: {
                id: prescriptionId,
                patient: { id: req.user?.id },
            },
            relations: ["patient", "doctor", "doctor.user", "labBookings"],
        })

        if (!prescription) {
            return res.status(404).json({
                message: "Prescription not found"
            })
        }

        if (!prescription.labTestSuggested) {
            return res.status(400).json({
                message: "This prescription has no lab test suggestion"
            })
        }

        if (prescription.suggestedTestType === LabTestType.NONE) {
            return res.status(400).json({
                message: "No test type specified in this prescription"
            })
        }

        const existingActive = prescription.labBookings?.find(
            (lb) => [
                LabBookingStatus.PENDING,
                LabBookingStatus.CONFIRMED,
            ].includes(lb.status)
        )

        if (existingActive) {
            return res.status(400).json({
                message: "You already have an active lab booking for this prescription"
            })
        }

        const slotTaken = await labRepo().findOne({
            where: {
                testType: prescription.suggestedTestType,
                slotDate,
                slotTime,
                status: LabBookingStatus.CONFIRMED,
            },
        })

        if (slotTaken) {
            return res.status(400).json({
                message: "This slot is already booked. Please choose another time."
            })
        }

        const testType = prescription.suggestedTestType
        const amount = LAB_PRICES[testType]

        if (!amount) {
            return res.status(400).json({
                message: "Invalid test type in prescription"
            })
        }

        const order = await razorpay.orders.create({
            amount: amount * 100,
            currency: "INR",
            receipt: `lab_${Date.now()}`,
        })

        const labBooking = labRepo().create({
            patient: { id: req.user?.id },
            prescription: { id: prescriptionId },
            testType,
            labName: LAB_NAMES[testType],
            slotDate,
            slotTime,
            status: LabBookingStatus.PENDING,
            paymentStatus: LabPaymentStatus.PENDING,
            paymentAmount: amount,
            razorpayOrderId: order.id,
        })

        await labRepo().save(labBooking)

        await paymentRepo().save(
            paymentRepo().create({
                patient: { id: req.user?.id },
                paymentType: PaymentType.LAB_BOOKING,
                bookingId: labBooking.id,
                amount,
                status: PaymentTransactionStatus.PENDING,
                razorpayOrderId: order.id,
            })
        )

        return res.status(201).json({
            message: "Lab booking created. Complete payment to confirm.",
            labBookingId: labBooking.id,
            testType,
            labName: LAB_NAMES[testType],
            slotDate,
            slotTime,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
            },
            razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

// verify payment
export const verifyLabPayment = async (req: AuthRequest, res: Response) => {
    try {
        const { labBookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body

        if (!labBookingId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
            return res.status(400).json({ message: "All payment fields required" })
        }

        const body = razorpayOrderId + "|" + razorpayPaymentId
        const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET as string).update(body).digest("hex")

        if (expected !== razorpaySignature) return res.status(400).json({ message: "Payment verification failed. Invalid signature." })

        const labBooking = await labRepo().findOne({
            where: {
                id: labBookingId,
                patient: { id: req.user?.id },
                razorpayOrderId: razorpayOrderId,
            },
            relations: [
                "patient",
                "prescription",
                "prescription.doctor",
                "prescription.doctor.user",
            ],
        })

        if (!labBooking) return res.status(404).json({ message: "Lab booking not found" })

        if (labBooking.status === LabBookingStatus.CONFIRMED) return res.status(400).json({ message: "Lab booking already confirmed" })

        labBooking.status = LabBookingStatus.CONFIRMED
        labBooking.paymentStatus = LabPaymentStatus.SUCCESS
        labBooking.razorpayPaymentId = razorpayPaymentId
        await labRepo().save(labBooking)

        await paymentRepo().update(
            { razorpayOrderId },
            {
                status: PaymentTransactionStatus.SUCCESS,
                razorpayPaymentId: razorpayPaymentId,
            }
        )

        await notify(
            req.user?.id as string,
            "Lab Booking Confirmed",
            `Your ${labBooking.testType.replace("_", " ")} at ${labBooking.labName} is confirmed for ${labBooking.slotDate} at ${labBooking.slotTime}.`,
            NotificationType.LAB_BOOKING_CONFIRMED
        )

        return res.status(200).json({
            message: "Payment verified. Lab booking confirmed.",
            labBooking,
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//patient view their own lab booking
export const getMyLabBookings = async (req: AuthRequest, res: Response) => {
    try {
        const { status, page = "1", limit = "10" } = req.query
        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const qb = labRepo()
            .createQueryBuilder("lb")
            .leftJoinAndSelect("lb.prescription", "prescription")
            .leftJoinAndSelect("prescription.doctor", "doctor")
            .leftJoinAndSelect("doctor.user", "doctorUser")
            .where("lb.patient.id = :id", { id: req.user?.id })
            .orderBy("lb.slotDate", "DESC")
            .addOrderBy("lb.slotTime", "ASC")
            .skip(skip)
            .take(limitNum)

        if (status) qb.andWhere("lb.status = :status", { status })

        const [labBookings, total] = await qb.getManyAndCount()

        return res.status(200).json({
            labBookings,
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

// get single lab booking detail
export const getLabBookingById = async (req: AuthRequest, res: Response) => {
    try {
        const labBooking = await labRepo().findOne({
            where: { id: req.params.id as string },
            relations: [
                "patient",
                "prescription",
                "prescription.doctor",
                "prescription.doctor.user",
            ],
        })

        if (!labBooking) return res.status(404).json({ message: "Lab booking not found" })

        if (labBooking.patient.id !== req.user?.id) return res.status(403).json({ message: "Access denied" })

        return res.status(200).json({ labBooking })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

// cancel lab booking
export const cancelLabBooking = async (req: AuthRequest, res: Response) => {
    const queryRunner = AppDataSource.createQueryRunner()
    await queryRunner.connect()
    await queryRunner.startTransaction()

    try {
        const labBooking = await labRepo().findOne({
            where: { id: req.params.id as string, patient: { id: req.user?.id } },
            relations: ["patient"],
        })

        if (!labBooking) {
            await queryRunner.rollbackTransaction()
            return res.status(404).json({ message: "Lab booking not found" })
        }

        if (labBooking.status === LabBookingStatus.CANCELLED) {
            await queryRunner.rollbackTransaction()
            return res.status(400).json({ message: "Already cancelled" })
        }

        if (labBooking.status === LabBookingStatus.COMPLETED) {
            await queryRunner.rollbackTransaction()
            return res.status(400).json({
                message: "Cannot cancel a completed lab booking"
            })
        }

        let refundId: string | null = null

        if (
            labBooking.paymentStatus === LabPaymentStatus.SUCCESS &&
            labBooking.razorpayPaymentId
        ) {
            const refund = await razorpay.payments.refund(
                labBooking.razorpayPaymentId,
                { amount: Math.round(labBooking.paymentAmount * 100) }
            )
            refundId = refund.id
        }

        labBooking.status = LabBookingStatus.CANCELLED
        labBooking.paymentStatus = refundId ? LabPaymentStatus.REFUNDED : labBooking.paymentStatus

        await queryRunner.manager.save(labBooking)

        if (refundId) {
            await queryRunner.manager.update(
                Payment,
                { bookingId: labBooking.id, paymentType: PaymentType.LAB_BOOKING },
                { status: PaymentTransactionStatus.REFUNDED, refundId }
            )
        }

        await queryRunner.commitTransaction()

        await notify(
            req.user?.id as string,
            "Lab Booking Cancelled",
            refundId ? `Your lab booking has been cancelled. Refund of ₹${labBooking.paymentAmount} will be processed in 5-7 business days.` : "Your lab booking has been cancelled.",
            NotificationType.APPOINTMENT_CANCELLED
        )

        return res.status(200).json({
            message: refundId ? "Lab booking cancelled. Refund initiated." : "Lab booking cancelled.",
            refundId,
        })

    } catch (err) {
        await queryRunner.rollbackTransaction()
        return res.status(500).json({ message: "Server error", error: err })
    } finally {
        await queryRunner.release()
    }
}

// admin marks lab booking as completed
export const completeLabBooking = async (req: AuthRequest, res: Response) => {
    try {
        const labBooking = await labRepo().findOne({ where: { id: req.params.id as string }, relations: ["patient"] })

        if (!labBooking) return res.status(404).json({ message: "Lab booking not found" })

        if (labBooking.status !== LabBookingStatus.CONFIRMED) {
            return res.status(400).json({
                message: "Only confirmed lab bookings can be marked complete"
            })
        }

        labBooking.status = LabBookingStatus.COMPLETED


        await labRepo().save(labBooking)

        await notify(
            labBooking.patient.id,
            "Lab Result Ready",
            `Your ${labBooking.testType.replace("_", " ")} result is ready. You can view and download it from your dashboard.`,
            NotificationType.LAB_RESULT_READY
        )

        return res.status(200).json({
            message: "Lab booking completed. Patient notified.",
            labBooking,
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

// admin view all lab booking with filter option
export const getAllLabBookings = async (req: AuthRequest, res: Response) => {
    try {
        const { status, testType, date, page = "1", limit = "10" } = req.query
        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const qb = labRepo()
            .createQueryBuilder("lb")
            .leftJoinAndSelect("lb.patient", "patient")
            .leftJoinAndSelect("lb.prescription", "prescription")
            .orderBy("lb.slotDate", "DESC")
            .addOrderBy("lb.slotTime", "ASC")
            .skip(skip)
            .take(limitNum)

        if (status) qb.andWhere("lb.status = :status", { status })
        if (testType) qb.andWhere("lb.testType = :testType", { testType })
        if (date) qb.andWhere("lb.slotDate = :date", { date })

        const [labBookings, total] = await qb.getManyAndCount()

        return res.status(200).json({
            labBookings,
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