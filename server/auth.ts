import { type Express, type Request, type Response, type NextFunction } from "express";
import { db } from "./db";
import { users, type User } from "@shared/schema";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export interface AuthRequest extends Request {
  user?: User;
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.split(" ")[1];
  try {
    const userId = Buffer.from(token, "base64").toString("utf-8");
    const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (result[0]) {
      req.user = result[0];
    }
  } catch {
    // Invalid token
  }
  next();
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  if (req.user.role !== "admin" && req.user.role !== "super_admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

export function registerAuthRoutes(app: Express): void {
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password, nameEn, nameAr, language } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existing[0]) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const hashedPassword = hashPassword(password);
      const result = await db.insert(users).values({
        email,
        password: hashedPassword,
        nameEn: nameEn || null,
        nameAr: nameAr || null,
        language: language || "ar",
        role: "student",
        subscriptionTier: "free",
      }).returning();

      const user = result[0];
      const token = Buffer.from(user.id).toString("base64");

      res.status(201).json({
        user: { id: user.id, email: user.email, nameEn: user.nameEn, nameAr: user.nameAr, role: user.role, subscriptionTier: user.subscriptionTier, language: user.language },
        token,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Failed to register" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
      const user = result[0];

      if (!user || user.password !== hashPassword(password)) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = Buffer.from(user.id).toString("base64");

      res.json({
        user: { id: user.id, email: user.email, nameEn: user.nameEn, nameAr: user.nameAr, role: user.role, subscriptionTier: user.subscriptionTier, language: user.language },
        token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.get("/api/auth/me", authMiddleware, async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({
      user: { id: req.user.id, email: req.user.email, nameEn: req.user.nameEn, nameAr: req.user.nameAr, role: req.user.role, subscriptionTier: req.user.subscriptionTier, language: req.user.language },
    });
  });

  app.put("/api/auth/profile", authMiddleware, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { nameEn, nameAr, language } = req.body;
      const userId = req.user!.id;

      await db.update(users).set({
        nameEn: nameEn !== undefined ? nameEn : req.user!.nameEn,
        nameAr: nameAr !== undefined ? nameAr : req.user!.nameAr,
        language: language !== undefined ? language : req.user!.language,
        updatedAt: new Date(),
      }).where(eq(users.id, userId));

      const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      const user = result[0];

      res.json({
        user: { id: user.id, email: user.email, nameEn: user.nameEn, nameAr: user.nameAr, role: user.role, subscriptionTier: user.subscriptionTier, language: user.language },
      });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });
}
