"use client";

import { createContext, useContext, useEffect } from "react";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (next: Locale) => void;
}

const ENGLISH_DICT = getDictionary("en");

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  t: ENGLISH_DICT,
  setLocale: () => {},
});

export function LanguageProvider({
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.cookie = "sahihi_locale=en; path=/; max-age=0; samesite=lax";
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        locale: "en",
        t: ENGLISH_DICT,
        setLocale: () => {},
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
