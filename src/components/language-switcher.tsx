"use client";

import { useLanguage } from "@/components/language-provider";

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-md px-2 py-1 transition-colors ${
          locale === "en"
            ? "bg-white text-slate-900 shadow-2xs"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("sw")}
        className={`rounded-md px-2 py-1 transition-colors ${
          locale === "sw"
            ? "bg-white text-[#0F294E] shadow-2xs"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        SW
      </button>
    </div>
  );
}
