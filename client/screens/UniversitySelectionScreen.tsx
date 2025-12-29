import React, { useState } from "react";
import { View, StyleSheet, ActivityIndicator, FlatList, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { useColorScheme } from "react-native";
import { Feather } from "@expo/vector-icons";
import { getApiUrl } from "@/lib/query-client";

interface University {
  id: number;
  nameEn: string;
  nameAr: string;
}

interface Faculty {
  id: number;
  nameEn: string;
  nameAr: string;
  universityId: number;
}

interface Major {
  id: number;
  nameEn: string;
  nameAr: string;
  facultyId: number;
}

type Step = "university" | "faculty" | "major";

export default function UniversitySelectionScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === "dark" ? "dark" : "light"];
  const { updateProfile } = useAuth();
  
  const [step, setStep] = useState<Step>("university");
  const [selectedUniversity, setSelectedUniversity] = useState<University | null>(null);
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
  const [selectedMajor, setSelectedMajor] = useState<Major | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: universities = [], isLoading: loadingUniversities } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  const universityId = selectedUniversity?.id;
  const { data: faculties = [], isLoading: loadingFaculties } = useQuery<Faculty[]>({
    queryKey: ["/api/universities", universityId, "faculties"],
    queryFn: async () => {
      if (!universityId) return [];
      const response = await fetch(new URL(`/api/universities/${universityId}/faculties`, getApiUrl()).toString());
      if (!response.ok) throw new Error("Failed to fetch faculties");
      return response.json();
    },
    enabled: !!universityId,
  });

  const facultyId = selectedFaculty?.id;
  const { data: majors = [], isLoading: loadingMajors } = useQuery<Major[]>({
    queryKey: ["/api/faculties", facultyId, "majors"],
    queryFn: async () => {
      if (!facultyId) return [];
      const response = await fetch(new URL(`/api/faculties/${facultyId}/majors`, getApiUrl()).toString());
      if (!response.ok) throw new Error("Failed to fetch majors");
      return response.json();
    },
    enabled: !!facultyId,
  });

  const handleUniversitySelect = (university: University) => {
    setSelectedUniversity(university);
    setSelectedFaculty(null);
    setSelectedMajor(null);
    setStep("faculty");
  };

  const handleFacultySelect = (faculty: Faculty) => {
    setSelectedFaculty(faculty);
    setSelectedMajor(null);
    setStep("major");
  };

  const handleMajorSelect = (major: Major) => {
    setSelectedMajor(major);
  };

  const handleBack = () => {
    if (step === "major") {
      setStep("faculty");
      setSelectedMajor(null);
    } else if (step === "faculty") {
      setStep("university");
      setSelectedFaculty(null);
    }
  };

  const handleSubmit = async () => {
    if (!selectedUniversity || !selectedFaculty || !selectedMajor) return;
    
    setIsSubmitting(true);
    try {
      await updateProfile({
        universityId: selectedUniversity.id,
        facultyId: selectedFaculty.id,
        majorId: selectedMajor.id,
      });
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderItem = ({ item }: { item: University | Faculty | Major }) => {
    const isSelected = 
      (step === "university" && selectedUniversity?.id === item.id) ||
      (step === "faculty" && selectedFaculty?.id === item.id) ||
      (step === "major" && selectedMajor?.id === item.id);

    return (
      <Pressable
        onPress={() => {
          if (step === "university") handleUniversitySelect(item as University);
          else if (step === "faculty") handleFacultySelect(item as Faculty);
          else handleMajorSelect(item as Major);
        }}
      >
        <Card style={isSelected ? [styles.itemCard, styles.itemCardSelected] : styles.itemCard}>
          <View style={styles.itemContent}>
            <ThemedText style={styles.itemNameAr}>{item.nameAr}</ThemedText>
            <ThemedText style={styles.itemNameEn}>{item.nameEn}</ThemedText>
          </View>
          {isSelected ? (
            <Feather name="check-circle" size={24} color={theme.primary} />
          ) : null}
        </Card>
      </Pressable>
    );
  };

  const getStepTitle = () => {
    switch (step) {
      case "university": return "اختر جامعتك";
      case "faculty": return "اختر كليتك";
      case "major": return "اختر تخصصك";
    }
  };

  const getStepSubtitle = () => {
    switch (step) {
      case "university": return "Select your university";
      case "faculty": return "Select your faculty";
      case "major": return "Select your major";
    }
  };

  const getData = () => {
    switch (step) {
      case "university": return universities || [];
      case "faculty": return faculties || [];
      case "major": return majors || [];
    }
  };

  const isLoading = 
    (step === "university" && loadingUniversities) ||
    (step === "faculty" && loadingFaculties) ||
    (step === "major" && loadingMajors);

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + Spacing.xl }]}>
      <View style={styles.header}>
        {step !== "university" ? (
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color={theme.text} />
          </Pressable>
        ) : (
          <View style={styles.backButton} />
        )}
        <View style={styles.headerTitle}>
          <ThemedText style={styles.titleAr}>{getStepTitle()}</ThemedText>
          <ThemedText style={styles.subtitleEn}>{getStepSubtitle()}</ThemedText>
        </View>
        <View style={styles.backButton} />
      </View>

      <View style={styles.progressContainer}>
        <View style={[styles.progressStep, step === "university" && styles.progressStepActive]} />
        <View style={[styles.progressStep, step === "faculty" && styles.progressStepActive]} />
        <View style={[styles.progressStep, step === "major" && styles.progressStepActive]} />
      </View>

      {selectedUniversity && step !== "university" ? (
        <View style={styles.breadcrumb}>
          <ThemedText style={styles.breadcrumbText}>{selectedUniversity.nameAr}</ThemedText>
          {selectedFaculty && step === "major" ? (
            <>
              <Feather name="chevron-right" size={16} color={theme.textSecondary} />
              <ThemedText style={styles.breadcrumbText}>{selectedFaculty.nameAr}</ThemedText>
            </>
          ) : null}
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <FlatList
          data={getData()}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="inbox" size={48} color={theme.textSecondary} />
              <ThemedText style={styles.emptyText}>لا توجد بيانات متاحة</ThemedText>
              <ThemedText style={styles.emptySubtext}>No data available</ThemedText>
            </View>
          }
        />
      )}

      {step === "major" && selectedMajor ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
          <Button
            onPress={handleSubmit}
            disabled={isSubmitting}
            style={styles.submitButton}
          >
            {isSubmitting ? "جاري الحفظ..." : "تأكيد الاختيار"}
          </Button>
        </View>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    alignItems: "center",
  },
  titleAr: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "700",
  },
  subtitleEn: {
    fontSize: Typography.small.fontSize,
    opacity: 0.7,
  },
  progressContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  progressStep: {
    width: 60,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.light.cardBorder,
  },
  progressStepActive: {
    backgroundColor: Colors.light.primary,
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.xs,
  },
  breadcrumbText: {
    fontSize: Typography.small.fontSize,
    opacity: 0.7,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  itemCardSelected: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
  },
  itemContent: {
    flex: 1,
  },
  itemNameAr: {
    fontSize: Typography.h4.fontSize,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  itemNameEn: {
    fontSize: Typography.small.fontSize,
    opacity: 0.7,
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
    paddingTop: 100,
  },
  emptyText: {
    fontSize: Typography.h4.fontSize,
    marginTop: Spacing.md,
    opacity: 0.7,
  },
  emptySubtext: {
    fontSize: Typography.small.fontSize,
    opacity: 0.5,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: "transparent",
  },
  submitButton: {
    width: "100%",
  },
});
