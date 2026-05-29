import { LanguageProvider } from "@/components/providers";
import { RegisterForm } from "@/components/auth/register-form";

type RegisterPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;

  return (
    <LanguageProvider>
      <RegisterForm error={params.error} />
    </LanguageProvider>
  );
}
