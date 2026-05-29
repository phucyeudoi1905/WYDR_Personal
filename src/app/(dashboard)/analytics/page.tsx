import { createClient } from "@/lib/supabase/server";
import type { Expense, TrackedGraph } from "@/types/database";
import type { ContributionGridData } from "@/types/contribution";
import { fetchContributionData } from "@/app/actions/contribution";
import {
  aggregateExpensesByDay,
  generateTrendline,
  predictMonthlyTotal,
  generateAIInsights,
} from "@/lib/analytics/forecast";
import { AnalyticsContent } from "@/components/dashboard/analytics-content";

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch all expenses (ordered chronologically for trendline)
  const { data: expenseData } = await supabase
    .from("expenses")
    .select("*")
    .order("date", { ascending: true });

  const expenses = (expenseData ?? []) as Expense[];

  // Server-side analytics computation
  const dailyData = aggregateExpensesByDay(expenses);
  const trendline = generateTrendline(dailyData);
  const forecast = predictMonthlyTotal(expenses);
  const insights = generateAIInsights(expenses, forecast);

  // Category breakdown for current month
  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const monthExpenses = expenses.filter((e) => e.date.startsWith(currentMonth));

  // Tracked graphs
  const { data: trackedGraphsData } = await supabase
    .from("tracked_graphs")
    .select("*")
    .order("created_at", { ascending: true });

  const trackedGraphs = (trackedGraphsData ?? []) as TrackedGraph[];

  const contributionGrids: ContributionGridData[] = [];
  if (user) {
    for (const graph of trackedGraphs) {
      const days = await fetchContributionData(user.id, graph.tracked_tag);
      contributionGrids.push({
        id: graph.id,
        tag: graph.tracked_tag,
        color: graph.theme_color,
        days,
      });
    }
  }

  return (
    <AnalyticsContent
      expenses={expenses}
      monthExpenses={monthExpenses}
      dailyData={dailyData}
      trendline={trendline}
      forecast={forecast}
      insights={insights}
      contributionGrids={contributionGrids}
    />
  );
}
