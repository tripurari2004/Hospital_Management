import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./User";

export enum NotificationType {
    BOOKING_CONFIRMED = "BOOKING_CONFIRMED",
    LAB_TEST_SUGGESTED = "LAB_TEST_SUGGESTED",
    LAB_BOOKING_CONFIRMED = "LAB_BOOKING_CONFIRMED",
    APPOINTMENT_CANCELLED = "APPOINTMENT_CANCELLED",
    REFUND_PROCESSED = "REFUND_PROCESSED",
    LAB_RESULT_READY = "LAB_RESULT_READY",
    DOCTOR_APPROVED = "DOCTOR_APPROVED",
    DOCTOR_BLOCKED = "DOCTOR_BLOCKED"
}

@Entity('notifications')
export class Notification {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    @JoinColumn()
    user: User

    @Column({ length: 150 })
    title: string;

    @Column({ type: 'text' })
    message: string;

    @Column({ type: 'enum', enum: NotificationType })
    type: NotificationType;

    @Column({ default: false })
    isRead: boolean;

    @CreateDateColumn()
    createdAt: Date
}