import { type Express, type Response } from "express";
import { db } from "./db";
import {
  universities, faculties, majors, courses, chapters, mediaAssets, flashcards, quizzes, quizQuestions, users, userSubscriptions,
  type InsertUniversity, type InsertFaculty, type InsertMajor, type InsertCourse, type InsertChapter, type InsertMediaAsset, type InsertFlashcard, type InsertQuiz, type InsertQuizQuestion
} from "@shared/schema";
import { eq, asc, desc } from "drizzle-orm";
import { authMiddleware, requireAdmin, type AuthRequest } from "./auth";

export function registerAdminRoutes(app: Express): void {
  app.use("/api/admin/*", authMiddleware);

  // Universities CRUD
  app.get("/api/admin/universities", requireAdmin, async (req: AuthRequest, res: Response) => {
    const result = await db.select().from(universities).orderBy(asc(universities.order));
    res.json(result);
  });

  app.post("/api/admin/universities", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertUniversity = req.body;
      const result = await db.insert(universities).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create university" });
    }
  });

  app.put("/api/admin/universities/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(universities).set(req.body).where(eq(universities.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update university" });
    }
  });

  app.delete("/api/admin/universities/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(universities).where(eq(universities.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete university" });
    }
  });

  // Faculties CRUD
  app.get("/api/admin/faculties", requireAdmin, async (req: AuthRequest, res: Response) => {
    const universityId = req.query.universityId ? parseInt(req.query.universityId as string) : undefined;
    const query = universityId
      ? db.select().from(faculties).where(eq(faculties.universityId, universityId)).orderBy(asc(faculties.order))
      : db.select().from(faculties).orderBy(asc(faculties.order));
    res.json(await query);
  });

  app.post("/api/admin/faculties", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertFaculty = req.body;
      const result = await db.insert(faculties).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create faculty" });
    }
  });

  app.put("/api/admin/faculties/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(faculties).set(req.body).where(eq(faculties.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update faculty" });
    }
  });

  app.delete("/api/admin/faculties/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(faculties).where(eq(faculties.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete faculty" });
    }
  });

  // Majors CRUD
  app.get("/api/admin/majors", requireAdmin, async (req: AuthRequest, res: Response) => {
    const facultyId = req.query.facultyId ? parseInt(req.query.facultyId as string) : undefined;
    const query = facultyId
      ? db.select().from(majors).where(eq(majors.facultyId, facultyId)).orderBy(asc(majors.order))
      : db.select().from(majors).orderBy(asc(majors.order));
    res.json(await query);
  });

  app.post("/api/admin/majors", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertMajor = req.body;
      const result = await db.insert(majors).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create major" });
    }
  });

  app.put("/api/admin/majors/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(majors).set(req.body).where(eq(majors.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update major" });
    }
  });

  app.delete("/api/admin/majors/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(majors).where(eq(majors.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete major" });
    }
  });

  // Courses CRUD
  app.get("/api/admin/courses", requireAdmin, async (req: AuthRequest, res: Response) => {
    const majorId = req.query.majorId ? parseInt(req.query.majorId as string) : undefined;
    const query = majorId
      ? db.select().from(courses).where(eq(courses.majorId, majorId)).orderBy(asc(courses.order))
      : db.select().from(courses).orderBy(asc(courses.order));
    res.json(await query);
  });

  app.post("/api/admin/courses", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertCourse = req.body;
      const result = await db.insert(courses).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create course" });
    }
  });

  app.put("/api/admin/courses/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(courses).set(req.body).where(eq(courses.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update course" });
    }
  });

  app.delete("/api/admin/courses/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(courses).where(eq(courses.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete course" });
    }
  });

  // Chapters CRUD
  app.get("/api/admin/chapters", requireAdmin, async (req: AuthRequest, res: Response) => {
    const courseId = req.query.courseId ? parseInt(req.query.courseId as string) : undefined;
    const query = courseId
      ? db.select().from(chapters).where(eq(chapters.courseId, courseId)).orderBy(asc(chapters.order))
      : db.select().from(chapters).orderBy(asc(chapters.order));
    res.json(await query);
  });

  app.post("/api/admin/chapters", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertChapter = req.body;
      const result = await db.insert(chapters).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create chapter" });
    }
  });

  app.put("/api/admin/chapters/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(chapters).set(req.body).where(eq(chapters.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update chapter" });
    }
  });

  app.delete("/api/admin/chapters/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(chapters).where(eq(chapters.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete chapter" });
    }
  });

  // Media Assets CRUD
  app.get("/api/admin/media", requireAdmin, async (req: AuthRequest, res: Response) => {
    const chapterId = req.query.chapterId ? parseInt(req.query.chapterId as string) : undefined;
    const query = chapterId
      ? db.select().from(mediaAssets).where(eq(mediaAssets.chapterId, chapterId)).orderBy(asc(mediaAssets.order))
      : db.select().from(mediaAssets).orderBy(asc(mediaAssets.order));
    res.json(await query);
  });

  app.post("/api/admin/media", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertMediaAsset = req.body;
      const result = await db.insert(mediaAssets).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create media asset" });
    }
  });

  app.put("/api/admin/media/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(mediaAssets).set(req.body).where(eq(mediaAssets.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update media asset" });
    }
  });

  app.delete("/api/admin/media/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete media asset" });
    }
  });

  // Flashcards CRUD
  app.get("/api/admin/flashcards", requireAdmin, async (req: AuthRequest, res: Response) => {
    const chapterId = req.query.chapterId ? parseInt(req.query.chapterId as string) : undefined;
    const query = chapterId
      ? db.select().from(flashcards).where(eq(flashcards.chapterId, chapterId)).orderBy(asc(flashcards.order))
      : db.select().from(flashcards).orderBy(asc(flashcards.order));
    res.json(await query);
  });

  app.post("/api/admin/flashcards", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertFlashcard = req.body;
      const result = await db.insert(flashcards).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create flashcard" });
    }
  });

  app.put("/api/admin/flashcards/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(flashcards).set(req.body).where(eq(flashcards.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update flashcard" });
    }
  });

  app.delete("/api/admin/flashcards/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(flashcards).where(eq(flashcards.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete flashcard" });
    }
  });

  // Quizzes CRUD
  app.get("/api/admin/quizzes", requireAdmin, async (req: AuthRequest, res: Response) => {
    const chapterId = req.query.chapterId ? parseInt(req.query.chapterId as string) : undefined;
    const query = chapterId
      ? db.select().from(quizzes).where(eq(quizzes.chapterId, chapterId)).orderBy(asc(quizzes.order))
      : db.select().from(quizzes).orderBy(asc(quizzes.order));
    res.json(await query);
  });

  app.post("/api/admin/quizzes", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertQuiz = req.body;
      const result = await db.insert(quizzes).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create quiz" });
    }
  });

  app.put("/api/admin/quizzes/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(quizzes).set(req.body).where(eq(quizzes.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update quiz" });
    }
  });

  app.delete("/api/admin/quizzes/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(quizzes).where(eq(quizzes.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete quiz" });
    }
  });

  // Quiz Questions CRUD
  app.get("/api/admin/quiz-questions", requireAdmin, async (req: AuthRequest, res: Response) => {
    const quizId = req.query.quizId ? parseInt(req.query.quizId as string) : undefined;
    const query = quizId
      ? db.select().from(quizQuestions).where(eq(quizQuestions.quizId, quizId)).orderBy(asc(quizQuestions.order))
      : db.select().from(quizQuestions).orderBy(asc(quizQuestions.order));
    res.json(await query);
  });

  app.post("/api/admin/quiz-questions", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const data: InsertQuizQuestion = req.body;
      const result = await db.insert(quizQuestions).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create quiz question" });
    }
  });

  app.put("/api/admin/quiz-questions/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(quizQuestions).set(req.body).where(eq(quizQuestions.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update quiz question" });
    }
  });

  app.delete("/api/admin/quiz-questions/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(quizQuestions).where(eq(quizQuestions.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete quiz question" });
    }
  });

  // Users management
  app.get("/api/admin/users", requireAdmin, async (req: AuthRequest, res: Response) => {
    const result = await db.select({
      id: users.id,
      email: users.email,
      nameEn: users.nameEn,
      nameAr: users.nameAr,
      role: users.role,
      subscriptionTier: users.subscriptionTier,
      language: users.language,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt));
    res.json(result);
  });

  app.put("/api/admin/users/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = req.params.id;
      const { role, subscriptionTier } = req.body;
      const result = await db.update(users).set({
        role: role !== undefined ? role : undefined,
        subscriptionTier: subscriptionTier !== undefined ? subscriptionTier : undefined,
        updatedAt: new Date(),
      }).where(eq(users.id, id)).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.delete("/api/admin/users/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = req.params.id;
      await db.delete(users).where(eq(users.id, id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // Bulk order update for drag & drop
  app.put("/api/admin/reorder/:type", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const type = req.params.type;
      const items: { id: number; order: number }[] = req.body.items;

      const tableMap: Record<string, any> = {
        universities,
        faculties,
        majors,
        courses,
        chapters,
        media: mediaAssets,
        flashcards,
        quizzes,
        "quiz-questions": quizQuestions,
      };

      const table = tableMap[type];
      if (!table) {
        return res.status(400).json({ error: "Invalid type" });
      }

      for (const item of items) {
        await db.update(table).set({ order: item.order }).where(eq(table.id, item.id));
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reorder" });
    }
  });

  // Dashboard stats
  app.get("/api/admin/stats", requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const [universitiesCount] = await db.select({ count: universities.id }).from(universities);
      const [facultiesCount] = await db.select({ count: faculties.id }).from(faculties);
      const [majorsCount] = await db.select({ count: majors.id }).from(majors);
      const [coursesCount] = await db.select({ count: courses.id }).from(courses);
      const [chaptersCount] = await db.select({ count: chapters.id }).from(chapters);
      const [usersCount] = await db.select({ count: users.id }).from(users);

      res.json({
        universities: universitiesCount?.count || 0,
        faculties: facultiesCount?.count || 0,
        majors: majorsCount?.count || 0,
        courses: coursesCount?.count || 0,
        chapters: chaptersCount?.count || 0,
        users: usersCount?.count || 0,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get stats" });
    }
  });
}
