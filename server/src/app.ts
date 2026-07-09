import dotenv from 'dotenv'
dotenv.config()

import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors'
import authRoutes from './routes/authRoutes'
import adminRoutes from './routes/adminRoutes'
import doctorRoutes from './routes/doctorRoutes'
import appointmentRoutes from './routes/appointmentRoutes'
import prescriptionRoutes from './routes/prescriptionRoutes'
import labBookingRoutes from './routes/labBookingRoutes'
import notificationRoutes from './routes/notificationRoutes'
import reviewRoutes from './routes/reviewRoutes'
import analyticsRoutes from './routes/analyticsRoutes'

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/lab-bookings', labBookingRoutes);
app.use('/api/notifications', notificationRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/analytics', analyticsRoutes)

export default app;