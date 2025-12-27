import type {
  University,
  Faculty,
  Major,
  Course,
  Chapter,
  Flashcard,
  QuizQuestion,
} from "./types";

export const universities: University[] = [
  {
    id: "najah",
    name: "An-Najah National University",
    nameAr: "جامعة النجاح الوطنية",
  },
  {
    id: "birzeit",
    name: "Birzeit University",
    nameAr: "جامعة بيرزيت",
  },
  {
    id: "bethlehem",
    name: "Bethlehem University",
    nameAr: "جامعة بيت لحم",
  },
  {
    id: "ppu",
    name: "Palestine Polytechnic University",
    nameAr: "جامعة بوليتكنك فلسطين",
  },
];

export const faculties: Faculty[] = [
  {
    id: "eng",
    universityId: "najah",
    name: "Faculty of Engineering",
    nameAr: "كلية الهندسة",
    icon: "settings",
  },
  {
    id: "science",
    universityId: "najah",
    name: "Faculty of Science",
    nameAr: "كلية العلوم",
    icon: "activity",
  },
  {
    id: "business",
    universityId: "najah",
    name: "Faculty of Business",
    nameAr: "كلية الأعمال",
    icon: "briefcase",
  },
  {
    id: "medicine",
    universityId: "najah",
    name: "Faculty of Medicine",
    nameAr: "كلية الطب",
    icon: "heart",
  },
];

export const majors: Major[] = [
  {
    id: "cs",
    facultyId: "eng",
    name: "Computer Engineering",
    nameAr: "هندسة الحاسوب",
  },
  {
    id: "civil",
    facultyId: "eng",
    name: "Civil Engineering",
    nameAr: "الهندسة المدنية",
  },
  {
    id: "electrical",
    facultyId: "eng",
    name: "Electrical Engineering",
    nameAr: "الهندسة الكهربائية",
  },
  {
    id: "mechanical",
    facultyId: "eng",
    name: "Mechanical Engineering",
    nameAr: "الهندسة الميكانيكية",
  },
];

export const courses: Course[] = [
  {
    id: "prog1",
    majorId: "cs",
    code: "CS101",
    name: "Programming 1",
    nameAr: "برمجة 1",
    description: "Introduction to programming using Python",
    progress: 65,
  },
  {
    id: "prog2",
    majorId: "cs",
    code: "CS102",
    name: "Programming 2",
    nameAr: "برمجة 2",
    description: "Object-oriented programming with Java",
    progress: 40,
  },
  {
    id: "ds",
    majorId: "cs",
    code: "CS201",
    name: "Data Structures",
    nameAr: "هياكل البيانات",
    description: "Arrays, linked lists, trees, and graphs",
    progress: 20,
  },
  {
    id: "algo",
    majorId: "cs",
    code: "CS301",
    name: "Algorithms",
    nameAr: "الخوارزميات",
    description: "Algorithm design and analysis",
    progress: 0,
  },
  {
    id: "db",
    majorId: "cs",
    code: "CS302",
    name: "Database Systems",
    nameAr: "قواعد البيانات",
    description: "Relational databases and SQL",
    progress: 55,
  },
];

export const chapters: Chapter[] = [
  {
    id: "prog1-ch1",
    courseId: "prog1",
    title: "Introduction to Python",
    titleAr: "مقدمة في بايثون",
    order: 1,
    completed: true,
  },
  {
    id: "prog1-ch2",
    courseId: "prog1",
    title: "Variables and Data Types",
    titleAr: "المتغيرات وأنواع البيانات",
    order: 2,
    completed: true,
  },
  {
    id: "prog1-ch3",
    courseId: "prog1",
    title: "Control Flow",
    titleAr: "التحكم بالتدفق",
    order: 3,
    completed: false,
  },
  {
    id: "prog1-ch4",
    courseId: "prog1",
    title: "Functions",
    titleAr: "الدوال",
    order: 4,
    completed: false,
  },
  {
    id: "prog1-ch5",
    courseId: "prog1",
    title: "Lists and Tuples",
    titleAr: "القوائم والمجموعات",
    order: 5,
    completed: false,
  },
  {
    id: "ds-ch1",
    courseId: "ds",
    title: "Arrays",
    titleAr: "المصفوفات",
    order: 1,
    completed: true,
  },
  {
    id: "ds-ch2",
    courseId: "ds",
    title: "Linked Lists",
    titleAr: "القوائم المتصلة",
    order: 2,
    completed: false,
  },
  {
    id: "ds-ch3",
    courseId: "ds",
    title: "Stacks and Queues",
    titleAr: "المكدسات والطوابير",
    order: 3,
    completed: false,
  },
];

