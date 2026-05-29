import { createClient } from "@/lib/supabase/server";
import type { Task } from "@/types/database";
import { TaskContent } from "@/components/dashboard/task-content";

type TasksPageProps = {
  searchParams: Promise<{ error?: string; success?: string }>;
};

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("tasks").select("*").order("created_at", { ascending: false });
  const tasks = (data ?? []) as Task[];

  return (
    <TaskContent
      tasks={tasks}
      error={params.error}
      success={params.success}
    />
  );
}
