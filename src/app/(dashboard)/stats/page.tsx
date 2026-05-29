import { createClient } from "@/lib/supabase/server";
import type { Expense } from "@/types/database";
import { StatsContent } from "@/components/dashboard/stats-content";

export default async function StatsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("expenses")
    .select("*")
    .order("date", { ascending: true });
  const expenses = (data ?? []) as Expense[];

  return <StatsContent expenses={expenses} />;
}
