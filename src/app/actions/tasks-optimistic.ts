"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { TaskStatus } from "@/types/database";

export async function updateTaskStatusOptimistic(
  id: string,
  status: TaskStatus
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const payload: Record<string, unknown> = { status };
  
  // Handle completed_at manually if needed, though DB trigger handles it
  if (status === "done") {
      payload.completed_at = new Date().toISOString();
  }

  const { error } = await supabase.from("tasks").update(payload).eq("id", id);
  
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  
  return {};
}
