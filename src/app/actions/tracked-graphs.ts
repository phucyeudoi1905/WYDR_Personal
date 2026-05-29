"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createTrackedGraph(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?error=Please+login+to+manage+tracked+graphs");
  }

  const payload = {
    user_id: user.id,
    tracked_tag: String(formData.get("tracked_tag") ?? "").trim(),
    theme_color: String(formData.get("theme_color") ?? "#00ff88"),
  };

  if (!payload.tracked_tag) {
    redirect("/stats?error=Tag+is+required");
  }

  const { error } = await supabase.from("tracked_graphs").insert(payload);

  if (error) {
    // The trigger will raise an error if max 4 reached
    redirect(`/stats?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/stats");
  redirect("/stats?success=graph_created");
}

export async function deleteTrackedGraph(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));

  const { error } = await supabase
    .from("tracked_graphs")
    .delete()
    .eq("id", id);

  if (error) {
    redirect(`/stats?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/stats");
  redirect("/stats?success=graph_deleted");
}

export async function updateTrackedGraph(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");

  const payload: Record<string, unknown> = {};
  const trackedTag = formData.get("tracked_tag");
  if (trackedTag) payload.tracked_tag = String(trackedTag).trim();
  const themeColor = formData.get("theme_color");
  if (themeColor) payload.theme_color = String(themeColor);

  const { error } = await supabase
    .from("tracked_graphs")
    .update(payload)
    .eq("id", id);

  if (error) {
    redirect(`/stats?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/stats");
  redirect("/stats?success=graph_updated");
}

export async function fetchTrackedGraphs() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tracked_graphs")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching tracked graphs:", error.message);
    return [];
  }

  return data ?? [];
}
