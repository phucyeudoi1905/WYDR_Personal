"use server";

import { createClient } from "@/lib/supabase/server";
import type { ContributionDay } from "@/types/contribution";

export async function fetchContributionData(
  userId: string,
  trackedTag: string
): Promise<ContributionDay[]> {
  const supabase = await createClient();

  // Get the date 30 days ago
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29); // Include today, so 29 days past
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  // Fetch completed tasks for this user, with this tag, in the last 30 days
  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("completed_at")
    .eq("user_id", userId)
    .eq("status", "done")
    .eq("tag", trackedTag)
    .gte("completed_at", thirtyDaysAgo.toISOString());

  if (error) {
    console.error("Error fetching contribution data:", error);
    return [];
  }

  // Initialize a map for the last 30 days
  const dailyCounts = new Map<string, number>();
  
  // Generate the last 30 days (from oldest to newest)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    dailyCounts.set(dateStr, 0);
  }

  // Aggregate task counts by date
  tasks?.forEach((task) => {
    if (task.completed_at) {
      // Extract the YYYY-MM-DD part based on the local time (or UTC, depending on how it's stored)
      // Since it's an ISO string, we'll just grab the date part for simplicity
      const dateStr = task.completed_at.split("T")[0]; 
      if (dailyCounts.has(dateStr)) {
        dailyCounts.set(dateStr, (dailyCounts.get(dateStr) ?? 0) + 1);
      }
    }
  });

  // Find max count for intensity calculation
  let maxCount = 0;
  dailyCounts.forEach((count) => {
    if (count > maxCount) maxCount = count;
  });

  // Build the result array
  const result: ContributionDay[] = [];
  dailyCounts.forEach((count, date) => {
    result.push({
      date,
      count,
      intensity: maxCount > 0 ? count / maxCount : 0,
    });
  });

  return result;
}
