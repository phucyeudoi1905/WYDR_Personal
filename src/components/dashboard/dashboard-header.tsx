"use client";

import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useLanguage } from "@/components/providers";

type DashboardHeaderProps = {
  username: string;
};

export function DashboardHeader({ username }: DashboardHeaderProps) {
  const { t } = useLanguage();

  return (
    <header className="relative z-20 border-b border-border bg-card/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Link
          href="/dashboard"
          className="font-['Orbitron'] text-sm uppercase tracking-[0.25em] text-accent"
        >
          {t("navTitle")}
        </Link>
        <nav className="flex items-center gap-2">
          <Link className="px-2 py-1 text-xs text-foreground hover:text-accent" href="/tasks">
            {t("navTasks")}
          </Link>
          <Link
            className="px-2 py-1 text-xs text-foreground hover:text-accent-secondary"
            href="/expenses"
          >
            {t("navExpenses")}
          </Link>
          <Link
            className="px-2 py-1 text-xs text-foreground hover:text-accent-tertiary"
            href="/stats"
          >
            {t("navStats")}
          </Link>
          <Link
            className="px-2 py-1 text-xs text-foreground hover:text-accent"
            href="/analytics"
          >
            {t("navAnalytics")}
          </Link>
          <LanguageSwitcher />
          <span className="hidden text-xs text-accent-tertiary sm:inline">
            {t("welcome")}: {username}
          </span>
          <form action={signOut}>
            <Button variant="ghost" type="submit">
              {t("logout")}
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}
