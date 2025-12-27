import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import UniversitiesScreen from "@/screens/UniversitiesScreen";
import FacultiesScreen from "@/screens/FacultiesScreen";
import MajorsScreen from "@/screens/MajorsScreen";
import CoursesScreen from "@/screens/CoursesScreen";
import CourseDetailScreen from "@/screens/CourseDetailScreen";
import ChapterScreen from "@/screens/ChapterScreen";
import FlashcardsScreen from "@/screens/FlashcardsScreen";
import QuizScreen from "@/screens/QuizScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type CoursesStackParamList = {
  Universities: undefined;
  Faculties: { universityId: string; universityName: string };
  Majors: { facultyId: string; facultyName: string };
  Courses: { majorId: string; majorName: string };
  CourseDetail: { courseId: string };
  Chapter: { chapterId: string; chapterTitle: string };
  Flashcards: { chapterId: string; chapterTitle: string };
  Quiz: { chapterId: string; chapterTitle: string };
};

const Stack = createNativeStackNavigator<CoursesStackParamList>();

export default function CoursesStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Universities"
        component={UniversitiesScreen}
        options={{ headerTitle: "Universities" }}
      />
      <Stack.Screen
        name="Faculties"
        component={FacultiesScreen}
        options={({ route }) => ({ headerTitle: route.params.universityName })}
      />
      <Stack.Screen
        name="Majors"
        component={MajorsScreen}
        options={({ route }) => ({ headerTitle: route.params.facultyName })}
      />
      <Stack.Screen
        name="Courses"
        component={CoursesScreen}
        options={({ route }) => ({ headerTitle: route.params.majorName })}
      />
      <Stack.Screen
        name="CourseDetail"
        component={CourseDetailScreen}
        options={{ headerTitle: "Course" }}
      />
      <Stack.Screen
        name="Chapter"
        component={ChapterScreen}
        options={({ route }) => ({ headerTitle: route.params.chapterTitle })}
      />
      <Stack.Screen
        name="Flashcards"
        component={FlashcardsScreen}
        options={{ headerTitle: "Flashcards" }}
      />
      <Stack.Screen
        name="Quiz"
        component={QuizScreen}
        options={{ headerTitle: "Quiz" }}
      />
    </Stack.Navigator>
  );
}
