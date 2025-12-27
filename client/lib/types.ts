export interface University {
  id: string;
  name: string;
  nameAr: string;
  logo?: string;
}

export interface Faculty {
  id: string;
  universityId: string;
  name: string;
  nameAr: string;
  icon: string;
}

export interface Major {
  id: string;
  facultyId: string;
  name: string;
  nameAr: string;
}

export interface Course {
  id: string;
  majorId: string;
  code: string;
  name: string;
  nameAr: string;
  description: string;
  progress: number;
}

export interface Chapter {
  id: string;
  courseId: string;
  title: string;
  titleAr: string;
  order: number;
  completed: boolean;
}

export interface Flashcard {
  id: string;
  chapterId: string;
  front: string;
  back: string;
  known: boolean;
}

export interface QuizQuestion {
  id: string;
  chapterId: string;
  question: string;
  options: string[];
  correctIndex: number;
  type: "mcq" | "truefalse";
}

export interface QuizResult {
  id: string;
  chapterId: string;
  score: number;
  total: number;
  date: string;
}

export interface Exam {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  type: "midterm" | "final" | "quiz";
  date: string;
  time: string;
  notes?: string;
}

export interface Task {
  id: string;
  courseId?: string;
  courseName?: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface StudySession {
  id: string;
  courseId: string;
  date: string;
  duration: number;
}

export interface UserProfile {
  id: string;
  name: string;
  universityId?: string;
  facultyId?: string;
  majorId?: string;
  streak: number;
  lastStudyDate?: string;
}
