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
type RouteType = RouteProp<CoursesStackParamList, "Faculties">;

interface Faculty {
  id: number;
  universityId: number;
  nameEn: string;
  nameAr: string;
  icon: string;
  order: number;
  isActive: boolean;
}

export default function FacultiesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { t, isRTL, language } = useLanguage();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();

  const { data: faculties = [], isLoading, error } = useQuery<Faculty[]>({
    queryKey: [`/api/universities/${route.params.universityId}/faculties`],
  });

  const handlePress = (faculty: Faculty) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Majors", {
      facultyId: String(faculty.id),
      facultyName: language === "ar" ? faculty.nameAr : faculty.nameEn,
    });
  };

  const getIcon = (icon: string | null): string => {
    const iconMap: Record<string, string> = {
      "cpu": "cpu",
      "activity": "activity",
      "flask": "filter",
      "briefcase": "briefcase",
      "book": "book",
      "code": "code",
      "terminal": "terminal",
    };
    return iconMap[icon || ""] || "folder";
  };

  const renderItem = ({ item }: { item: Faculty }) => (
    <Card elevation={1} style={[styles.card, isRTL && styles.cardRTL]} onPress={() => handlePress(item)}>
      <View style={[styles.iconContainer, { backgroundColor: theme.secondary + "15" }]}>
        <Feather name={getIcon(item.icon) as any} size={28} color={theme.secondary} />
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
      data={faculties}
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
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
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
