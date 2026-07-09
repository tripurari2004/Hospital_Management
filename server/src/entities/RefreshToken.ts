import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./User";

@Entity('refresh_tokens')
export class RefreshToken {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    token: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn()
    user: User;

    @Column()
    ip: string;

    @Column()
    userAgent: string

    @Column()
    expiresAt: Date;

    @Column()
    isRevoked: boolean;

    @CreateDateColumn()
    createdAt: Date;
}