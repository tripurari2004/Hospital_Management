import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./User";

export enum PaymentType {
    APPOINTMENT = 'APPOINTMENT',
    LAB_BOOKING = 'LAB_BOOKING'
}

export enum PaymentTransactionStatus {
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    REFUNDED = 'REFUNDED',
    FAILED = 'FAILED'
}

@Entity('payments')
export class Payment {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    patient: User;

    @Column({ type: 'enum', enum: PaymentType })
    paymentType: PaymentType;

    @Column()
    bookingId: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @Column({
        type: 'enum',
        enum: PaymentTransactionStatus,
        default: PaymentTransactionStatus.PENDING
    })
    status: PaymentTransactionStatus;

    @Column({ nullable: true })
    razorpayOrderId: string;

    @Column({ nullable: true })
    razorpayPaymentId: string;

    @Column({ nullable: true })
    refundId: string;

    @CreateDateColumn()
    createdAt: Date
}