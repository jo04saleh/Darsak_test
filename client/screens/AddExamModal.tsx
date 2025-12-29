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
import { saveExam } from "@/lib/storage";
import { getAllCourses } from "@/lib/mockData";
import type { Exam } from "@/lib/types";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type RouteType = RouteProp<RootStackParamList, "AddExam">;

type ExamType = "midterm" | "final" | "quiz";

export default function AddExamModal() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { t, isRTL, language } = useLanguage();
  const navigation = useNavigation();
  const route = useRoute<RouteType>();

  const courses = getAllCourses();
  const initialCourse = route.params?.courseId
    ? courses.find((c) => c.id === route.params?.courseId)
    : null;

  const [title, setTitle] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(initialCourse);
  const [examType, setExamType] = useState<ExamType>("midterm");
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [notes, setNotes] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showCoursePicker, setShowCoursePicker] = useState(false);

  const examTypes: { key: ExamType; label: string }[] = [
    { key: "midterm", label: t.exams.midterm },
    { key: "final", label: t.exams.final },
    { key: "quiz", label: t.exams.quiz },
  ];

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t.common.error, t.exams.enterTitle);
      return;
    }
    if (!selectedCourse) {
      Alert.alert(t.common.error, t.exams.selectCourseRequired);
      return;
    }

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const exam: Exam = {
      id: Date.now().toString(),
      courseId: selectedCourse.id,
      courseName: selectedCourse.name,
      title: title.trim(),
      type: examType,
      date: date.toISOString().split("T")[0],
      time: time.toTimeString().slice(0, 5),
      notes: notes.trim() || undefined,
    };

    await saveExam(exam);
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

  const formatTime = (t: Date) => {
    return t.toLocaleTimeString(isRTL ? "ar" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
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
        {t.exams.examTitle}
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
        placeholder={t.exams.titlePlaceholder}
        placeholderTextColor={theme.textSecondary}
      />

      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.courses.course}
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
          {selectedCourse ? selectedCourse.name : t.exams.selectCourse}
        </ThemedText>
        <Feather
          name={showCoursePicker ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.textSecondary}
        />
      </Pressable>

      {showCoursePicker ? (
        <Card elevation={1} style={styles.pickerCard}>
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
        {t.exams.examType}
      </ThemedText>
      <View style={[styles.typeRow, isRTL && styles.rowReverse]}>
        {examTypes.map((type) => (
          <Pressable
            key={type.key}
            style={[
              styles.typeButton,
              {
                backgroundColor:
                  examType === type.key ? theme.primary : theme.backgroundDefault,
                borderColor:
                  examType === type.key ? theme.primary : theme.backgroundSecondary,
              },
            ]}
            onPress={() => setExamType(type.key)}
          >
            <ThemedText
              type="small"
              style={{ color: examType === type.key ? "#FFF" : theme.text }}
            >
              {type.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.exams.examDate}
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
          {formatDate(date)}
        </ThemedText>
      </Pressable>

      {showDatePicker ? (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, selectedDate) => {
            setShowDatePicker(Platform.OS === "ios");
            if (selectedDate) setDate(selectedDate);
          }}
          minimumDate={new Date()}
        />
      ) : null}

      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.exams.examTime}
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
        onPress={() => setShowTimePicker(true)}
      >
        <Feather name="clock" size={20} color={theme.primary} />
        <ThemedText type="body" style={{ marginLeft: isRTL ? 0 : Spacing.sm, marginRight: isRTL ? Spacing.sm : 0 }}>
          {formatTime(time)}
        </ThemedText>
      </Pressable>

      {showTimePicker ? (
        <DateTimePicker
          value={time}
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, selectedTime) => {
            setShowTimePicker(Platform.OS === "ios");
            if (selectedTime) setTime(selectedTime);
          }}
        />
      ) : null}

      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.exams.notesOptional}
      </ThemedText>
      <TextInput
        style={[
          styles.input,
          styles.textArea,
          {
            color: theme.text,
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.backgroundSecondary,
            textAlign: isRTL ? "right" : "left",
          },
        ]}
        value={notes}
        onChangeText={setNotes}
        placeholder={t.exams.notesPlaceholder}
        placeholderTextColor={theme.textSecondary}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
      />

      <Button onPress={handleSave} style={styles.saveButton}>
        {t.exams.saveExam}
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
  textArea: {
    height: 100,
    paddingTop: Spacing.md,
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
  typeRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  typeButton: {
    flex: 1,
    height: 44,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButton: {
    marginTop: Spacing.xl,
  },
});
