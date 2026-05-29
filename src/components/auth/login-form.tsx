"use client";

import Link from "next/link";
import { signInWithEmail } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useLanguage } from "@/components/providers";

type LoginFormProps = {
  error?: string;
  message?: string;
  next?: string;
};

export function LoginForm({ error, message, next }: LoginFormProps) {
  const { t } = useLanguage();

  return (
    <main className="grid-bg flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md space-y-5 border-accent/60">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-glitch font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent">
              {t("loginTitle")}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground terminal-cursor">
              {t("loginSubtitle")}
            </p>
          </div>
          <LanguageSwitcher />
        </div>

        <form action={signInWithEmail} className="space-y-3">
          <input type="hidden" name="next" value={next ?? "/dashboard"} />
          <Input withPrompt name="email" type="email" placeholder={t("placeholderEmail")} required />
          <Input withPrompt name="password" type="password" placeholder={t("placeholderPassword")} required />
          <Button type="submit" className="w-full">
            {t("loginBtn")}
          </Button>
        </form>

        <OAuthButtons />

        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        {message ? (
          <p className="text-xs text-accent-tertiary">{t("loginCheckInbox")}</p>
        ) : null}

        <p className="text-xs text-muted-foreground">
          {t("loginNoAccount")}{" "}
          <Link className="text-accent-secondary hover:underline" href="/register">
            {t("loginRegisterLink")}
          </Link>
        </p>
      </Card>
    </main>
  );
}