export const flashcards: Flashcard[] = [
  {
    id: "fc1",
    chapterId: "prog1-ch1",
    front: "What is Python?",
    back: "Python is a high-level, interpreted programming language known for its readability and simplicity.",
    known: false,
  },
  {
    id: "fc2",
    chapterId: "prog1-ch1",
    front: "What does 'interpreted' mean?",
    back: "Code is executed line by line without needing to compile it first.",
    known: false,
  },
  {
    id: "fc3",
    chapterId: "prog1-ch2",
    front: "What is a variable?",
    back: "A named container that stores a value in memory.",
    known: false,
  },
  {
    id: "fc4",
    chapterId: "prog1-ch2",
    front: "Name 4 basic data types in Python",
    back: "int (integer), float (decimal), str (string), bool (boolean)",
    known: false,
  },
  {
    id: "fc5",
    chapterId: "prog1-ch3",
    front: "What is a conditional statement?",
    back: "A statement that executes code based on whether a condition is true or false (if/else).",
    known: false,
  },
  {
    id: "fc6",
    chapterId: "ds-ch1",
    front: "What is the time complexity of array access?",
    back: "O(1) - constant time",
    known: false,
  },
  {
    id: "fc7",
    chapterId: "ds-ch1",
    front: "What is the time complexity of array insertion?",
    back: "O(n) - linear time (in worst case)",
    known: false,
  },
];

export const quizQuestions: QuizQuestion[] = [
  {
    id: "q1",
    chapterId: "prog1-ch1",
    question: "Python is a compiled programming language.",
    options: ["True", "False"],
    correctIndex: 1,
    type: "truefalse",
  },
  {
    id: "q2",
    chapterId: "prog1-ch1",
    question: "Which symbol is used for comments in Python?",
    options: ["//", "#", "/*", "--"],
    correctIndex: 1,
    type: "mcq",
  },
  {
    id: "q3",
    chapterId: "prog1-ch2",
    question: "What data type is the value 3.14?",
    options: ["int", "str", "float", "bool"],
    correctIndex: 2,
    type: "mcq",
  },
  {
    id: "q4",
    chapterId: "prog1-ch2",
    question: "Variables in Python must be declared with a type.",
    options: ["True", "False"],
    correctIndex: 1,
    type: "truefalse",
  },
  {
    id: "q5",
    chapterId: "ds-ch1",
    question: "Arrays have fixed size once created.",
    options: ["True", "False"],
    correctIndex: 0,
    type: "truefalse",
  },
  {
    id: "q6",
    chapterId: "ds-ch1",
    question: "What is the index of the first element in an array?",
    options: ["1", "0", "-1", "None"],
    correctIndex: 1,
    type: "mcq",
  },
];

export function getUniversities(): University[] {
  return universities;
}

export function getUniversity(id: string): University | undefined {
  return universities.find((u) => u.id === id);
}

export function getFacultiesByUniversity(universityId: string): Faculty[] {
  return faculties.filter((f) => f.universityId === universityId);
}

export function getFaculty(id: string): Faculty | undefined {
  return faculties.find((f) => f.id === id);
}

export function getMajorsByFaculty(facultyId: string): Major[] {
  return majors.filter((m) => m.facultyId === facultyId);
}

export function getMajor(id: string): Major | undefined {
  return majors.find((m) => m.id === id);
}

export function getCoursesByMajor(majorId: string): Course[] {
  return courses.filter((c) => c.majorId === majorId);
}

export function getCourse(id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}

export function getAllCourses(): Course[] {
  return courses;
}

export function getChaptersByCourse(courseId: string): Chapter[] {
  return chapters.filter((ch) => ch.courseId === courseId).sort((a, b) => a.order - b.order);
}

export function getChapter(id: string): Chapter | undefined {
  return chapters.find((ch) => ch.id === id);
}

export function getFlashcardsByChapter(chapterId: string): Flashcard[] {
  return flashcards.filter((fc) => fc.chapterId === chapterId);
}

export function getQuizQuestionsByChapter(chapterId: string): QuizQuestion[] {
  return quizQuestions.filter((q) => q.chapterId === chapterId);
}
