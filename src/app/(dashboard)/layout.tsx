import { createClient } from "@/lib/supabase/server";
import { LanguageProvider, CategoriesProvider } from "@/components/providers";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import type { Category } from "@/types/database";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const username =
    (user?.user_metadata?.display_name as string | undefined) ||
    (user?.email ? user.email.split("@")[0] : "User");

  // Fetch categories from DB
  const { data: categoriesData } = await supabase
    .from("categories")
    .select("*")
    .order("is_default", { ascending: false })
    .order("name", { ascending: true });

  const categories = (categoriesData ?? []) as Category[];

  return (
    <LanguageProvider>
      <CategoriesProvider serverCategories={categories}>
        <div className="relative min-h-screen overflow-hidden bg-background">
          <div className="pointer-events-none absolute inset-0 -skew-y-1 grid-bg opacity-50" />
          <DashboardHeader username={username} />
          <div className="relative z-20 mx-auto w-full max-w-6xl p-4 md:p-6">{children}</div>
        </div>
      </CategoriesProvider>
    </LanguageProvider>
  );
}
