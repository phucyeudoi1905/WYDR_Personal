"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createCategory(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?error=Please+login+to+manage+categories");
  }

  const payload = {
    user_id: user.id,
    name: String(formData.get("name") ?? "").trim(),
    icon_name: String(formData.get("icon_name") ?? "MoreHorizontal"),
    color_hex: String(formData.get("color_hex") ?? "#a4b0be"),
    is_default: false,
  };

  if (!payload.name) {
    redirect("/expenses?error=Category+name+is+required");
  }

  const { error } = await supabase.from("categories").insert(payload);

  if (error) {
    redirect(`/expenses?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/expenses");
  revalidatePath("/stats");
  redirect("/expenses?success=category_created");
}

export async function updateCategory(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");

  const payload: Record<string, unknown> = {};
  const name = formData.get("name");
  if (name) payload.name = String(name).trim();
  const iconName = formData.get("icon_name");
  if (iconName) payload.icon_name = String(iconName);
  const colorHex = formData.get("color_hex");
  if (colorHex) payload.color_hex = String(colorHex);

  const { error } = await supabase
    .from("categories")
    .update(payload)
    .eq("id", id);

  if (error) {
    redirect(`/expenses?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/expenses");
  revalidatePath("/stats");
  redirect("/expenses?success=category_updated");
}

export async function deleteCategory(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));

  // Only allow deleting non-default categories
  const { data: cat } = await supabase
    .from("categories")
    .select("is_default")
    .eq("id", id)
    .single();

  if (cat?.is_default) {
    redirect("/expenses?error=Cannot+delete+default+categories");
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    redirect(`/expenses?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/expenses");
  revalidatePath("/stats");
  redirect("/expenses?success=category_deleted");
}

export async function fetchCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("is_default", { ascending: false })
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching categories:", error.message);
    return [];
  }

  return data ?? [];
}
