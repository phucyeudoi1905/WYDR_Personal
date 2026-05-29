"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

type Provider = "github" | "google";

async function signInWithProvider(provider: Provider) {
  const supabase = createClient();
  const origin = window.location.origin;
  await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  });
}

export function OAuthButtons() {
  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" onClick={() => signInWithProvider("github")}>
        OAuth Github
      </Button>
      <Button variant="ghost" onClick={() => signInWithProvider("google")}>
        OAuth Google
      </Button>
    </div>
  );
}
