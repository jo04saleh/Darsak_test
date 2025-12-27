import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getQuizQuestionsByChapter } from "@/lib/mockData";
import { saveQuizResult } from "@/lib/storage";
import type { QuizQuestion, QuizResult } from "@/lib/types";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type RouteType = RouteProp<HomeStackParamList, "Quiz">;

export default function QuizScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<RouteType>();

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const quizQuestions = getQuizQuestionsByChapter(route.params.chapterId);
    setQuestions(quizQuestions);
    setAnswers(new Array(quizQuestions.length).fill(null));
  }, [route.params.chapterId]);

  const currentQuestion = questions[currentIndex];

  const handleSelectAnswer = (index: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedAnswer(index);
    const newAnswers = [...answers];
    newAnswers[currentIndex] = index;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(answers[currentIndex + 1]);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedAnswer(answers[currentIndex - 1]);
    }
  };

  const handleSubmit = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.correctIndex) {
        correct++;
      }
    });
    setScore(correct);
    setIsComplete(true);

    const result: QuizResult = {
      id: Date.now().toString(),
      chapterId: route.params.chapterId,
      score: correct,
      total: questions.length,
      date: new Date().toISOString(),
    };
    await saveQuizResult(result);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setAnswers(new Array(questions.length).fill(null));
    setIsComplete(false);
    setScore(0);
  };

  if (questions.length === 0) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        }}
      >
        <View style={styles.emptyState}>
          <Feather name="help-circle" size={64} color={theme.textSecondary} />
          <ThemedText type="h3" style={styles.emptyTitle}>No Quiz</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
            No quiz questions available for this chapter yet.
          </ThemedText>
        </View>
      </ScrollView>
    );
  }

  if (isComplete) {
    const percentage = Math.round((score / questions.length) * 100);
    const isGood = percentage >= 70;

    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
      >
        <View style={styles.resultContainer}>
          <View
            style={[
              styles.resultIcon,
              { backgroundColor: isGood ? theme.accent + "15" : theme.warning + "15" },
            ]}
          >
            <Feather
              name={isGood ? "award" : "refresh-cw"}
              size={64}
              color={isGood ? theme.accent : theme.warning}
            />
          </View>
          <ThemedText type="h2" style={styles.resultTitle}>
            {isGood ? "Great Job!" : "Keep Practicing!"}
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            You scored
          </ThemedText>
          <View style={[styles.scoreCard, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="hero" style={{ color: isGood ? theme.accent : theme.warning }}>
              {score}/{questions.length}
            </ThemedText>
            <ThemedText type="h4" style={{ color: theme.textSecondary }}>
              {percentage}%
            </ThemedText>
          </View>

          <View style={styles.resultActions}>
            <Button onPress={handleRestart} style={styles.resultButton}>
              Try Again
            </Button>
            <Pressable
              style={[styles.secondaryButton, { borderColor: theme.primary }]}
              onPress={() => navigation.goBack()}
            >
              <ThemedText type="body" style={{ color: theme.primary }}>
                Back to Chapter
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    );
  }

  const answeredCount = answers.filter((a) => a !== null).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: Spacing.xl + 80,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      >
        <View style={styles.progressSection}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Question {currentIndex + 1} of {questions.length}
          </ThemedText>
          <View style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${((currentIndex + 1) / questions.length) * 100}%`,
                  backgroundColor: theme.primary,
                },
              ]}
            />
          </View>
        </View>

        <View style={[styles.questionCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.questionBadge, { backgroundColor: theme.primary + "15" }]}>
            <ThemedText type="small" style={{ color: theme.primary }}>
              {currentQuestion?.type === "mcq" ? "Multiple Choice" : "True/False"}
            </ThemedText>
          </View>
          <ThemedText type="h3" style={styles.questionText}>
            {currentQuestion?.question}
          </ThemedText>
        </View>

        <View style={styles.options}>
          {currentQuestion?.options.map((option, index) => (
            <Pressable
              key={index}
              style={[
                styles.optionButton,
                {
                  backgroundColor:
                    selectedAnswer === index
                      ? theme.primary + "15"
                      : theme.backgroundDefault,
                  borderColor:
                    selectedAnswer === index ? theme.primary : theme.backgroundSecondary,
                },
              ]}
              onPress={() => handleSelectAnswer(index)}
            >
              <View
                style={[
                  styles.optionCircle,
                  {
                    backgroundColor:
                      selectedAnswer === index ? theme.primary : "transparent",
                    borderColor:
                      selectedAnswer === index ? theme.primary : theme.textSecondary,
                  },
                ]}
              >
                {selectedAnswer === index ? (
                  <Feather name="check" size={14} color="#FFF" />
                ) : null}
              </View>
              <ThemedText type="body" style={styles.optionText}>
                {option}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: theme.backgroundRoot, paddingBottom: insets.bottom + Spacing.md },
        ]}
      >
        <View style={styles.navButtons}>
          <Pressable
            style={[
              styles.navButton,
              {
                backgroundColor: theme.backgroundDefault,
                opacity: currentIndex === 0 ? 0.5 : 1,
              },
            ]}
            onPress={handlePrevious}
            disabled={currentIndex === 0}
          >
            <Feather name="chevron-left" size={24} color={theme.text} />
          </Pressable>

          {currentIndex === questions.length - 1 ? (
            <Button
              onPress={handleSubmit}
              style={styles.submitButton}
              disabled={answeredCount !== questions.length}
            >
              Submit ({answeredCount}/{questions.length})
            </Button>
          ) : (
            <Pressable
              style={[
                styles.navButton,
                { backgroundColor: theme.backgroundDefault },
              ]}
              onPress={handleNext}
            >
              <Feather name="chevron-right" size={24} color={theme.text} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressSection: {
    marginBottom: Spacing.lg,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginTop: Spacing.sm,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  questionCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  questionBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.md,
  },
  questionText: {
    lineHeight: 32,
  },
  options: {
    gap: Spacing.sm,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  optionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  optionText: {
    flex: 1,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  navButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButton: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  resultContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  resultIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  resultTitle: {
    marginBottom: Spacing.sm,
  },
  scoreCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    marginTop: Spacing.xl,
    minWidth: 150,
  },
  resultActions: {
    marginTop: Spacing.xl,
    width: "100%",
    gap: Spacing.md,
  },
  resultButton: {
    width: "100%",
  },
  secondaryButton: {
    height: 52,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
