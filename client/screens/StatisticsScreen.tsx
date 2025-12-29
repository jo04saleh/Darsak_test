import React, { useState, useCallback } from "react";
import { View, ScrollView, StyleSheet, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/contexts/LanguageContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getStudySessions, getQuizResults, getUserProfile } from "@/lib/storage";
import { getAllCourses, getCourse } from "@/lib/mockData";
import type { StudySession, QuizResult } from "@/lib/types";

const { width } = Dimensions.get("window");
const CHART_WIDTH = width - Spacing.lg * 2 - Spacing.xl * 2;

export default function StatisticsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { t, isRTL } = useLanguage();

  const [totalHours, setTotalHours] = useState(0);
  const [weeklyHours, setWeeklyHours] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [streak, setStreak] = useState(0);
  const [topCourse, setTopCourse] = useState<string | null>(null);
  const [quizAverage, setQuizAverage] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const loadStats = async () => {
        const [sessions, quizResults, profile] = await Promise.all([
          getStudySessions(),
          getQuizResults(),
          getUserProfile(),
        ]);

        const total = sessions.reduce((acc, s) => acc + s.duration, 0);
        setTotalHours(Math.round(total / 60));

        const now = new Date();
        const weekData = [0, 0, 0, 0, 0, 0, 0];
        for (let i = 6; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split("T")[0];
          const dayTotal = sessions
            .filter((s) => s.date === dateStr)
            .reduce((acc, s) => acc + s.duration, 0);
          weekData[6 - i] = Math.round(dayTotal / 60);
        }
        setWeeklyHours(weekData);

        const courseHours: Record<string, number> = {};
        sessions.forEach((s) => {
          courseHours[s.courseId] = (courseHours[s.courseId] || 0) + s.duration;
        });
        const topCourseId = Object.entries(courseHours).sort((a, b) => b[1] - a[1])[0]?.[0];
        if (topCourseId) {
          const course = getCourse(topCourseId);
          setTopCourse(course?.name || null);
        }

        if (quizResults.length > 0) {
          const avgScore =
            quizResults.reduce((acc, r) => acc + (r.score / r.total) * 100, 0) / quizResults.length;
          setQuizAverage(Math.round(avgScore));
          setTotalQuizzes(quizResults.length);
        }

        setStreak(profile?.streak || 0);
      };
      loadStats();
    }, [])
  );

  const days = [
    t.statistics.mon,
    t.statistics.tue,
    t.statistics.wed,
    t.statistics.thu,
    t.statistics.fri,
    t.statistics.sat,
    t.statistics.sun,
  ];
  const maxHours = Math.max(...weeklyHours, 1);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={[styles.statsGrid, isRTL && styles.rowReverse]}>
        <Card elevation={1} style={styles.statCard}>
          <Feather name="clock" size={28} color={theme.primary} />
          <ThemedText type="h1" style={styles.statValue}>{totalHours}</ThemedText>
          <ThemedText type="small" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
            {t.statistics.totalHours}
          </ThemedText>
        </Card>
        <Card elevation={1} style={styles.statCard}>
          <Feather name="zap" size={28} color={theme.warning} />
          <ThemedText type="h1" style={styles.statValue}>{streak}</ThemedText>
          <ThemedText type="small" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
            {t.statistics.dayStreak}
          </ThemedText>
        </Card>
      </View>

      <Card elevation={1} style={styles.chartCard}>
        <ThemedText type="h4" style={[styles.cardTitle, isRTL && styles.rtlText]}>
          {t.statistics.weeklyStudy}
        </ThemedText>
        <View style={[styles.chart, isRTL && styles.rowReverse]}>
          {weeklyHours.map((hours, index) => (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${(hours / maxHours) * 100}%`,
                      backgroundColor: hours > 0 ? theme.primary : theme.backgroundSecondary,
                    },
                  ]}
                />
              </View>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                {days[index]}
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.primary }}>
                {hours}h
              </ThemedText>
            </View>
          ))}
        </View>
      </Card>

      <View style={[styles.statsGrid, isRTL && styles.rowReverse]}>
        <Card elevation={1} style={styles.statCard}>
          <Feather name="award" size={28} color={theme.accent} />
          <ThemedText type="h1" style={styles.statValue}>{quizAverage}%</ThemedText>
          <ThemedText type="small" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
            {t.statistics.quizAverage}
          </ThemedText>
        </Card>
        <Card elevation={1} style={styles.statCard}>
          <Feather name="check-circle" size={28} color={theme.secondary} />
          <ThemedText type="h1" style={styles.statValue}>{totalQuizzes}</ThemedText>
          <ThemedText type="small" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
            {t.statistics.quizzesTaken}
          </ThemedText>
        </Card>
      </View>

      {topCourse ? (
        <Card elevation={1} style={isRTL ? [styles.topCourseCard, styles.rowReverse] : styles.topCourseCard}>
          <View style={[styles.topCourseIcon, { backgroundColor: theme.primary + "15" }, isRTL ? styles.iconRTL : {}]}>
            <Feather name="star" size={24} color={theme.primary} />
          </View>
          <View style={styles.topCourseInfo}>
            <ThemedText type="caption" style={[{ color: theme.textSecondary }, isRTL ? styles.rtlText : {}]}>
              {t.statistics.mostStudied}
            </ThemedText>
            <ThemedText type="h4" style={isRTL ? styles.rtlText : undefined}>{topCourse}</ThemedText>
          </View>
        </Card>
      ) : null}

      <Card elevation={1} style={styles.tipsCard}>
        <ThemedText type="h4" style={[styles.cardTitle, isRTL && styles.rtlText]}>
          {t.statistics.studyTips}
        </ThemedText>
        <View style={[styles.tip, isRTL && styles.rowReverse]}>
          <Feather name="target" size={20} color={theme.accent} />
          <ThemedText type="body" style={[styles.tipText, isRTL && styles.tipTextRTL]}>
            {t.statistics.tip1}
          </ThemedText>
        </View>
        <View style={[styles.tip, isRTL && styles.rowReverse]}>
          <Feather name="layers" size={20} color={theme.secondary} />
          <ThemedText type="body" style={[styles.tipText, isRTL && styles.tipTextRTL]}>
            {t.statistics.tip2}
          </ThemedText>
        </View>
        <View style={[styles.tip, isRTL && styles.rowReverse]}>
          <Feather name="calendar" size={20} color={theme.primary} />
          <ThemedText type="body" style={[styles.tipText, isRTL && styles.tipTextRTL]}>
            {t.statistics.tip3}
          </ThemedText>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsGrid: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  statValue: {
    marginTop: Spacing.sm,
  },
  chartCard: {
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    marginBottom: Spacing.lg,
  },
  chart: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 150,
  },
  barContainer: {
    flex: 1,
    alignItems: "center",
  },
  barWrapper: {
    flex: 1,
    width: 24,
    justifyContent: "flex-end",
    marginBottom: Spacing.xs,
  },
  bar: {
    width: "100%",
    borderRadius: BorderRadius.xs,
    minHeight: 4,
  },
  topCourseCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  topCourseIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  iconRTL: {
    marginRight: 0,
    marginLeft: Spacing.md,
  },
  topCourseInfo: {
    flex: 1,
  },
  tipsCard: {
    marginBottom: Spacing.lg,
  },
  tip: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  tipText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  tipTextRTL: {
    marginLeft: 0,
    marginRight: Spacing.md,
    textAlign: "right",
  },
  rtlText: {
    textAlign: "right",
  },
});
