import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Appointment } from "./Appointment";
import { User } from "./User";
import { Doctor } from "./Doctor";
import { LabBooking } from "./LabBooking";

export enum LabTestType {
    BLOOD_TEST = 'BLOOD_TEST',
    URINE_TEST = 'URINE_TEST',
    XRAY = 'XRAY',
    MRI = 'MRI',
    NONE = 'NONE'
}

@Entity('prescriptions')
export class Prescription {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => Appointment, appointment => appointment.prescription)
    @JoinColumn()
    appointment: Appointment;

    @ManyToOne(() => User)
    @JoinColumn()
    patient: User;

    @ManyToOne(() => Doctor)
    @JoinColumn()
    doctor: Doctor;

    @Column({ type: 'json' })
    medicines: {
        name: string,
        dosage: string,
        duration: string,
        instructions: string
    }[];

    @Column({ type: 'text', nullable: true })
    notes: string;

    @Column({ default: false })
    labTestSuggested: boolean;

    @Column({
        type: 'enum',
        enum: LabTestType,
        default: LabTestType.NONE
    })
    suggestedTestType: LabTestType;

    @Column({ type: 'text', nullable: true })
    labTestNote: string;

    @Column({ default: false })
    viewedByPatient: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date

    @OneToMany(() => LabBooking, labBooking => labBooking.prescription)
    labBookings: LabBooking[]
}