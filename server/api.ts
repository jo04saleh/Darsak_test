import { type Express, type Response } from "express";
import { db } from "./db";
import {
  universities, faculties, majors, courses, chapters, mediaAssets, flashcards, quizzes, quizQuestions,
  userExams, userTasks, studySessions, quizResults, flashcardProgress
} from "@shared/schema";
import { eq, asc, and, gte, lte } from "drizzle-orm";
import { authMiddleware, requireAuth, type AuthRequest } from "./auth";

export function registerPublicApiRoutes(app: Express): void {
  app.use("/api/*", authMiddleware);

  // Universities (public)
  app.get("/api/universities", async (req, res) => {
    const result = await db.select().from(universities).where(eq(universities.isActive, true)).orderBy(asc(universities.order));
    res.json(result);
  });

  // Faculties by university
  app.get("/api/universities/:universityId/faculties", async (req, res) => {
    const universityId = parseInt(req.params.universityId);
    const result = await db.select().from(faculties).where(and(eq(faculties.universityId, universityId), eq(faculties.isActive, true))).orderBy(asc(faculties.order));
    res.json(result);
  });

  // Majors by faculty
  app.get("/api/faculties/:facultyId/majors", async (req, res) => {
    const facultyId = parseInt(req.params.facultyId);
    const result = await db.select().from(majors).where(and(eq(majors.facultyId, facultyId), eq(majors.isActive, true))).orderBy(asc(majors.order));
    res.json(result);
  });

  // Courses by major
  app.get("/api/majors/:majorId/courses", async (req, res) => {
    const majorId = parseInt(req.params.majorId);
    const result = await db.select().from(courses).where(and(eq(courses.majorId, majorId), eq(courses.isActive, true))).orderBy(asc(courses.order));
    res.json(result);
  });

  // Chapters by course
  app.get("/api/courses/:courseId/chapters", async (req, res) => {
    const courseId = parseInt(req.params.courseId);
    const result = await db.select().from(chapters).where(and(eq(chapters.courseId, courseId), eq(chapters.isActive, true))).orderBy(asc(chapters.order));
    res.json(result);
  });

  // Chapter details with media, flashcards, quizzes
  app.get("/api/chapters/:chapterId", async (req, res) => {
    const chapterId = parseInt(req.params.chapterId);
    
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, chapterId)).limit(1);
    if (!chapter) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    const media = await db.select().from(mediaAssets).where(eq(mediaAssets.chapterId, chapterId)).orderBy(asc(mediaAssets.order));
    const cards = await db.select().from(flashcards).where(eq(flashcards.chapterId, chapterId)).orderBy(asc(flashcards.order));
    const chapterQuizzes = await db.select().from(quizzes).where(eq(quizzes.chapterId, chapterId)).orderBy(asc(quizzes.order));

    res.json({ ...chapter, media, flashcards: cards, quizzes: chapterQuizzes });
  });

  // Quiz with questions
  app.get("/api/quizzes/:quizId", async (req, res) => {
    const quizId = parseInt(req.params.quizId);
    
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, quizId)).limit(1);
    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    const questions = await db.select().from(quizQuestions).where(eq(quizQuestions.quizId, quizId)).orderBy(asc(quizQuestions.order));
    res.json({ ...quiz, questions });
  });

  // User Exams (requires auth)
  app.get("/api/user/exams", requireAuth, async (req: AuthRequest, res: Response) => {
    const result = await db.select().from(userExams).where(eq(userExams.userId, req.user!.id)).orderBy(asc(userExams.date));
    res.json(result);
  });

  app.post("/api/user/exams", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const data = { ...req.body, userId: req.user!.id };
      const result = await db.insert(userExams).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create exam" });
    }
  });

  app.put("/api/user/exams/:id", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(userExams).set(req.body).where(and(eq(userExams.id, id), eq(userExams.userId, req.user!.id))).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update exam" });
    }
  });

  app.delete("/api/user/exams/:id", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(userExams).where(and(eq(userExams.id, id), eq(userExams.userId, req.user!.id)));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete exam" });
    }
  });

  // User Tasks (requires auth)
  app.get("/api/user/tasks", requireAuth, async (req: AuthRequest, res: Response) => {
    const result = await db.select().from(userTasks).where(eq(userTasks.userId, req.user!.id)).orderBy(asc(userTasks.dueDate));
    res.json(result);
  });

  app.post("/api/user/tasks", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const data = { ...req.body, userId: req.user!.id };
      const result = await db.insert(userTasks).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.put("/api/user/tasks/:id", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await db.update(userTasks).set(req.body).where(and(eq(userTasks.id, id), eq(userTasks.userId, req.user!.id))).returning();
      res.json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/user/tasks/:id", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(userTasks).where(and(eq(userTasks.id, id), eq(userTasks.userId, req.user!.id)));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Study Sessions (requires auth)
  app.post("/api/user/study-sessions", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const data = { ...req.body, userId: req.user!.id };
      const result = await db.insert(studySessions).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to record study session" });
    }
  });

  app.get("/api/user/study-sessions", requireAuth, async (req: AuthRequest, res: Response) => {
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    let conditions = eq(studySessions.userId, req.user!.id);
    
    if (startDate && endDate) {
      const result = await db.select().from(studySessions).where(
        and(
          eq(studySessions.userId, req.user!.id),
          gte(studySessions.date, startDate),
          lte(studySessions.date, endDate)
        )
      );
      return res.json(result);
    }

    const result = await db.select().from(studySessions).where(eq(studySessions.userId, req.user!.id));
    res.json(result);
  });

  // Quiz Results (requires auth)
  app.post("/api/user/quiz-results", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const data = { ...req.body, userId: req.user!.id };
      const result = await db.insert(quizResults).values(data).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to save quiz result" });
    }
  });

  app.get("/api/user/quiz-results", requireAuth, async (req: AuthRequest, res: Response) => {
    const result = await db.select().from(quizResults).where(eq(quizResults.userId, req.user!.id));
    res.json(result);
  });

  // Flashcard Progress (requires auth)
  app.post("/api/user/flashcard-progress", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { flashcardId, isKnown } = req.body;
      
      const existing = await db.select().from(flashcardProgress).where(
        and(eq(flashcardProgress.userId, req.user!.id), eq(flashcardProgress.flashcardId, flashcardId))
      ).limit(1);

      if (existing[0]) {
        const result = await db.update(flashcardProgress).set({
          isKnown,
          reviewCount: existing[0].reviewCount + 1,
          lastReviewedAt: new Date(),
        }).where(eq(flashcardProgress.id, existing[0].id)).returning();
        return res.json(result[0]);
      }

      const result = await db.insert(flashcardProgress).values({
        userId: req.user!.id,
        flashcardId,
        isKnown,
        reviewCount: 1,
        lastReviewedAt: new Date(),
      }).returning();
      res.status(201).json(result[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to save progress" });
    }
  });

  app.get("/api/user/flashcard-progress", requireAuth, async (req: AuthRequest, res: Response) => {
    const result = await db.select().from(flashcardProgress).where(eq(flashcardProgress.userId, req.user!.id));
    res.json(result);
  });
}
