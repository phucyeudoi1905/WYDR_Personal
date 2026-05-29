"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createTask(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?error=Vui long dang nhap de tao task");
  }

  const status = String(formData.get("status") ?? "todo");

  const payload = {
    user_id: user.id,
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? "") || null,
    status,
    priority: String(formData.get("priority") ?? "medium"),
    due_date: String(formData.get("due_date") ?? "") || null,
    tag: String(formData.get("tag") ?? "") || null,
    // If created directly as 'done', record completion time
    completed_at: status === "done" ? new Date().toISOString() : null,
  };

  const { error } = await supabase.from("tasks").insert(payload);

  if (error) {
    redirect(`/tasks?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  redirect("/tasks?success=task_created");
}

export async function updateTaskStatus(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));

  // The DB trigger handles completed_at automatically on UPDATE,
  // but we still pass it for clarity
  const payload: Record<string, unknown> = { status };

  const { error } = await supabase.from("tasks").update(payload).eq("id", id);
  if (error) {
    redirect(`/tasks?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  redirect("/tasks?success=task_updated");
}

export async function deleteTask(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) {
    redirect(`/tasks?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  redirect("/tasks?success=task_deleted");
}

export async function updateTask(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");

  const payload = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? "") || null,
    status: String(formData.get("status") ?? "todo"),
    priority: String(formData.get("priority") ?? "medium"),
    due_date: String(formData.get("due_date") ?? "") || null,
    tag: String(formData.get("tag") ?? "") || null,
  };

  const { error } = await supabase.from("tasks").update(payload).eq("id", id);

  if (error) {
    redirect(`/tasks?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  redirect("/tasks?success=task_updated");
}
