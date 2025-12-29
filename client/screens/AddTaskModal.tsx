import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Platform, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import DateTimePicker from "@react-native-community/datetimepicker";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/contexts/LanguageContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { saveTask } from "@/lib/storage";
import { getAllCourses } from "@/lib/mockData";
import type { Task } from "@/lib/types";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type RouteType = RouteProp<RootStackParamList, "AddTask">;

export default function AddTaskModal() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { t, isRTL } = useLanguage();
  const navigation = useNavigation();
  const route = useRoute<RouteType>();

  const courses = getAllCourses();
  const initialCourse = route.params?.courseId
    ? courses.find((c) => c.id === route.params?.courseId)
    : null;

  const [title, setTitle] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(initialCourse);
  const [dueDate, setDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCoursePicker, setShowCoursePicker] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t.common.error, t.tasks.enterTitle);
      return;
    }

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const task: Task = {
      id: Date.now().toString(),
      courseId: selectedCourse?.id,
      courseName: selectedCourse?.name,
      title: title.trim(),
      dueDate: dueDate.toISOString(),
      completed: false,
    };

    await saveTask(task);
    navigation.goBack();
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString(isRTL ? "ar" : "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.tasks.taskTitle}
      </ThemedText>
      <TextInput
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.backgroundSecondary,
            textAlign: isRTL ? "right" : "left",
          },
        ]}
        value={title}
        onChangeText={setTitle}
        placeholder={t.tasks.titlePlaceholder}
        placeholderTextColor={theme.textSecondary}
      />

      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.tasks.courseOptional}
      </ThemedText>
      <Pressable
        style={[
          styles.selector,
          isRTL && styles.rowReverse,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.backgroundSecondary,
          },
        ]}
        onPress={() => setShowCoursePicker(!showCoursePicker)}
      >
        <ThemedText type="body" style={isRTL ? styles.rtlText : undefined}>
          {selectedCourse ? selectedCourse.name : t.tasks.selectCourseOptional}
        </ThemedText>
        <Feather
          name={showCoursePicker ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.textSecondary}
        />
      </Pressable>

      {showCoursePicker ? (
        <Card elevation={1} style={styles.pickerCard}>
          <Pressable
            style={[styles.pickerItem, isRTL && styles.rowReverse]}
            onPress={() => {
              setSelectedCourse(null);
              setShowCoursePicker(false);
            }}
          >
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {t.tasks.noCourse}
            </ThemedText>
          </Pressable>
          {courses.map((course) => (
            <Pressable
              key={course.id}
              style={[
                styles.pickerItem,
                isRTL && styles.rowReverse,
                selectedCourse?.id === course.id && {
                  backgroundColor: theme.primary + "15",
                },
              ]}
              onPress={() => {
                setSelectedCourse(course);
                setShowCoursePicker(false);
              }}
            >
              <ThemedText type="body" style={isRTL ? styles.rtlText : undefined}>{course.name}</ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                {course.code}
              </ThemedText>
            </Pressable>
          ))}
        </Card>
      ) : null}

      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.tasks.dueDate}
      </ThemedText>
      <Pressable
        style={[
          styles.selector,
          isRTL && styles.rowReverse,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.backgroundSecondary,
          },
        ]}
        onPress={() => setShowDatePicker(true)}
      >
        <Feather name="calendar" size={20} color={theme.primary} />
        <ThemedText type="body" style={{ marginLeft: isRTL ? 0 : Spacing.sm, marginRight: isRTL ? Spacing.sm : 0 }}>
          {formatDate(dueDate)}
        </ThemedText>
      </Pressable>

      {showDatePicker ? (
        <DateTimePicker
          value={dueDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, selectedDate) => {
            setShowDatePicker(Platform.OS === "ios");
            if (selectedDate) setDueDate(selectedDate);
          }}
          minimumDate={new Date()}
        />
      ) : null}

      <Button onPress={handleSave} style={styles.saveButton}>
        {t.tasks.saveTask}
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
  },
  input: {
    height: 52,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
  },
  selector: {
    height: 52,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  rtlText: {
    textAlign: "right",
  },
  pickerCard: {
    marginTop: Spacing.sm,
    padding: 0,
    overflow: "hidden",
  },
  pickerItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  saveButton: {
    marginTop: Spacing.xl,
  },
});
