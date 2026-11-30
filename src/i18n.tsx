import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import en from "./locales/en.json";
import ur from "./locales/ur.json";

const translations = { en, ur };
export type Language = keyof typeof translations;

const STORAGE_KEY = "hj-lang";
const initial: Language = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && saved in translations ? (saved as Language) : "en";
  } catch {
    return "en";
  }
})();

let currentLanguage: Language = initial;

export function setLanguage(lang: Language) {
  if (translations[lang]) currentLanguage = lang;
}

export function getLanguage(): Language {
  return currentLanguage;
}

export const availableLanguages: Language[] = Object.keys(translations) as Language[];

export const languageNames: Record<Language, string> = { en: "EN", ur: "اردو" };

export function t(key: string): string {
  let value: unknown = translations[currentLanguage];
  for (const part of key.split(".")) {
    if (value == null || typeof value !== "object") return key;
    value = (value as Record<string, unknown>)[part];
  }
  return typeof value === "string" ? value : key;
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLang] = useState<Language>(currentLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* storage unavailable */
    }
  }, [language]);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    setLang(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
