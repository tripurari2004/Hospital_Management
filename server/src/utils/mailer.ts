import nodemailer from 'nodemailer'
import config from '../config/config'

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: config.EMAIL_USER,
        pass: config.EMAIL_PASS
    },
})

export const sendEmail = async (toEmail: string, name: string, otp: string) => {
    await transporter.sendMail({
        from: `"MediCore HMS" <${config.EMAIL_USER}>`,
        to: toEmail,
        subject: "Your MediCore Verification Code",
        html: `
        <div style="font-family:sans-serif;max-width:400px">
        <h2>Hello ${name},</h2>
        <p>Your verification code is:</p>
        <h1 style="letter-spacing:8px;color:#1D4ED8">${otp}</h1>
        <p>This code expires in <b>10 minutes</b>.</p>
        <p>If you did not register, ignore this email.</p>
        </div>
        `
    })
}