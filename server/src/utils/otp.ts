import bcrypt from 'bcrypt'

export const generateOtp = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export const hashOtp = async (otp: string): Promise<string> => {
    return bcrypt.hash(otp, 10);
}

export const verifyOtp = async (entered: string, stored: string): Promise<boolean> => {
    return bcrypt.compare(entered, stored);
}