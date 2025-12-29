import React, { useState, useCallback } from "react";
import { View, StyleSheet, Pressable, Alert, TextInput, Platform, Switch, Modal, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/contexts/LanguageContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getUserProfile, saveUserProfile, clearAllData, getStudySessions, getQuizResults } from "@/lib/storage";
import { getUniversity, getFaculty, getMajor, universities } from "@/lib/mockData";
import type { UserProfile } from "@/lib/types";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { language, t, setLanguage, isRTL } = useLanguage();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [totalHours, setTotalHours] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [showUniversityModal, setShowUniversityModal] = useState(false);
  const [showAppearanceModal, setShowAppearanceModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        const [profileData, sessions, quizResults] = await Promise.all([
          getUserProfile(),
          getStudySessions(),
          getQuizResults(),
        ]);
        if (profileData) {
          setProfile(profileData);
          setEditName(profileData.name);
        } else {
          const newProfile: UserProfile = {
            id: "user1",
            name: "Student",
            streak: 0,
          };
          await saveUserProfile(newProfile);
          setProfile(newProfile);
          setEditName(newProfile.name);
        }
        setTotalHours(Math.round(sessions.reduce((acc, s) => acc + s.duration, 0) / 60));
        setTotalQuizzes(quizResults.length);
      };
      loadProfile();
    }, [])
  );

  const handleSave = async () => {
    if (!profile || !editName.trim()) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const updatedProfile = { ...profile, name: editName.trim() };
    await saveUserProfile(updatedProfile);
    setProfile(updatedProfile);
    setIsEditing(false);
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will delete all your study sessions, quiz results, and progress. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            }
            await clearAllData();
            setTotalHours(0);
            setTotalQuizzes(0);
            const newProfile: UserProfile = {
              id: "user1",
              name: profile?.name || "Student",
              streak: 0,
            };
            await saveUserProfile(newProfile);
            setProfile(newProfile);
          },
        },
      ]
    );
  };

  const handleSelectUniversity = async (universityId: string) => {
    if (!profile) return;
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    const updatedProfile = { ...profile, universityId };
    await saveUserProfile(updatedProfile);
    setProfile(updatedProfile);
    setShowUniversityModal(false);
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    setNotificationsEnabled(value);
  };

  const handleAppearancePress = () => {
    setShowAppearanceModal(true);
  };

  const university = profile?.universityId ? getUniversity(profile.universityId) : null;
  const faculty = profile?.facultyId ? getFaculty(profile.facultyId) : null;
  const major = profile?.majorId ? getMajor(profile.majorId) : null;

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={[styles.avatarSection, { backgroundColor: theme.backgroundDefault }]}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Feather name="user" size={48} color="#FFF" />
        </View>
        {isEditing ? (
          <View style={styles.editNameContainer}>
            <TextInput
              style={[
                styles.nameInput,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundSecondary,
                  borderColor: theme.primary,
                },
              ]}
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              placeholderTextColor={theme.textSecondary}
              autoFocus
            />
            <View style={styles.editActions}>
              <Pressable
                style={[styles.editButton, { backgroundColor: theme.backgroundSecondary }]}
                onPress={() => {
                  setEditName(profile?.name || "");
                  setIsEditing(false);
                }}
              >
                <ThemedText type="small">Cancel</ThemedText>
              </Pressable>
              <Pressable
                style={[styles.editButton, { backgroundColor: theme.primary }]}
                onPress={handleSave}
              >
                <ThemedText type="small" style={{ color: "#FFF" }}>
                  Save
                </ThemedText>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable style={styles.nameSection} onPress={() => setIsEditing(true)}>
            <ThemedText type="h2">{profile?.name || "Student"}</ThemedText>
            <Feather name="edit-2" size={16} color={theme.textSecondary} />
          </Pressable>
        )}
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {university?.name || "Select your university"}
        </ThemedText>
      </View>

      <View style={styles.statsRow}>
        <Card elevation={1} style={styles.miniStat}>
          <ThemedText type="h3" style={{ color: theme.primary }}>
            {profile?.streak || 0}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Streak
          </ThemedText>
        </Card>
        <Card elevation={1} style={styles.miniStat}>
          <ThemedText type="h3" style={{ color: theme.secondary }}>
            {totalHours}h
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Study Time
          </ThemedText>
        </Card>
        <Card elevation={1} style={styles.miniStat}>
          <ThemedText type="h3" style={{ color: theme.accent }}>
            {totalQuizzes}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Quizzes
          </ThemedText>
        </Card>
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>Settings</ThemedText>

      <Card elevation={1} style={styles.settingsCard}>
        <Pressable style={styles.settingItem} onPress={() => setShowUniversityModal(true)}>
          <View style={[styles.settingIcon, { backgroundColor: theme.primary + "15" }]}>
            <Feather name="book" size={20} color={theme.primary} />
          </View>
          <ThemedText type="body" style={styles.settingText}>
            My University
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {university?.name || "Not set"}
          </ThemedText>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>

        <View style={[styles.divider, { backgroundColor: theme.backgroundSecondary }]} />

        <View style={styles.settingItem}>
          <View style={[styles.settingIcon, { backgroundColor: theme.secondary + "15" }]}>
            <Feather name="bell" size={20} color={theme.secondary} />
          </View>
          <ThemedText type="body" style={styles.settingText}>
            Notifications
          </ThemedText>
          <Switch
            value={notificationsEnabled}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: theme.backgroundSecondary, true: theme.secondary }}
            thumbColor={notificationsEnabled ? "#fff" : "#f4f3f4"}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: theme.backgroundSecondary }]} />

        <Pressable style={styles.settingItem} onPress={() => setShowLanguageModal(true)}>
          <View style={[styles.settingIcon, { backgroundColor: theme.accent + "15" }]}>
            <Feather name="globe" size={20} color={theme.accent} />
          </View>
          <ThemedText type="body" style={styles.settingText}>
            {t.profile.language}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {language === "ar" ? t.profile.arabic : t.profile.english}
          </ThemedText>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>

        <View style={[styles.divider, { backgroundColor: theme.backgroundSecondary }]} />

        <Pressable style={styles.settingItem} onPress={handleAppearancePress}>
          <View style={[styles.settingIcon, { backgroundColor: theme.secondary + "15" }]}>
            <Feather name={isDark ? "moon" : "sun"} size={20} color={theme.secondary} />
          </View>
          <ThemedText type="body" style={styles.settingText}>
            {t.profile.darkMode}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {isDark ? "Dark" : "Light"} (Auto)
          </ThemedText>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
      </Card>

      <ThemedText type="h4" style={styles.sectionTitle}>Data</ThemedText>

      <Card elevation={1} style={styles.settingsCard}>
        <Pressable style={styles.settingItem} onPress={handleClearData}>
          <View style={[styles.settingIcon, { backgroundColor: theme.error + "15" }]}>
            <Feather name="trash-2" size={20} color={theme.error} />
          </View>
          <ThemedText type="body" style={[styles.settingText, { color: theme.error }]}>
            Clear All Data
          </ThemedText>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
      </Card>

      <View style={styles.footer}>
        <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
          Darsak v1.0.0
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
          Your smart university companion
        </ThemedText>
      </View>

      <Modal
        visible={showUniversityModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUniversityModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="h3">Select University</ThemedText>
              <Pressable onPress={() => setShowUniversityModal(false)}>
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>
            <FlatList
              data={universities}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  style={[
                    styles.universityItem,
                    profile?.universityId === item.id && { backgroundColor: theme.primary + "20" },
                  ]}
                  onPress={() => handleSelectUniversity(item.id)}
                >
                  <View style={[styles.universityIcon, { backgroundColor: theme.primary + "15" }]}>
                    <Feather name="book-open" size={20} color={theme.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText type="body">{item.name}</ThemedText>
                  </View>
                  {profile?.universityId === item.id ? (
                    <Feather name="check-circle" size={20} color={theme.primary} />
                  ) : null}
                </Pressable>
              )}
              ItemSeparatorComponent={() => (
                <View style={[styles.divider, { backgroundColor: theme.backgroundSecondary, marginLeft: 0 }]} />
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAppearanceModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowAppearanceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.alertContent, { backgroundColor: theme.backgroundDefault }]}>
            <View style={[styles.alertIconContainer, { backgroundColor: theme.accent + "20" }]}>
              <Feather name={isDark ? "moon" : "sun"} size={32} color={theme.accent} />
            </View>
            <ThemedText type="h3" style={styles.alertTitle}>Appearance</ThemedText>
            <ThemedText type="body" style={[styles.alertMessage, { color: theme.textSecondary }]}>
              The app automatically follows your device's theme settings. Change your device theme to switch between light and dark mode.
            </ThemedText>
            <Pressable
              style={[styles.alertButton, { backgroundColor: theme.primary }]}
              onPress={() => setShowAppearanceModal(false)}
            >
              <ThemedText type="body" style={{ color: "#fff", fontWeight: "600" }}>OK</ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showLanguageModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="h3">{t.profile.selectLanguage}</ThemedText>
              <Pressable onPress={() => setShowLanguageModal(false)}>
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>
            <Pressable
              style={[
                styles.languageItem,
                language === "ar" && { backgroundColor: theme.primary + "20" },
              ]}
              onPress={async () => {
                if (Platform.OS !== "web") {
                  Haptics.selectionAsync();
                }
                await setLanguage("ar");
                setShowLanguageModal(false);
              }}
            >
              <View style={[styles.languageIcon, { backgroundColor: theme.primary + "15" }]}>
                <ThemedText type="body" style={{ fontWeight: "700" }}>ع</ThemedText>
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="body">{t.profile.arabic}</ThemedText>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>العربية</ThemedText>
              </View>
              {language === "ar" ? (
                <Feather name="check-circle" size={20} color={theme.primary} />
              ) : null}
            </Pressable>
            <View style={[styles.divider, { backgroundColor: theme.backgroundSecondary, marginLeft: 0 }]} />
            <Pressable
              style={[
                styles.languageItem,
                language === "en" && { backgroundColor: theme.primary + "20" },
              ]}
              onPress={async () => {
                if (Platform.OS !== "web") {
                  Haptics.selectionAsync();
                }
                await setLanguage("en");
                setShowLanguageModal(false);
              }}
            >
              <View style={[styles.languageIcon, { backgroundColor: theme.secondary + "15" }]}>
                <ThemedText type="body" style={{ fontWeight: "700" }}>En</ThemedText>
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="body">{t.profile.english}</ThemedText>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>English</ThemedText>
              </View>
              {language === "en" ? (
                <Feather name="check-circle" size={20} color={theme.primary} />
              ) : null}
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  avatarSection: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  nameSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  editNameContainer: {
    width: "100%",
    alignItems: "center",
  },
  nameInput: {
    width: "80%",
    height: 48,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    textAlign: "center",
  },
  editActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  editButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  miniStat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  settingsCard: {
    marginBottom: Spacing.lg,
    padding: 0,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  settingText: {
    flex: 1,
  },
  divider: {
    height: 1,
    marginLeft: Spacing.lg + 40 + Spacing.md,
  },
  footer: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: "70%",
    paddingBottom: Spacing.xl,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  universityItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  universityIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  alertContent: {
    margin: Spacing.xl,
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
  },
  alertIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  alertTitle: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  alertMessage: {
    textAlign: "center",
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  alertButton: {
    paddingHorizontal: Spacing.xl * 2,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  languageItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  languageIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
});
