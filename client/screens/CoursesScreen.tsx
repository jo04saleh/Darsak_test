import React from "react";
import { FlatList, View, StyleSheet } from "react-native";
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
import { getCoursesByMajor } from "@/lib/mockData";
import type { Course } from "@/lib/types";
import type { CoursesStackParamList } from "@/navigation/CoursesStackNavigator";

type NavigationProp = NativeStackNavigationProp<CoursesStackParamList>;
type RouteType = RouteProp<CoursesStackParamList, "Courses">;

export default function CoursesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();

  const courses = getCoursesByMajor(route.params.majorId);

  const handlePress = (course: Course) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("CourseDetail", { courseId: course.id });
  };

  const renderItem = ({ item }: { item: Course }) => (
    <Card elevation={1} style={styles.card} onPress={() => handlePress(item)}>
      <View style={styles.header}>
        <View style={[styles.codeTag, { backgroundColor: theme.primary + "15" }]}>
          <ThemedText type="caption" style={{ color: theme.primary }}>
            {item.code}
          </ThemedText>
        </View>
        <View style={[styles.progressCircle, { borderColor: theme.primary }]}>
          <ThemedText type="caption" style={{ color: theme.primary }}>
            {item.progress}%
          </ThemedText>
        </View>
      </View>
      <ThemedText type="h4" style={styles.name}>{item.name}</ThemedText>
      <ThemedText type="small" style={{ color: theme.textSecondary }}>
        {item.description}
      </ThemedText>
      <View style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}>
        <View
          style={[styles.progressFill, { width: `${item.progress}%`, backgroundColor: theme.primary }]}
        />
      </View>
    </Card>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={courses}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  codeTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  progressCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    marginBottom: Spacing.xs,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginTop: Spacing.md,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
});
