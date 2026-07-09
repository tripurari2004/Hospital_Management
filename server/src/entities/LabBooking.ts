import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "./User";
import { Prescription } from "./Prescription";

export enum LabBookingStatus {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

export enum LabPaymentStatus {
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    REFUNDED = 'REFUNDED'
}

@Entity('lab_bookings')
export class LabBooking {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    @JoinColumn()
    patient: User;

    @ManyToOne(() => Prescription, prescription => prescription.labBookings)
    @JoinColumn()
    prescription: Prescription;

    @Column({ length: 50 })
    testType: string;

    @Column({ length: 100, nullable: true })
    labName: string;

    @Column({ type: 'date' })
    slotDate: string;

    @Column({ type: 'time' })
    slotTime: string;

    @Column({
        type: 'enum',
        enum: LabBookingStatus,
        default: LabBookingStatus.PENDING
    })
    status: LabBookingStatus;

    @Column({
        type: "enum",
        enum: LabPaymentStatus,
        default: LabPaymentStatus.PENDING
    })
    paymentStatus: LabPaymentStatus;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    paymentAmount: number;

    @Column({ nullable: true })
    razorpayOrderId: string;

    @Column({ nullable: true })
    razorpayPaymentId: string;

    @Column({ nullable: true })
    resultFileUrl: string;

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date
}