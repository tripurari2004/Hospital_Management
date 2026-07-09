import { DataSource } from "typeorm";
import config from "./config";
import { User } from "../entities/User";
import { Doctor } from "../entities/Doctor";
import { Department } from "../entities/Department";
import { Appointment } from "../entities/Appointment";
import { Prescription } from "../entities/Prescription";
import { LabBooking } from "../entities/LabBooking";
import { Payment } from "../entities/Payment";
import { Notification } from "../entities/Notification";
import { Review } from "../entities/Review";
import { RefreshToken } from "../entities/RefreshToken";

export const AppDataSource = new DataSource({
    type: "postgres",
    host: config.DB_HOST,
    port: config.DB_PORT,
    username: config.DB_USERNAME,
    password: config.DB_PASSWORD,
    database: config.DB_NAME,
    synchronize: true,
    entities: [User, Doctor, Department, Appointment, Prescription, LabBooking, Payment, Notification, Review, RefreshToken],
})