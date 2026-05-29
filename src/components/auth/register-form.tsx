"use client";

import Link from "next/link";
import { signUpWithEmail } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useLanguage } from "@/components/providers";

type RegisterFormProps = {
  error?: string;
};

export function RegisterForm({ error }: RegisterFormProps) {
  const { t } = useLanguage();

  return (
    <main className="grid-bg flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md space-y-5 border-accent-secondary/60">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-glitch font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent-secondary">
              {t("registerTitle")}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground terminal-cursor">
              {t("registerSubtitle")}
            </p>
          </div>
          <LanguageSwitcher />
        </div>

        <form action={signUpWithEmail} className="space-y-3">
          <Input withPrompt name="displayName" placeholder={t("placeholderDisplayName")} required />
          <Input withPrompt name="email" type="email" placeholder={t("placeholderEmail")} required />
          <Input withPrompt name="password" type="password" placeholder={t("placeholderPassword")} required />
          <Button type="submit" variant="secondary" className="w-full">
            {t("registerBtn")}
          </Button>
        </form>

        {error ? <p className="text-xs text-destructive">{error}</p> : null}

        <p className="text-xs text-muted-foreground">
          {t("registerHasAccount")}{" "}
          <Link className="text-accent hover:underline" href="/login">
            {t("registerLoginLink")}
          </Link>
        </p>
      </Card>
    </main>
  );
}
