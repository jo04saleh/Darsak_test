import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";

async function seedAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.log("Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables to create admin user");
    return;
  }

  const existing = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);
  if (existing[0]) {
    console.log("Admin user already exists");
    return;
  }

  const hashedPassword = createHash("sha256").update(adminPassword).digest("hex");
  await db.insert(users).values({
    email: adminEmail,
    password: hashedPassword,
    nameEn: "Admin",
    nameAr: "مشرف",
    role: "admin",
    subscriptionTier: "premium",
    language: "ar",
  });

  console.log("Admin user created successfully");
}

seedAdmin().then(() => process.exit(0)).catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
