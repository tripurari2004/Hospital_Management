import jwt from "jsonwebtoken";
import config from "../config/config";

export interface TokenPayload {
    id: string,
    role: string
}

export const generateAccessToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, config.ACCESS_TOKEN_SECRET, { expiresIn: config.ACCESS_TOKEN_EXPIRES as any })
}

export const generateRefreshToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, config.REFRESH_TOKEN_SECRET, { expiresIn: config.REFRESH_TOKEN_EXPIRES as any })
}

export const verifyAccessToken = (token: string): TokenPayload => {
    return jwt.verify(token, config.ACCESS_TOKEN_SECRET) as TokenPayload
}

export const verifyRefreshToken = (token: string): TokenPayload => {
    return jwt.verify(token, config.REFRESH_TOKEN_SECRET) as TokenPayload
}