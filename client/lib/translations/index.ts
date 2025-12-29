import { ar } from "./ar";
import { en } from "./en";

export type Language = "ar" | "en";
export type TranslationKey = keyof typeof ar;
export type TranslationValue = typeof ar;

export const translations = {
  ar,
  en,
};

export function getTranslation(language: Language) {
  return translations[language];
}

export function isRTL(language: Language): boolean {
  return language === "ar";
}
