import React from "react";
import { FlatList, View, StyleSheet, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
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

interface University {
  id: number;
  nameEn: string;
  nameAr: string;
  order: number;
  isActive: boolean;
}

export default function UniversitiesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { t, isRTL, language } = useLanguage();
  const navigation = useNavigation<NavigationProp>();

  const { data: universities = [], isLoading, error } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  const handlePress = (university: University) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Faculties", {
      universityId: String(university.id),
      universityName: language === "ar" ? university.nameAr : university.nameEn,
    });
  };

  const renderItem = ({ item }: { item: University }) => (
    <Card elevation={1} style={styles.card} onPress={() => handlePress(item)}>
      <View style={[styles.iconContainer, { backgroundColor: theme.primary + "15" }]}>
        <Feather name="book-open" size={32} color={theme.primary} />
      </View>
      <ThemedText type="h4" style={[styles.name, isRTL && styles.rtlText]}>
        {language === "ar" ? item.nameAr : item.nameEn}
      </ThemedText>
      <ThemedText type="small" style={[{ color: theme.textSecondary }, isRTL && styles.rtlText]}>
        {language === "ar" ? item.nameEn : item.nameAr}
      </ThemedText>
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
      data={universities}
      renderItem={renderItem}
      keyExtractor={(item) => String(item.id)}
      numColumns={2}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={
        <ThemedText type="body" style={[styles.header, { color: theme.textSecondary }, isRTL && styles.rtlText]}>
          {t.courses.selectUniversity}
        </ThemedText>
      }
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
  header: {
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  row: {
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  card: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  name: {
    textAlign: "center",
    marginBottom: Spacing.xs,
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
