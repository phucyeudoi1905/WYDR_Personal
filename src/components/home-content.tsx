"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useLanguage } from "@/components/providers";

type HomeContentProps = {
  isLoggedIn: boolean;
};

export function HomeContent({ isLoggedIn }: HomeContentProps) {
  const { t } = useLanguage();

  return (
    <main className="grid-bg flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-2xl space-y-5 border-accent/70">
        <div className="flex items-center justify-between">
          <h1 className="text-glitch font-['Orbitron'] text-3xl uppercase tracking-[0.22em] text-accent">
            {t("homeTitle")}
          </h1>
          <LanguageSwitcher />
        </div>
        <p className="text-sm text-muted-foreground">
          {t("homeSubtitle")}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={isLoggedIn ? "/dashboard" : "/login"}>
            <Button>{isLoggedIn ? t("homeOpenDashboard") : t("homeLogin")}</Button>
          </Link>
          {!isLoggedIn ? (
            <Link href="/register">
              <Button variant="secondary">{t("homeRegister")}</Button>
            </Link>
          ) : null}
        </div>
      </Card>
    </main>
  );
}
