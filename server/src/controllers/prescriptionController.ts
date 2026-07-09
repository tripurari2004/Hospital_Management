import { AppDataSource } from "../config/database";
import { Appointment, AppointmentStatus } from "../entities/Appointment";
import { Doctor } from "../entities/Doctor";
import { LabTestType, Prescription } from "../entities/Prescription";
import { AuthRequest } from "../middlewares/authMiddleware";
import { Response } from "express";
import { notify } from "../utils/notification";
import { NotificationType } from "../entities/Notification";


const prescriptionRepo = () => AppDataSource.getRepository(Prescription)
const appRepo = () => AppDataSource.getRepository(Appointment)
const doctorRepo = () => AppDataSource.getRepository(Doctor)

//write prescription for a complete appointment
export const createPrescription = async (req: AuthRequest, res: Response) => {
    try {
        const { appointmentId, medicines, notes, labTestSuggested, suggestedTestType, labTestNotes } = req.body;
        if (!appointmentId) return res.status(400).json({ message: 'Appointment is required' })
        if (!medicines || !Array.isArray(medicines) || medicines.length === 0) return res.status(400).json({ message: 'At least one medicine is required' })

        for (const med of medicines) {
            if (!med.name || !med.dosage || !med.duration) return res.status(400).json({ message: 'Each medicine must have name, dosage, and duration' })
        }
        if (labTestSuggested && !suggestedTestType) return res.status(400).json({ message: 'SuggestedTestType is required when labTestSuggested is true' })
        if (suggestedTestType && !Object.values(LabTestType).includes(suggestedTestType)) return res.status(400).json({ message: `Invalid test type. Must be one of: ${Object.values(LabTestType).join(',')}` });

        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } }, relations: ['user'] });
        if (!doctor) return res.status(404).json({ message: "Doctor profile not found" });

        const appointment = await appRepo().findOne({ where: { id: appointmentId, doctor: { id: doctor.id } }, relations: ['patient', 'doctor', 'doctor.user', 'prescription'] })
        if (!appointment) return res.status(400).json({ message: "Appointment not found or does not belong to you" });

        if (appointment.status !== AppointmentStatus.COMPLETED) return res.status(400).json({ message: "Prescription can only be written for completed appointments" });
        if (appointment.prescription) return res.status(400).json({ message: "Prescription already exists for this appointment. Use update instead." });

        const prescription = prescriptionRepo().create({
            appointment: { id: appointmentId },
            patient: { id: appointment.patient.id },
            doctor: { id: doctor.id },
            medicines,
            notes: notes || null,
            labTestSuggested: labTestSuggested || false,
            suggestedTestType: labTestSuggested ? suggestedTestType : LabTestType.NONE,
            labTestNote: labTestNotes || null,
            viewedByPatient: false
        })
        await prescriptionRepo().save(prescription)

        await notify(appointment.patient.id, 'Prescription Ready', `Dr. ${doctor.user.name} has written your prescription. You can view it in your dashboard.`, NotificationType.BOOKING_CONFIRMED)
        if (labTestSuggested && suggestedTestType !== LabTestType.NONE) {
            await notify(appointment.patient.id, 'Lab Test Suggested', `Dr. ${doctor.user.name} has suggested a ${formatTestType(suggestedTestType)}. Please pay and book your lab slot from your dashboard.`, NotificationType.LAB_TEST_SUGGESTED)
        }

        return res.status(201).json({
            message: 'Prescription created successfully',
            prescription
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

const formatTestType = (type: string): string => {
    const map: Record<string, string> = {
        BLOOD_TEST: "Blood Test",
        URINE_TEST: "Urine Test",
        XRAY: "X-Ray",
        MRI: "MRI Scan",
    }
    return map[type] || type
}

//update prescription
export const updatePrescription = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } } })
        if (!doctor) return res.status(404).json({ message: "Doctor profile not found" })

        const prescription = await prescriptionRepo().findOne({ where: { id: req.params.id as string, doctor: { id: doctor.id } }, relations: ['appointment', 'patient'] });
        if (!prescription) return res.status(404).json({ message: "Prescription not found or does not belong to you" });

        if (prescription.viewedByPatient) return res.status(400).json({ message: "Cannot edit prescription after patient has viewed it" });

        const { medicines, notes, labTestSuggested, suggestedTestType, labTestNotes } = req.body;
        if (medicines !== undefined) {
            if (!Array.isArray(medicines) || medicines.length === 0) return res.status(400).json({ message: "At least one medicine is required" });
            for (const med of medicines) {
                if (!med.name || !med.dosage || !med.duration) return res.status(400).json({ message: 'Each medicine must have name, dosage, and duration' })
            }
            prescription.medicines = medicines
        }

        if (notes !== undefined) prescription.notes = notes
        if (labTestNotes !== undefined) prescription.labTestNote = labTestNotes
        if (labTestSuggested !== undefined) {
            prescription.labTestSuggested = labTestSuggested

            if (labTestSuggested && !suggestedTestType) {
                return res.status(400).json({
                    message: "suggestedTestType required when labTestSuggested is true"
                })
            }

            prescription.suggestedTestType = labTestSuggested ? suggestedTestType : LabTestType.NONE

            await prescriptionRepo().save(prescription)

            return res.status(200).json({
                message: 'Prescription updated successfully',
                prescription
            })
        }

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//view a single prescription
export const getPrescriptionById = async (req: AuthRequest, res: Response) => {
    try {
        const prescription = await prescriptionRepo().findOne({ where: { id: req.params.id as string }, relations: ["appointment", "appointment.department", "patient", "doctor", "doctor.user", "doctor.department", "labBookings",] })

        if (!prescription) return res.status(404).json({ message: "Prescription not found" })

        const isPatient = prescription.patient.id === req.user?.id
        const isDoctor = prescription.doctor.user.id === req.user?.id

        if (!isPatient && !isDoctor) return res.status(403).json({ message: "Access denied" })

        if (isPatient && !prescription.viewedByPatient) {
            prescription.viewedByPatient = true
            await prescriptionRepo().save(prescription)
        }

        return res.status(200).json({ prescription })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//patient views all their prescription with filter
export const getMyPrescriptions = async (req: AuthRequest, res: Response) => {
    try {
        const { page = "1", limit = "10" } = req.query
        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const [prescriptions, total] = await prescriptionRepo()
            .createQueryBuilder("p")
            .leftJoinAndSelect("p.doctor", "doctor")
            .leftJoinAndSelect("doctor.user", "doctorUser")
            .leftJoinAndSelect("doctor.department", "department")
            .leftJoinAndSelect("p.appointment", "appointment")
            .leftJoinAndSelect("p.labBookings", "labBookings")
            .where("p.patient.id = :id", { id: req.user?.id })
            .orderBy("p.createdAt", "DESC")
            .skip(skip)
            .take(limitNum)
            .getManyAndCount()

        return res.status(200).json({
            prescriptions,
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

// doctor views all prescriptions they have written
export const getWrittenPrescriptions = async (req: AuthRequest, res: Response) => {
    try {
        const doctor = await doctorRepo().findOne({ where: { user: { id: req.user?.id } } })

        if (!doctor) return res.status(404).json({ message: "Doctor profile not found" })

        const { page = "1", limit = "10" } = req.query

        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const [prescriptions, total] = await prescriptionRepo()
            .createQueryBuilder("p")
            .leftJoinAndSelect("p.patient", "patient")
            .leftJoinAndSelect("p.appointment", "appointment")
            .where("p.doctor.id = :id", { id: doctor.id })
            .orderBy("p.createdAt", "DESC")
            .skip(skip)
            .take(limitNum)
            .getManyAndCount()

        return res.status(200).json({
            prescriptions,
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

// get prescription by appointmnet id
export const getPrescriptionByAppointment = async (req: AuthRequest, res: Response) => {
    try {
        const prescription = await prescriptionRepo().findOne({ where: { appointment: { id: req.params.appointmentId as string } }, relations: ["patient", "doctor", "doctor.user", "doctor.department", "appointment", "labBookings"] })

        if (!prescription) return res.status(404).json({ message: "No prescription found for this appointment" })

        const isPatient = prescription.patient.id === req.user?.id
        const isDoctor = prescription.doctor.user.id === req.user?.id

        if (!isPatient && !isDoctor) return res.status(403).json({ message: "Access denied" })

        if (isPatient && !prescription.viewedByPatient) {
            prescription.viewedByPatient = true
            await prescriptionRepo().save(prescription)
        }

        return res.status(200).json({ prescription })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}