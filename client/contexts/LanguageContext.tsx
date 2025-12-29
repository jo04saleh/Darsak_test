import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager, Platform } from "react-native";
import { translations, Language, isRTL } from "@/lib/translations";
import { useAuth } from "./AuthContext";

const LANGUAGE_STORAGE_KEY = "darsak_language";

type TranslationType = typeof translations.ar;

interface LanguageContextType {
  language: Language;
  t: TranslationType;
  isRTL: boolean;
  setLanguage: (lang: Language) => Promise<void>;
  toggleLanguage: () => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>("ar");
  const { user, updateProfile } = useAuth();

  useEffect(() => {
    loadLanguage();
  }, []);

  useEffect(() => {
    if (user?.language && (user.language === "ar" || user.language === "en")) {
      setLanguageState(user.language);
    }
  }, [user?.language]);

  const loadLanguage = async () => {
    try {
      const storedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (storedLanguage === "ar" || storedLanguage === "en") {
        setLanguageState(storedLanguage);
      }
    } catch (error) {
      console.error("Failed to load language:", error);
    }
  };

  const setLanguage = useCallback(async (lang: Language) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      setLanguageState(lang);

      const rtl = isRTL(lang);
      if (Platform.OS !== "web" && I18nManager.isRTL !== rtl) {
        I18nManager.allowRTL(rtl);
        I18nManager.forceRTL(rtl);
      }

      if (user) {
        await updateProfile({ language: lang });
      }
    } catch (error) {
      console.error("Failed to set language:", error);
    }
  }, [user, updateProfile]);

  const toggleLanguage = useCallback(async () => {
    const newLang = language === "ar" ? "en" : "ar";
    await setLanguage(newLang);
  }, [language, setLanguage]);

  const value: LanguageContextType = {
    language,
    t: translations[language],
    isRTL: isRTL(language),
    setLanguage,
    toggleLanguage,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
