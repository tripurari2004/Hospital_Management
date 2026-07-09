import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "./User";
import { Doctor } from "./Doctor";
import { Department } from "./Department";
import { Prescription } from "./Prescription";

export enum AppointmentStatus {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
    NO_SHOW = 'NO_SHOW'
}

export enum PaymentStatus {
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    REFUNDED = 'REFUNDED'
}

export enum ConsultationType {
    PHYSICAL = 'PHYSICAL'
}

@Entity('appointments')
export class Appointment {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { eager: true })
    @JoinColumn()
    patient: User;

    @ManyToOne(() => Doctor, doctor => doctor.appointments, { eager: true })
    @JoinColumn()
    doctor: Doctor;

    @ManyToOne(() => Department, department => department.appointments)
    @JoinColumn()
    department: Department;

    @Column({ type: 'text', nullable: true })
    reason: string;

    @Column({ type: 'date' })
    appointmentDate: string;

    @Column({ type: 'time' })
    timeSlot: string;

    @Column({
        type: 'enum',
        enum: ConsultationType,
        default: ConsultationType.PHYSICAL
    })
    type: ConsultationType;

    @Column({
        type: 'enum',
        enum: AppointmentStatus,
        default: AppointmentStatus.PENDING
    })
    status: AppointmentStatus;

    @Column({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING
    })
    paymentStatus: PaymentStatus;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    paymentAmount: string;

    @Column({ nullable: true })
    razorpayOrderId: string;

    @Column({ nullable: true })
    razorpayPaymentId: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToOne(() => Prescription, prescription => prescription.appointment)
    prescription: Prescription
}