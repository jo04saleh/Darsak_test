import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getCourse, getChaptersByCourse, getFlashcardsByChapter, getQuizQuestionsByChapter } from "@/lib/mockData";
import type { Chapter } from "@/lib/types";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;
type RouteType = RouteProp<HomeStackParamList, "CourseDetail">;

type TabType = "chapters" | "materials" | "quizzes";

export default function CourseDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const [activeTab, setActiveTab] = useState<TabType>("chapters");

  const course = getCourse(route.params.courseId);
  const chapters = getChaptersByCourse(route.params.courseId);

  if (!course) {
    return (
      <View style={[styles.center, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText>Course not found</ThemedText>
      </View>
    );
  }

  const handleChapterPress = (chapter: Chapter) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Chapter", { chapterId: chapter.id, chapterTitle: chapter.title });
  };

  const handleFlashcardsPress = (chapter: Chapter) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Flashcards", { chapterId: chapter.id, chapterTitle: chapter.title });
  };

  const handleQuizPress = (chapter: Chapter) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Quiz", { chapterId: chapter.id, chapterTitle: chapter.title });
  };

  const tabs: { key: TabType; label: string; icon: string }[] = [
    { key: "chapters", label: "Chapters", icon: "list" },
    { key: "materials", label: "Materials", icon: "file-text" },
    { key: "quizzes", label: "Quizzes", icon: "help-circle" },
  ];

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
      <View style={[styles.courseHeader, { backgroundColor: theme.backgroundDefault }]}>
        <View style={[styles.codeTag, { backgroundColor: theme.primary + "15" }]}>
          <ThemedText type="small" style={{ color: theme.primary }}>
            {course.code}
          </ThemedText>
        </View>
        <ThemedText type="h2" style={styles.courseName}>{course.name}</ThemedText>
        <ThemedText type="body" style={{ color: theme.textSecondary }}>
          {course.description}
        </ThemedText>
        <View style={[styles.progressSection]}>
          <View style={styles.progressHeader}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Progress
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.primary }}>
              {course.progress}%
            </ThemedText>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}>
            <View
              style={[styles.progressFill, { width: `${course.progress}%`, backgroundColor: theme.primary }]}
            />
          </View>
        </View>
      </View>

      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && { borderBottomColor: theme.primary, borderBottomWidth: 2 },
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Feather
              name={tab.icon as any}
              size={18}
              color={activeTab === tab.key ? theme.primary : theme.textSecondary}
            />
            <ThemedText
              type="small"
              style={[
                styles.tabLabel,
                { color: activeTab === tab.key ? theme.primary : theme.textSecondary },
              ]}
            >
              {tab.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {activeTab === "chapters" &&
        chapters.map((chapter) => {
          const flashcards = getFlashcardsByChapter(chapter.id);
          const questions = getQuizQuestionsByChapter(chapter.id);
          return (
            <Card key={chapter.id} elevation={1} style={styles.chapterCard}>
              <Pressable
                style={styles.chapterHeader}
                onPress={() => handleChapterPress(chapter)}
              >
                <View style={[styles.chapterNumber, { backgroundColor: theme.primary + "15" }]}>
                  <ThemedText type="body" style={{ color: theme.primary }}>
                    {chapter.order}
                  </ThemedText>
                </View>
                <View style={styles.chapterInfo}>
                  <ThemedText type="h4">{chapter.title}</ThemedText>
                  <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                    {chapter.titleAr}
                  </ThemedText>
                </View>
                {chapter.completed ? (
                  <Feather name="check-circle" size={24} color={theme.accent} />
                ) : (
                  <Feather name="circle" size={24} color={theme.textSecondary} />
                )}
              </Pressable>
              <View style={styles.chapterActions}>
                {flashcards.length > 0 ? (
                  <Pressable
                    style={[styles.actionBtn, { backgroundColor: theme.secondary + "15" }]}
                    onPress={() => handleFlashcardsPress(chapter)}
                  >
                    <Feather name="layers" size={16} color={theme.secondary} />
                    <ThemedText type="caption" style={{ color: theme.secondary, marginLeft: Spacing.xs }}>
                      {flashcards.length} Cards
                    </ThemedText>
                  </Pressable>
                ) : null}
                {questions.length > 0 ? (
                  <Pressable
                    style={[styles.actionBtn, { backgroundColor: theme.accent + "15" }]}
                    onPress={() => handleQuizPress(chapter)}
                  >
                    <Feather name="help-circle" size={16} color={theme.accent} />
                    <ThemedText type="caption" style={{ color: theme.accent, marginLeft: Spacing.xs }}>
                      {questions.length} Quiz
                    </ThemedText>
                  </Pressable>
                ) : null}
              </View>
            </Card>
          );
        })}

      {activeTab === "materials" && (
        <Card elevation={1} style={styles.emptyCard}>
          <Feather name="file-text" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
            Course materials coming soon
          </ThemedText>
        </Card>
      )}

      {activeTab === "quizzes" && (
        <View>
          {chapters.map((chapter) => {
            const questions = getQuizQuestionsByChapter(chapter.id);
            if (questions.length === 0) return null;
            return (
              <Card
                key={chapter.id}
                elevation={1}
                style={styles.quizCard}
                onPress={() => handleQuizPress(chapter)}
              >
                <View style={styles.quizInfo}>
                  <ThemedText type="h4">Chapter {chapter.order} Quiz</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {questions.length} questions
                  </ThemedText>
                </View>
                <Feather name="play-circle" size={28} color={theme.primary} />
              </Card>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  courseHeader: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  codeTag: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
  },
  courseName: {
    marginBottom: Spacing.sm,
  },
  progressSection: {
    marginTop: Spacing.lg,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.xs,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
  },
  tabLabel: {
    marginLeft: Spacing.xs,
  },
  chapterCard: {
    marginBottom: Spacing.sm,
    padding: Spacing.md,
  },
  chapterHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  chapterNumber: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  chapterInfo: {
    flex: 1,
  },
  chapterActions: {
    flexDirection: "row",
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
  },
  emptyText: {
    marginTop: Spacing.md,
  },
  quizCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
    padding: Spacing.lg,
  },
  quizInfo: {
    flex: 1,
  },
});
