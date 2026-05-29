import { createClient } from "@/lib/supabase/server";
import type { Expense } from "@/types/database";
import { ExpenseForm } from "@/components/dashboard/expense-form";

type ExpensesPageProps = {
  searchParams: Promise<{ error?: string; success?: string }>;
};

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("expenses")
    .select("*")
    .order("date", { ascending: false })
    .limit(50);
  const expenses = (data ?? []) as Expense[];

  return (
    <ExpenseForm
      expenses={expenses}
      error={params.error}
      success={params.success}
    />
  );
}
