import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "./User";
import { Department } from "./Department";
import { Appointment } from "./Appointment";
import { Review } from "./Review";

export enum ApprovalStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    BLOCKED = "BLOCKED"
}

@Entity("doctors")
export class Doctor {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => User, user => user.doctor, { onDelete: 'CASCADE' })
    @JoinColumn()
    user: User;

    @ManyToOne(() => Department, department => department.doctors)
    @JoinColumn()
    department: Department;

    @Column({ length: 100 })
    specialization: string;

    @Column({ length: 200 })
    qualification: string;

    @Column({ type: 'int' })
    experienceYears: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    consultationFee: number;

    @Column({ type: 'text', nullable: true })
    bio: string;

    @Column({ nullable: true })
    profilePhoto: string;

    @Column({
        type: 'enum',
        enum: ApprovalStatus,
        default: ApprovalStatus.PENDING
    })
    approvalStatus: ApprovalStatus;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => Appointment, appointment => appointment.doctor)
    appointments: Appointment[]

    @OneToMany(() => Review, review => review.doctor)
    reviews: Review[]
}