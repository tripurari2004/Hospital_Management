import dotenv from 'dotenv'

dotenv.config()

interface Config {
  PORT: number,
  DB_HOST: string,
  DB_PORT: number,
  DB_USERNAME: string,
  DB_PASSWORD: string,
  DB_NAME: string,
  ACCESS_TOKEN_SECRET: string,
  REFRESH_TOKEN_SECRET: string,
  ACCESS_TOKEN_EXPIRES: string,
  REFRESH_TOKEN_EXPIRES: string,
  EMAIL_USER: string,
  EMAIL_PASS: string,
  RAZORPAY_KEY_ID: string,
  RAZORPAY_KEY_SECRET: string
}

const requiredEnv = ['PORT', 'DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_NAME', 'ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET', 'ACCESS_TOKEN_EXPIRES', 'REFRESH_TOKEN_EXPIRES'];
requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`${key} variable is missing in environment`);
  }
});

const config: Config = {
  PORT: Number(process.env.PORT),
  DB_HOST: process.env.DB_HOST!,
  DB_PORT: Number(process.env.DB_PORT),
  DB_USERNAME: process.env.DB_USERNAME!,
  DB_PASSWORD: process.env.DB_PASSWORD!,
  DB_NAME: process.env.DB_NAME!,
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET!,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET!,
  ACCESS_TOKEN_EXPIRES: process.env.ACCESS_TOKEN_EXPIRES!,
  REFRESH_TOKEN_EXPIRES: process.env.REFRESH_TOKEN_EXPIRES!,
  EMAIL_USER: process.env.EMAIL_USER!,
  EMAIL_PASS: process.env.EMAIL_PASS!,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID!,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET!
}

export default config;