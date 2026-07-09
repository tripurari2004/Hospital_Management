import express, { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';
import { ApprovalStatus, Doctor } from '../entities/Doctor';
import { RefreshToken } from '../entities/RefreshToken';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { clearRefreshTokenCookie, setRefreshTokenCookie } from '../utils/cookie';
import { AuthRequest } from '../middlewares/authMiddleware';
import { Department } from '../entities/Department';
import { generateOtp, hashOtp, verifyOtp } from '../utils/otp';
import { sendEmail } from '../utils/mailer';


const userRepo = () => AppDataSource.getRepository(User);
const doctorRepo = () => AppDataSource.getRepository(Doctor);
const departmentRepo = () => AppDataSource.getRepository(Department)
const refreshRepo = () => AppDataSource.getRepository(RefreshToken)

// issue token
const issueToken = async (user: User, req: Request, res: Response) => {
    const payload = { id: user.id, role: user.role }

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const expiry = new Date()
    expiry.setDate(expiry.getDate() + 7);

    const saveRefreshToken = refreshRepo().create({
        token: refreshToken,
        user: user,
        ip: req.ip || 'unknown',
        userAgent: req.headers['user-agent'] || '',
        expiresAt: expiry,
        isRevoked: false,
    })

    await refreshRepo().save(saveRefreshToken)

    setRefreshTokenCookie(res, refreshToken)

    return accessToken
}

//verify otp
export const verifyOtpHandler = async (req: Request, res: Response) => {
    try {
        const { userId, otp } = req.body;

        if (!userId || !otp) return res.status(400).json({ message: 'UuserId and OTP are required' });

        const user = await userRepo()
            .createQueryBuilder("user")
            .addSelect("user.otp")
            .addSelect("user.otpExpiresAt")
            .where("user.id = :id", { id: userId })
            .getOne()

        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.isVerified) return res.status(400).json({ message: 'Already verified' });

        if (!user.otp || !user.otpExpiresAt) return res.status(400).json({ message: 'No OTP found. Request a new one' });

        if (new Date() > user.otpExpiresAt) return res.status(400).json({ message: 'OTP expires. Request new one' });

        const valid = await verifyOtp(otp, user.otp);
        if (!valid) return res.status(400).json({ message: 'Invalid OTP' });

        user.isVerified = true;
        user.otp = null!;
        user.otpExpiresAt = null!;
        await userRepo().save(user)

        if (user.role === UserRole.DOCTOR) return res.status(200).json({ message: 'Email verified. Your account is pending for admin approval' });

        const accessToken = await issueToken(user, req, res)

        return res.status(201).json({
            message: "Registered successfully",
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })

    }
    catch (err) {
        return res.status(500).json({ message: `Sever error: ${err}` })
    }
}

