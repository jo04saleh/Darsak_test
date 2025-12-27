import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import AddExamModal from "@/screens/AddExamModal";
import AddTaskModal from "@/screens/AddTaskModal";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: undefined;
  AddExam: { courseId?: string; courseName?: string } | undefined;
  AddTask: { courseId?: string; courseName?: string } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddExam"
        component={AddExamModal}
        options={{
          presentation: "modal",
          headerTitle: "Add Exam",
        }}
      />
      <Stack.Screen
        name="AddTask"
        component={AddTaskModal}
        options={{
          presentation: "modal",
          headerTitle: "Add Task",
        }}
      />
    </Stack.Navigator>
  );
}
