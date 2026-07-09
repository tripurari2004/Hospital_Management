import { Response, NextFunction } from "express"
import { AuthRequest } from "./authMiddleware"
import { UserRole } from "../entities/User"
import { AppDataSource } from "../config/database"
import { Doctor } from "../entities/Doctor"
import { ApprovalStatus } from "../entities/Doctor"

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" })
    }
    next()
  }
}

export const doctorApproved = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const doctorRepo = AppDataSource.getRepository(Doctor)
  const doctor = await doctorRepo.findOne({ where: { user: { id: req.user?.id } } })

  if (!doctor || doctor.approvalStatus !== ApprovalStatus.APPROVED) {
    return res.status(403).json({ message: "Doctor not approved" })
  }

  next()
}