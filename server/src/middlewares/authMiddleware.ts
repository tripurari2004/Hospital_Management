import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";

export interface AuthRequest extends Request {
    user?: User
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const header = req.headers.authorization
        if (!header || !header.startsWith("Bearer ")) return res.status(401).json({ message: "Not authenticated" });

        const token = header.split(' ')[1];
        const decoded = verifyAccessToken(token);

        const user = await AppDataSource.getRepository(User).findOne({ where: { id: decoded.id } });

        if (!user || !user.isActive) return res.status(401).json({ message: "User not found" });

        req.user = user;
        next();
    }
    catch (err) {
        return res.status(401).json({ message: "Token expired or invalid" })
    }
}