//otp resend
export const resendOtp = async (req: Request, res: Response) => {
    try {
        const { userId } = req.body

        const user = await userRepo().findOne({ where: { id: userId } })

        if (!user) return res.status(404).json({ message: "User not found" })
        if (user.isVerified) return res.status(400).json({ message: "Already verified" })

        const otp = generateOtp()
        const hashed = await hashOtp(otp)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

        user.otp = hashed
        user.otpExpiresAt = expiresAt
        await userRepo().save(user)

        await sendEmail(user.email, user.name, otp)

        return res.status(200).json({ message: "New OTP sent to your email." })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//patient registration
export const registerPatient = async (req: Request, res: Response) => {
    try {
        const { name, email, password, phone } = req.body;

        if (!name || !email || !password) return res.status(400).json({ message: "name, email, and password are required" });

        const exists = await userRepo().findOne({ where: { email } });
        if (exists) return res.status(400).json({ message: "Email already registered" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = userRepo().create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: UserRole.PATIENT,
        });
        await userRepo().save(user)

        const otp = generateOtp()
        const hashed = await hashOtp(otp)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

        user.otp = hashed
        user.otpExpiresAt = expiresAt
        user.isVerified = false
        await userRepo().save(user)

        await sendEmail(user.email, user.name, otp)

        return res.status(201).json({
            message: 'OTP sent to your email. Please verify to continue',
            userId: user.id
        })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// doctor registration
export const registerDoctor = async (req: Request, res: Response) => {
    try {
        const { name, email, password, phone, specialization, qualification, experienceYears, consultationFee, bio, departmentId } = req.body;

        if (!name || !email || !password || !departmentId || !specialization) return res.status(400).json({ message: "All fields are required" });

        const exists = await userRepo().findOne({ where: { email } });
        if (exists) return res.status(400).json({ message: "Email already registered" });

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = userRepo().create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: UserRole.DOCTOR,
        })
        await userRepo().save(user);

        const department = await departmentRepo().findOne({ where: { id: departmentId } })
        if (!department) return res.status(400).json({ message: "Invalid department" })
        const doctor = doctorRepo().create({
            user,
            department,
            specialization,
            qualification,
            experienceYears: Number(experienceYears),
            consultationFee: Number(consultationFee),
            bio,
            approvalStatus: ApprovalStatus.PENDING,
        })
        await doctorRepo().save(doctor);

        const otp = generateOtp()
        const hashed = await hashOtp(otp)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

        user.otp = hashed
        user.otpExpiresAt = expiresAt
        user.isVerified = false
        await userRepo().save(user)

        await sendEmail(user.email, user.name, otp)

        return res.status(201).json({
            message: 'OTP sent to your email. Please verify to continue',
            userId: user.id
        })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` });
    }
}

// login
export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and Password are required" })
        }

        const user = await userRepo()
            .createQueryBuilder("user")
            .addSelect("user.password")
            .where("user.email = :email", { email })
            .getOne()

        if (!user) return res.status(401).json({ message: "Invalid credentials" });

        if (!user.isActive) return res.status(403).json({ message: "Account deactivated" });

        if (!user.isVerified) return res.status(403).json({ message: 'Please verify your email first', userId: user.id });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid Password" });

        if (user.role === UserRole.DOCTOR) {
            const doctor = await doctorRepo().findOne({ where: { user: { id: user.id } } });
            if (!doctor || doctor.approvalStatus === ApprovalStatus.PENDING) return res.status(403).json({ message: "Your registration is pending for admin approval" });

            if (doctor.approvalStatus === ApprovalStatus.BLOCKED) return res.status(403).json({ message: "Your account has been blocked by admin. Contact admin" });
        }

        const accessToken = await issueToken(user, req, res);

        return res.status(200).json({
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })

    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// refresh token
export const refresh = async (req: Request, res: Response) => {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) return res.status(401).json({ message: "No refresh token" });
        const stored = await refreshRepo().findOne({ where: { token }, relations: ['user'] })

        if (!stored || stored.isRevoked || stored.expiresAt < new Date()) {
            clearRefreshTokenCookie(res)
            return res.status(401).json({ message: "Invalid or expired refresh token" })
        };

        const payload = verifyRefreshToken(token)
        if (payload.id !== stored.user.id) return res.status(401).json({ message: "Token mismatch" })

        stored.isRevoked = true
        await refreshRepo().save(stored)

        const accessToken = await issueToken(stored.user, req, res);
        return res.status(200).json({ accessToken })
    }
    catch (err) {
        clearRefreshTokenCookie(res)
        return res.status(401).json({ message: "Invalid refresh token" })
    }
}

// logout
export const logout = async (req: AuthRequest, res: Response) => {
    try {
        const token = req.cookies?.refreshToken;

        if (token) {
            await refreshRepo().update({ token }, { isRevoked: true })
        }

        clearRefreshTokenCookie(res)

        return res.status(200).json({ message: "Logged out successfully" })
    }
    catch (err) {
        return res.status(500).json({ message: `Server error: ${err}` })
    }
}

// get user details
export const getMe = async (req: AuthRequest, res: Response) => {
    return res.status(200).json({ user: req.user })
}