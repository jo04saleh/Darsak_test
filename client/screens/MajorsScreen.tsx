import React from "react";
import { FlatList, View, StyleSheet, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useQuery } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/contexts/LanguageContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { CoursesStackParamList } from "@/navigation/CoursesStackNavigator";

type NavigationProp = NativeStackNavigationProp<CoursesStackParamList>;
type RouteType = RouteProp<CoursesStackParamList, "Majors">;

interface Major {
  id: number;
  facultyId: number;
  nameEn: string;
  nameAr: string;
  order: number;
  isActive: boolean;
}

export default function MajorsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { t, isRTL, language } = useLanguage();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();

  const { data: majors = [], isLoading, error } = useQuery<Major[]>({
    queryKey: [`/api/faculties/${route.params.facultyId}/majors`],
  });

  const handlePress = (major: Major) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Courses", {
      majorId: String(major.id),
      majorName: language === "ar" ? major.nameAr : major.nameEn,
    });
  };

  const renderItem = ({ item }: { item: Major }) => (
    <Card elevation={1} style={[styles.card, isRTL && styles.cardRTL]} onPress={() => handlePress(item)}>
      <View style={[styles.iconContainer, { backgroundColor: theme.accent + "15" }]}>
        <Feather name="layers" size={24} color={theme.accent} />
      </View>
      <View style={styles.info}>
        <ThemedText type="h4" style={isRTL ? styles.rtlText : undefined}>
          {language === "ar" ? item.nameAr : item.nameEn}
        </ThemedText>
        <ThemedText type="small" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
          {language === "ar" ? item.nameEn : item.nameAr}
        </ThemedText>
      </View>
      <Feather name={isRTL ? "chevron-left" : "chevron-right"} size={24} color={theme.textSecondary} />
    </Card>
  );

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <ThemedText type="body" style={{ marginTop: Spacing.md, color: theme.textSecondary }}>
          {t.common.loading}
        </ThemedText>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <Feather name="alert-circle" size={48} color={theme.error} />
        <ThemedText type="body" style={{ marginTop: Spacing.md, color: theme.textSecondary }}>
          {t.common.error}
        </ThemedText>
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={majors}
      renderItem={renderItem}
      keyExtractor={(item) => String(item.id)}
      ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Feather name="inbox" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
            {t.common.noData}
          </ThemedText>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  cardRTL: {
    flexDirection: "row-reverse",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  info: {
    flex: 1,
  },
  rtlText: {
    textAlign: "right",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["3xl"],
  },
  emptyText: {
    marginTop: Spacing.md,
    textAlign: "center",
  },
});
