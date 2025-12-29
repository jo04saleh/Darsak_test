import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/contexts/LanguageContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getFlashcardsByChapter } from "@/lib/mockData";
import { saveFlashcardProgress, getFlashcardProgress } from "@/lib/storage";
import type { Flashcard } from "@/lib/types";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type RouteType = RouteProp<HomeStackParamList, "Flashcards">;

export default function FlashcardsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { width, height } = useWindowDimensions();
  const { theme } = useTheme();
  const { t, isRTL } = useLanguage();
  const route = useRoute<RouteType>();

  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const flipProgress = useSharedValue(0);

  const cardWidth = width - Spacing.lg * 2;
  const cardHeight = Math.min(height * 0.45, 320);

  useEffect(() => {
    const loadCards = async () => {
      const flashcards = getFlashcardsByChapter(route.params.chapterId);
      const progress = await getFlashcardProgress();
      const updatedCards = flashcards.map((card) => ({
        ...card,
        known: progress[card.id] || false,
      }));
      setCards(updatedCards);
      setKnownCount(updatedCards.filter((c) => c.known).length);
    };
    loadCards();
  }, [route.params.chapterId]);

  const currentCard = cards[currentIndex];

  const handleFlip = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsFlipped(!isFlipped);
    flipProgress.value = withSpring(isFlipped ? 0 : 1);
  };

  const handleKnow = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (currentCard && !currentCard.known) {
      await saveFlashcardProgress(currentCard.id, true);
      setKnownCount((prev) => prev + 1);
      const updatedCards = [...cards];
      updatedCards[currentIndex] = { ...currentCard, known: true };
      setCards(updatedCards);
    }
    goNext();
  };

  const handleDontKnow = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    goNext();
  };

  const goNext = () => {
    setIsFlipped(false);
    flipProgress.value = 0;
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsComplete(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    flipProgress.value = 0;
    setIsComplete(false);
  };

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(
      flipProgress.value,
      [0, 1],
      [0, 180],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      backfaceVisibility: "hidden" as const,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(
      flipProgress.value,
      [0, 1],
      [180, 360],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      backfaceVisibility: "hidden" as const,
    };
  });

  if (cards.length === 0) {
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
          <Feather name="layers" size={64} color={theme.textSecondary} />
          <ThemedText type="h3" style={[styles.emptyTitle, isRTL && styles.rtlText]}>
            {t.flashcards.noCards}
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
            {t.flashcards.noCardsDesc}
          </ThemedText>
        </View>
      </ScrollView>
    );
  }

  if (isComplete) {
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
        <View style={styles.completeState}>
          <View style={[styles.completeIcon, { backgroundColor: theme.accent + "15" }]}>
            <Feather name="check-circle" size={64} color={theme.accent} />
          </View>
          <ThemedText type="h2" style={[styles.completeTitle, isRTL && styles.rtlText]}>
            {t.flashcards.greatJob}
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
            {t.flashcards.reviewedCards} ({cards.length})
          </ThemedText>
          <View style={[styles.scoreCard, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="h1" style={{ color: theme.primary }}>
              {knownCount}/{cards.length}
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {t.flashcards.cardsMastered}
            </ThemedText>
          </View>
          <Button onPress={handleRestart} style={styles.restartButton}>
            {t.flashcards.reviewAgain}
          </Button>
        </View>
      </ScrollView>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: headerHeight + Spacing.md,
          paddingBottom: insets.bottom + Spacing.lg,
        },
      ]}
    >
      <View style={styles.progress}>
        <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: isRTL ? "right" : "left" }}>
          {t.flashcards.cardOf} {currentIndex + 1} / {cards.length}
        </ThemedText>
        <View style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${((currentIndex + 1) / cards.length) * 100}%`,
                backgroundColor: theme.primary,
              },
            ]}
          />
        </View>
      </View>

      <Pressable onPress={handleFlip} style={styles.cardContainer}>
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: theme.backgroundDefault, width: cardWidth, height: cardHeight },
            frontStyle,
          ]}
        >
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {t.flashcards.question}
          </ThemedText>
          <ThemedText type="h3" style={[styles.cardText, isRTL && styles.rtlText]}>
            {currentCard?.front}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {t.flashcards.tapToFlip}
          </ThemedText>
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            styles.cardBack,
            { backgroundColor: theme.primary, width: cardWidth, height: cardHeight },
            backStyle,
          ]}
        >
          <ThemedText type="caption" style={{ color: "rgba(255,255,255,0.7)" }}>
            {t.flashcards.answer}
          </ThemedText>
          <ThemedText type="h3" style={[styles.cardText, { color: "#FFFFFF" }, isRTL && styles.rtlText]}>
            {currentCard?.back}
          </ThemedText>
          <ThemedText type="small" style={{ color: "rgba(255,255,255,0.7)" }}>
            {t.flashcards.tapToFlipBack}
          </ThemedText>
        </Animated.View>
      </Pressable>

      <View style={[styles.actions, isRTL && styles.rowReverse]}>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: theme.error + "15", opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={handleDontKnow}
        >
          <Feather name="x" size={28} color={theme.error} />
          <ThemedText type="small" style={{ color: theme.error, marginTop: Spacing.xs }}>
            {t.flashcards.dontKnow}
          </ThemedText>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: theme.accent + "15", opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={handleKnow}
        >
          <Feather name="check" size={28} color={theme.accent} />
          <ThemedText type="small" style={{ color: theme.accent, marginTop: Spacing.xs }}>
            {t.flashcards.knowIt}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progress: {
    paddingHorizontal: Spacing.lg,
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
  cardContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
  },
  cardBack: {
    position: "absolute",
  },
  cardText: {
    textAlign: "center",
    marginVertical: Spacing.lg,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing["3xl"],
    paddingTop: Spacing.md,
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  actionButton: {
    width: 90,
    height: 90,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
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
  rtlText: {
    textAlign: "right",
  },
  completeState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  completeIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  completeTitle: {
    marginBottom: Spacing.sm,
  },
  scoreCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
    minWidth: 150,
  },
  restartButton: {
    minWidth: 200,
  },
});
