import { User } from "../models/user.model.js";

export const seedAdmin = async (): Promise<void> => {
  try {
    const adminEmail    = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.warn("⚠️  ADMIN_EMAIL or ADMIN_PASSWORD not set — skipping admin seed.");
      return;
    }

    const existing = await User.findOne({ email: adminEmail.toLowerCase() });
    if (existing) { console.log("✅ Admin user already exists."); return; }

    await User.create({
      email:       adminEmail.toLowerCase(),
      username:    "admin",
      password:    adminPassword,
      role:        "admin",
      userProfile: { name: "Admin" },
    });

    console.log(`✅ Default admin created — email: ${adminEmail}`);
  } catch (error) {
    console.error("❌ Failed to seed admin user:", (error as Error).message);
  }
};
