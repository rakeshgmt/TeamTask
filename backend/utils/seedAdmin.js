const bcrypt = require("bcryptjs");
const User = require("../models/user");

const ensureAdminExists = async () => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "System Admin";

  if (!adminEmail || !adminPassword) {
    return null;
  }

  if (adminPassword.length < 8) {
    console.warn("[Admin Seed] Skipped: ADMIN_PASSWORD must be at least 8 characters.");
    return null;
  }

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    return existingAdmin;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const admin = await User.create({
    name: adminName,
    email: adminEmail,
    password: hashedPassword,
    role: "admin",
  });

  console.log(`[Admin Seed] Admin account ready for ${admin.email}`);
  return admin;
};

if (require.main === module) {
  require("dotenv").config();
  const connectDB = require("../config/db");

  (async () => {
    await connectDB();
    const result = await ensureAdminExists();
    if (!result) {
      console.log("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in .env to seed an admin.");
    }
    process.exit(0);
  })();
}

module.exports = ensureAdminExists;
