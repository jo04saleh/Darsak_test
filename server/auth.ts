import { type Express, type Request, type Response, type NextFunction } from "express";
import { db } from "./db";
import { users, type User } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SESSION_SECRET;
const JWT_EXPIRES_IN = "7d";
const SALT_ROUNDS = 12;

if (!JWT_SECRET) {
  console.warn("WARNING: SESSION_SECRET is not set. Using insecure default for development only.");
}

function getJwtSecret(): string {
  if (JWT_SECRET) return JWT_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production environment");
  }
  return "dev-only-secret-do-not-use-in-production";
}

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function generateToken(userId: string): string {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, getJwtSecret()) as { userId: string };
  } catch {
    return null;
  }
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
  const payload = verifyToken(token);
  
  if (payload) {
    try {
      const result = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
      if (result[0]) {
        req.user = result[0];
      }
    } catch {
      // Database error, continue without user
    }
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

function sanitizeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    nameEn: user.nameEn,
    nameAr: user.nameAr,
    role: user.role,
    subscriptionTier: user.subscriptionTier,
    language: user.language,
    universityId: user.universityId,
    facultyId: user.facultyId,
    majorId: user.majorId,
  };
}

export function registerAuthRoutes(app: Express): void {
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password, nameEn, nameAr, language } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }

      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existing[0]) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const hashedPassword = await hashPassword(password);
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
      const token = generateToken(user.id);

      res.status(201).json({
        user: sanitizeUser(user),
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

      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = generateToken(user.id);

      res.json({
        user: sanitizeUser(user),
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
      user: sanitizeUser(req.user),
    });
  });

  app.put("/api/auth/profile", authMiddleware, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { nameEn, nameAr, language, universityId, facultyId, majorId } = req.body;
      const userId = req.user!.id;

      await db.update(users).set({
        nameEn: nameEn !== undefined ? nameEn : req.user!.nameEn,
        nameAr: nameAr !== undefined ? nameAr : req.user!.nameAr,
        language: language !== undefined ? language : req.user!.language,
        universityId: universityId !== undefined ? universityId : req.user!.universityId,
        facultyId: facultyId !== undefined ? facultyId : req.user!.facultyId,
        majorId: majorId !== undefined ? majorId : req.user!.majorId,
        updatedAt: new Date(),
      }).where(eq(users.id, userId));

      const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      const user = result[0];

      res.json({
        user: sanitizeUser(user),
      });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.post("/api/auth/change-password", authMiddleware, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user!.id;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: "Current and new passwords are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "New password must be at least 6 characters" });
      }

      const isValidPassword = await verifyPassword(currentPassword, req.user!.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }

      const hashedPassword = await hashPassword(newPassword);
      await db.update(users).set({
        password: hashedPassword,
        updatedAt: new Date(),
      }).where(eq(users.id, userId));

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ error: "Failed to change password" });
    }
  });
}
