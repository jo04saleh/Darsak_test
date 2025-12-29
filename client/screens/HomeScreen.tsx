import React, { useState, useEffect, useCallback } from "react";
import { View, ScrollView, StyleSheet, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/contexts/LanguageContext";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { getExams, getTasks, getStudySessions, getUserProfile, saveUserProfile } from "@/lib/storage";
import { getAllCourses, getCourse } from "@/lib/mockData";
import type { Exam, Task, Course, UserProfile } from "@/lib/types";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<HomeStackParamList & RootStackParamList>;

function getTimeRemaining(dateStr: string, timeStr: string, pastText: string): string {
  const examDate = new Date(`${dateStr}T${timeStr}`);
  const now = new Date();
  const diff = examDate.getTime() - now.getTime();

  if (diff <= 0) return pastText;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h`;
  return "< 1h";
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { t, isRTL } = useLanguage();
  const navigation = useNavigation<NavigationProp>();

  const [exams, setExams] = useState<Exam[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [todayHours, setTodayHours] = useState(0);
  const [weekHours, setWeekHours] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const courses = getAllCourses();

  const loadData = useCallback(async () => {
    const [examsData, tasksData, sessions, profileData] = await Promise.all([
      getExams(),
      getTasks(),
      getStudySessions(),
      getUserProfile(),
    ]);

    const sortedExams = examsData
      .filter((e) => new Date(`${e.date}T${e.time}`) > new Date())
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
    
    setExams(sortedExams);
    setTasks(tasksData.filter((t) => !t.completed));

    const today = new Date().toISOString().split("T")[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const todayTotal = sessions
      .filter((s) => s.date === today)
      .reduce((acc, s) => acc + s.duration, 0);
    const weekTotal = sessions
      .filter((s) => s.date >= weekAgo)
      .reduce((acc, s) => acc + s.duration, 0);

    setTodayHours(Math.round(todayTotal / 60));
    setWeekHours(Math.round(weekTotal / 60));

    if (!profileData) {
      const newProfile: UserProfile = {
        id: "user1",
        name: "Student",
        streak: 0,
      };
      await saveUserProfile(newProfile);
      setProfile(newProfile);
    } else {
      setProfile(profileData);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCoursePress = (courseId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("CourseDetail", { courseId });
  };

  const handleAddExam = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    navigation.navigate("AddExam");
  };

  const handleAddTask = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    navigation.navigate("AddTask");
  };

  const nextExam = exams[0];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing["3xl"],
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
      }
    >
      <ThemedText type="h2" style={[styles.greeting, isRTL && styles.rtlText]}>
        {t.common.welcome}, {profile?.name || t.home.student}
      </ThemedText>
      <ThemedText type="body" style={[styles.subtitle, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {t.app.slogan}
      </ThemedText>

      {nextExam ? (
        <Card elevation={1} style={[styles.examCard, isRTL ? { borderRightColor: theme.warning, borderRightWidth: 4, borderLeftWidth: 0 } : { borderLeftColor: theme.warning }]}>
          <View style={[styles.examHeader, isRTL && styles.rowReverse]}>
            <View style={styles.examInfo}>
              <ThemedText type="caption" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
                {t.home.upcomingExams}
              </ThemedText>
              <ThemedText type="h4" style={isRTL ? styles.rtlText : undefined}>{nextExam.title}</ThemedText>
              <ThemedText type="small" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
                {nextExam.courseName}
              </ThemedText>
            </View>
            <View style={[styles.countdown, { backgroundColor: isDark ? theme.backgroundSecondary : theme.primary + "15" }]}>
              <ThemedText type="h3" style={{ color: theme.primary }}>
                {getTimeRemaining(nextExam.date, nextExam.time, t.home.past)}
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                {t.home.remaining}
              </ThemedText>
            </View>
          </View>
        </Card>
      ) : null}

      <View style={[styles.statsRow, isRTL && styles.rowReverse]}>
        <Card elevation={1} style={styles.statCard}>
          <Feather name="zap" size={24} color={theme.accent} />
          <ThemedText type="h2" style={styles.statValue}>
            {profile?.streak || 0}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {t.statistics.streak}
          </ThemedText>
        </Card>
        <Card elevation={1} style={styles.statCard}>
          <Feather name="clock" size={24} color={theme.primary} />
          <ThemedText type="h2" style={styles.statValue}>
            {todayHours}h
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {t.home.today}
          </ThemedText>
        </Card>
        <Card elevation={1} style={styles.statCard}>
          <Feather name="trending-up" size={24} color={theme.secondary} />
          <ThemedText type="h2" style={styles.statValue}>
            {weekHours}h
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {t.statistics.thisWeek}
          </ThemedText>
        </Card>
      </View>

      <View style={[styles.quickActions, isRTL && styles.rowReverse]}>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            isRTL && styles.rowReverse,
            { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 },
          ]}
          onPress={handleAddExam}
        >
          <Feather name="calendar" size={20} color="#FFF" />
          <ThemedText type="small" style={{ color: "#FFF", marginLeft: isRTL ? 0 : Spacing.sm, marginRight: isRTL ? Spacing.sm : 0 }}>
            {t.home.addExam}
          </ThemedText>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            isRTL && styles.rowReverse,
            { backgroundColor: theme.secondary, opacity: pressed ? 0.9 : 1 },
          ]}
          onPress={handleAddTask}
        >
          <Feather name="check-square" size={20} color="#FFF" />
          <ThemedText type="small" style={{ color: "#FFF", marginLeft: isRTL ? 0 : Spacing.sm, marginRight: isRTL ? Spacing.sm : 0 }}>
            {t.home.addTask}
          </ThemedText>
        </Pressable>
      </View>

      <View style={[styles.sectionHeader, isRTL && styles.rowReverse]}>
        <ThemedText type="h4" style={isRTL ? styles.rtlText : undefined}>{t.courses.myCourses}</ThemedText>
      </View>

      {courses.map((course) => (
        <Card
          key={course.id}
          elevation={1}
          style={styles.courseCard}
          onPress={() => handleCoursePress(course.id)}
        >
          <View style={[styles.courseHeader, isRTL && styles.rowReverse]}>
            <View style={styles.courseInfo}>
              <ThemedText type="caption" style={[{ color: theme.primary }, isRTL && styles.rtlText]}>
                {course.code}
              </ThemedText>
              <ThemedText type="h4" style={isRTL ? styles.rtlText : undefined}>{course.name}</ThemedText>
            </View>
            <View style={[styles.progressCircle, { borderColor: theme.primary }]}>
              <ThemedText type="small" style={{ color: theme.primary }}>
                {course.progress}%
              </ThemedText>
            </View>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${course.progress}%`, backgroundColor: theme.primary },
              ]}
            />
          </View>
        </Card>
      ))}

      {tasks.length > 0 ? (
        <>
          <View style={[styles.sectionHeader, isRTL && styles.rowReverse]}>
            <ThemedText type="h4" style={isRTL ? styles.rtlText : undefined}>{t.tasks.pending}</ThemedText>
          </View>
          {tasks.slice(0, 3).map((task) => (
            <Card key={task.id} elevation={1} style={styles.taskCard}>
              <View style={[styles.taskRow, isRTL && styles.rowReverse]}>
                <View style={[styles.taskDot, { backgroundColor: theme.accent }, isRTL && styles.taskDotRTL]} />
                <View style={styles.taskInfo}>
                  <ThemedText type="body" style={isRTL ? styles.rtlText : undefined}>{task.title}</ThemedText>
                  <ThemedText type="caption" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
                    {t.tasks.dueDate}: {new Date(task.dueDate).toLocaleDateString(isRTL ? "ar" : "en")}
                  </ThemedText>
                </View>
              </View>
            </Card>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  greeting: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    marginBottom: Spacing.xl,
  },
  examCard: {
    marginBottom: Spacing.lg,
    borderLeftWidth: 4,
  },
  examHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  examInfo: {
    flex: 1,
  },
  countdown: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    minWidth: 80,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  statValue: {
    marginTop: Spacing.sm,
  },
  quickActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  courseCard: {
    marginBottom: Spacing.sm,
  },
  courseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  courseInfo: {
    flex: 1,
  },
  progressCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  taskCard: {
    marginBottom: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  taskDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.md,
  },
  taskInfo: {
    flex: 1,
  },
  rtlText: {
    textAlign: "right",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  taskDotRTL: {
    marginRight: 0,
    marginLeft: Spacing.md,
  },
});
