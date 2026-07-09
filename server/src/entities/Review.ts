import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Max, Min } from "class-validator";
import { User } from "./User";
import { Doctor } from "./Doctor";
import { Appointment } from "./Appointment";

@Entity('reviews')
export class Review {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    @JoinColumn()
    patient: User;

    @ManyToOne(() => Doctor, doctor => doctor.reviews)
    @JoinColumn()
    doctor: Doctor

    @OneToOne(() => Appointment)
    @JoinColumn()
    appointment: Appointment;

    @Column({ type: 'int' })
    @Min(1)
    @Max(5)
    rating: number;

    @Column({ type: 'text', nullable: true })
    comment: string

    @CreateDateColumn()
    createdAt: Date
}