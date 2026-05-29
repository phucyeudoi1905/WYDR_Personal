"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function uploadImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  file: File,
): Promise<string | null> {
  if (!file || file.size === 0) return null;

  const ext = file.name.split(".").pop() ?? "jpg";
  const fileName = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from("expense-images")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error("Image upload error:", error.message);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from("expense-images")
    .getPublicUrl(fileName);

  return urlData.publicUrl;
}

export async function createExpense(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?error=Vui long dang nhap de them chi tieu");
  }

  let imageUrl: string | null = null;
  const imageFile = formData.get("image") as File | null;
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadImage(supabase, user.id, imageFile);
  }

  // Resolve category_id from the category field (which is now a UUID)
  const categoryValue = String(formData.get("category") ?? "");

  // AI confidence score from OCR (if present)
  const rawConfidence = formData.get("ai_confidence");
  const aiConfidence = rawConfidence ? parseFloat(String(rawConfidence)) : null;

  const payload = {
    user_id: user.id,
    amount: Number(formData.get("amount") ?? 0),
    category: categoryValue, // Keep legacy text field for backwards compatibility
    category_id: categoryValue || null, // UUID from categories table
    description: String(formData.get("description") ?? "") || null,
    image_url: imageUrl,
    ai_confidence: Number.isFinite(aiConfidence) ? aiConfidence : null,
    date: String(formData.get("date") ?? new Date().toISOString().slice(0, 10)),
  };

  const { error } = await supabase.from("expenses").insert(payload);

  if (error) {
    redirect(`/expenses?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/stats");
  revalidatePath("/analytics");
  redirect("/expenses?success=expense_created");
}

export async function deleteExpense(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) {
    redirect(`/expenses?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/stats");
  revalidatePath("/analytics");
  redirect("/expenses?success=expense_deleted");
}

export async function updateExpense(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let imageUrl: string | null | undefined = undefined;
  const imageFile = formData.get("image") as File | null;
  if (imageFile && imageFile.size > 0 && user) {
    imageUrl = await uploadImage(supabase, user.id, imageFile);
  }
  const removeImage = formData.get("remove_image") === "1";
  if (removeImage) {
    imageUrl = null;
  }

  const categoryValue = String(formData.get("category") ?? "");

  const payload: Record<string, unknown> = {
    amount: Number(formData.get("amount") ?? 0),
    category: categoryValue,
    category_id: categoryValue || null,
    description: String(formData.get("description") ?? "") || null,
    date: String(formData.get("date") ?? new Date().toISOString().slice(0, 10)),
  };

  if (imageUrl !== undefined) {
    payload.image_url = imageUrl;
  }

  const { error } = await supabase.from("expenses").update(payload).eq("id", id);

  if (error) {
    redirect(`/expenses?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/stats");
  revalidatePath("/analytics");
  redirect("/expenses?success=expense_updated");
}
