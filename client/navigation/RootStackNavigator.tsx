import React from "react";
import { ActivityIndicator, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import AuthNavigator from "@/navigation/AuthNavigator";
import UniversitySelectionScreen from "@/screens/UniversitySelectionScreen";
import AddExamModal from "@/screens/AddExamModal";
import AddTaskModal from "@/screens/AddTaskModal";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useAuth } from "@/contexts/AuthContext";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "react-native";

export type RootStackParamList = {
  Auth: undefined;
  UniversitySelection: undefined;
  Main: undefined;
  AddExam: { courseId?: string; courseName?: string } | undefined;
  AddTask: { courseId?: string; courseName?: string } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === "dark" ? "dark" : "light"];
  const { isAuthenticated, isLoading, user } = useAuth();

  const needsUniversitySetup = isAuthenticated && user && !user.majorId;

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.backgroundRoot }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {!isAuthenticated ? (
        <Stack.Screen
          name="Auth"
          component={AuthNavigator}
          options={{ headerShown: false }}
        />
      ) : needsUniversitySetup ? (
        <Stack.Screen
          name="UniversitySelection"
          component={UniversitySelectionScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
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
        </>
      )}
    </Stack.Navigator>
  );
}
