import { LanguageProvider } from "@/components/providers";
import { LoginForm } from "@/components/auth/login-form";

type LoginPageProps = {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <LanguageProvider>
      <LoginForm
        error={params.error}
        message={params.message}
        next={params.next}
      />
    </LanguageProvider>
  );
}
