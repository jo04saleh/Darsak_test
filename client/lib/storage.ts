import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  University,
  Faculty,
  Major,
  Course,
  Chapter,
  Flashcard,
  QuizQuestion,
  QuizResult,
  Exam,
  Task,
  StudySession,
  UserProfile,
} from "./types";

const KEYS = {
  USER_PROFILE: "darsak_user_profile",
  EXAMS: "darsak_exams",
  TASKS: "darsak_tasks",
  STUDY_SESSIONS: "darsak_study_sessions",
  QUIZ_RESULTS: "darsak_quiz_results",
  FLASHCARD_PROGRESS: "darsak_flashcard_progress",
  CHAPTER_PROGRESS: "darsak_chapter_progress",
};

export async function getUserProfile(): Promise<UserProfile | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

export async function getExams(): Promise<Exam[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.EXAMS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveExam(exam: Exam): Promise<void> {
  const exams = await getExams();
  const existingIndex = exams.findIndex((e) => e.id === exam.id);
  if (existingIndex >= 0) {
    exams[existingIndex] = exam;
  } else {
    exams.push(exam);
  }
  await AsyncStorage.setItem(KEYS.EXAMS, JSON.stringify(exams));
}

export async function deleteExam(examId: string): Promise<void> {
  const exams = await getExams();
  const filtered = exams.filter((e) => e.id !== examId);
  await AsyncStorage.setItem(KEYS.EXAMS, JSON.stringify(filtered));
}

export async function getTasks(): Promise<Task[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.TASKS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveTask(task: Task): Promise<void> {
  const tasks = await getTasks();
  const existingIndex = tasks.findIndex((t) => t.id === task.id);
  if (existingIndex >= 0) {
    tasks[existingIndex] = task;
  } else {
    tasks.push(task);
  }
  await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
}

export async function deleteTask(taskId: string): Promise<void> {
  const tasks = await getTasks();
  const filtered = tasks.filter((t) => t.id !== taskId);
  await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(filtered));
}

export async function getStudySessions(): Promise<StudySession[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.STUDY_SESSIONS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveStudySession(session: StudySession): Promise<void> {
  const sessions = await getStudySessions();
  sessions.push(session);
  await AsyncStorage.setItem(KEYS.STUDY_SESSIONS, JSON.stringify(sessions));
}

export async function getQuizResults(): Promise<QuizResult[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.QUIZ_RESULTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveQuizResult(result: QuizResult): Promise<void> {
  const results = await getQuizResults();
  results.push(result);
  await AsyncStorage.setItem(KEYS.QUIZ_RESULTS, JSON.stringify(results));
}

export async function getFlashcardProgress(): Promise<Record<string, boolean>> {
  try {
    const data = await AsyncStorage.getItem(KEYS.FLASHCARD_PROGRESS);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export async function saveFlashcardProgress(
  cardId: string,
  known: boolean
): Promise<void> {
  const progress = await getFlashcardProgress();
  progress[cardId] = known;
  await AsyncStorage.setItem(KEYS.FLASHCARD_PROGRESS, JSON.stringify(progress));
}

export async function getChapterProgress(): Promise<Record<string, boolean>> {
  try {
    const data = await AsyncStorage.getItem(KEYS.CHAPTER_PROGRESS);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export async function saveChapterProgress(
  chapterId: string,
  completed: boolean
): Promise<void> {
  const progress = await getChapterProgress();
  progress[chapterId] = completed;
  await AsyncStorage.setItem(KEYS.CHAPTER_PROGRESS, JSON.stringify(progress));
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
