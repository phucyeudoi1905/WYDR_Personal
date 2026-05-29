"use client";

import { useLanguage } from "@/components/providers";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="relative z-20 border-t border-border bg-card/70 px-4 py-3 text-center text-xs text-muted-foreground">
      {t("footerDesign")}
    </footer>
  );
}

/** Fallback footer for when there's no LanguageProvider */
export function StaticFooter() {
  return (
    <footer className="relative z-20 border-t border-border bg-card/70 px-4 py-3 text-center text-xs text-muted-foreground">
      design by Hoàng Phúc
    </footer>
  );
}
