import bcrypt from "bcrypt";
import dotenv from "dotenv";
dotenv.config();

import { AppDataSource } from "../config/database";
import { User, UserRole } from "../entities/User";

const seedAdmin = async () => {
  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository(User);

  const exists = await userRepo.findOne({
    where: { email: "admin@medicore.com" },
  });

  if (exists) {
    console.log("Admin already exists");
    process.exit(0);
  }

  const hashed = await bcrypt.hash("Admin@123", 10);

  const admin = userRepo.create({
    name: "Super Admin",
    email: "admin@medicore.com",
    password: hashed,
    role: UserRole.ADMIN,
    isVerified: true,
    isActive: true,
  });

  await userRepo.save(admin);
  console.log("Admin seeded successfully");
  console.log("Email: admin@medicore.com");
  console.log("Password: Admin@123");

  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
