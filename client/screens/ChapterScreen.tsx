import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getChapter, getFlashcardsByChapter, getQuizQuestionsByChapter } from "@/lib/mockData";
import { saveChapterProgress } from "@/lib/storage";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;
type RouteType = RouteProp<HomeStackParamList, "Chapter">;

export default function ChapterScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const [completed, setCompleted] = useState(false);

  const chapter = getChapter(route.params.chapterId);
  const flashcards = getFlashcardsByChapter(route.params.chapterId);
  const questions = getQuizQuestionsByChapter(route.params.chapterId);

  if (!chapter) {
    return (
      <View style={[styles.center, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText>Chapter not found</ThemedText>
      </View>
    );
  }

  const handleMarkComplete = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setCompleted(true);
    await saveChapterProgress(chapter.id, true);
  };

  const handleFlashcards = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Flashcards", {
      chapterId: chapter.id,
      chapterTitle: chapter.title,
    });
  };

  const handleQuiz = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Quiz", {
      chapterId: chapter.id,
      chapterTitle: chapter.title,
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={[styles.header, { backgroundColor: theme.backgroundDefault }]}>
        <View style={[styles.chapterNumber, { backgroundColor: theme.primary + "15" }]}>
          <ThemedText type="h2" style={{ color: theme.primary }}>
            {chapter.order}
          </ThemedText>
        </View>
        <ThemedText type="h2" style={styles.title}>{chapter.title}</ThemedText>
        <ThemedText type="body" style={{ color: theme.textSecondary }}>
          {chapter.titleAr}
        </ThemedText>
        {(completed || chapter.completed) ? (
          <View style={[styles.completedBadge, { backgroundColor: theme.accent + "15" }]}>
            <Feather name="check-circle" size={18} color={theme.accent} />
            <ThemedText type="small" style={{ color: theme.accent, marginLeft: Spacing.xs }}>
              Completed
            </ThemedText>
          </View>
        ) : null}
      </View>

      <Card elevation={1} style={styles.contentCard}>
        <ThemedText type="h4" style={styles.sectionTitle}>Chapter Content</ThemedText>
        <View style={styles.contentPlaceholder}>
          <Feather name="file-text" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={[styles.placeholderText, { color: theme.textSecondary }]}>
            Study materials and slides will appear here
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center" }}>
            This is where you would view PDFs, take notes, and interact with the chapter content.
          </ThemedText>
        </View>
      </Card>

      <View style={styles.studyTools}>
        <ThemedText type="h4" style={styles.sectionTitle}>Study Tools</ThemedText>
        
        {flashcards.length > 0 ? (
          <Card elevation={1} style={styles.toolCard} onPress={handleFlashcards}>
            <View style={[styles.toolIcon, { backgroundColor: theme.secondary + "15" }]}>
              <Feather name="layers" size={24} color={theme.secondary} />
            </View>
            <View style={styles.toolInfo}>
              <ThemedText type="h4">Flashcards</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {flashcards.length} cards to review
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={24} color={theme.textSecondary} />
          </Card>
        ) : null}

        {questions.length > 0 ? (
          <Card elevation={1} style={styles.toolCard} onPress={handleQuiz}>
            <View style={[styles.toolIcon, { backgroundColor: theme.accent + "15" }]}>
              <Feather name="help-circle" size={24} color={theme.accent} />
            </View>
            <View style={styles.toolInfo}>
              <ThemedText type="h4">Quiz</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {questions.length} questions
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={24} color={theme.textSecondary} />
          </Card>
        ) : null}
      </View>

      {!completed && !chapter.completed ? (
        <Button onPress={handleMarkComplete} style={styles.completeButton}>
          Mark as Complete
        </Button>
      ) : null}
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
  header: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  chapterNumber: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  contentCard: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  contentPlaceholder: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  placeholderText: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  studyTools: {
    marginBottom: Spacing.xl,
  },
  toolCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
    padding: Spacing.lg,
  },
  toolIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  toolInfo: {
    flex: 1,
  },
  completeButton: {
    marginTop: Spacing.md,
  },
});
