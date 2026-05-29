"use client";

import { useLanguage } from "@/components/providers";

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => setLocale("vi")}
        className={`chamfer px-2 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
          locale === "vi"
            ? "border border-accent bg-accent/15 text-accent shadow-[0_0_6px_rgba(0,255,136,0.3)]"
            : "border border-border text-muted-foreground hover:border-accent/50 hover:text-foreground"
        }`}
        title="Tiếng Việt"
      >
        VI
      </button>
      <button
        onClick={() => setLocale("en")}
        className={`chamfer px-2 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
          locale === "en"
            ? "border border-accent-tertiary bg-accent-tertiary/15 text-accent-tertiary shadow-[0_0_6px_rgba(0,212,255,0.3)]"
            : "border border-border text-muted-foreground hover:border-accent-tertiary/50 hover:text-foreground"
        }`}
        title="English"
      >
        EN
      </button>
    </div>
  );
}
