import { createClient } from "@/lib/supabase/server";
import type { Expense, Task, TrackedGraph } from "@/types/database";
import type { ContributionGridData } from "@/types/contribution";
import { fetchContributionData } from "@/app/actions/contribution";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: tasks }, { data: expenses }, { data: trackedGraphs }] = await Promise.all([
    supabase.from("tasks").select("*"),
    supabase.from("expenses").select("*"),
    supabase.from("tracked_graphs").select("*").order("created_at", { ascending: true }),
  ]);

  const taskRows = (tasks ?? []) as Task[];
  const expenseRows = (expenses ?? []) as Expense[];
  const graphs = (trackedGraphs ?? []) as TrackedGraph[];

  const remainingTasks = taskRows.filter((task) => task.status !== "done").length;
  const currentMonth = new Date().toISOString().slice(0, 7);
  const totalMonthly = expenseRows
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce((sum, expense) => sum + Number(expense.amount), 0);

  // Extract unique tags for the manager
  const uniqueTags = Array.from(
    new Set(taskRows.map((task) => task.tag).filter(Boolean) as string[])
  ).sort();

  // Fetch contribution data for each tracked graph
  const contributionGrids: ContributionGridData[] = [];
  if (user) {
    for (const graph of graphs) {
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
    <DashboardContent
      remainingTasks={remainingTasks}
      totalMonthly={totalMonthly}
      trackedGraphs={graphs}
      availableTags={uniqueTags}
      contributionGrids={contributionGrids}
    />
  );
}
