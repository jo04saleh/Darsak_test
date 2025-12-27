import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "@/screens/HomeScreen";
import CourseDetailScreen from "@/screens/CourseDetailScreen";
import ChapterScreen from "@/screens/ChapterScreen";
import FlashcardsScreen from "@/screens/FlashcardsScreen";
import QuizScreen from "@/screens/QuizScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type HomeStackParamList = {
  Home: undefined;
  CourseDetail: { courseId: string };
  Chapter: { chapterId: string; chapterTitle: string };
  Flashcards: { chapterId: string; chapterTitle: string };
  Quiz: { chapterId: string; chapterTitle: string };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerTitle: () => <HeaderTitle title="Darsak" />,
        }}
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
