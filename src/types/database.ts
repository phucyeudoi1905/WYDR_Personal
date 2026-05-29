export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type Profile = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
};

export type Task = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  tag: string | null;
  completed_at: string | null;
  created_at: string;
};

export type Expense = {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  category_id: string | null;
  description: string | null;
  image_url: string | null;
  ai_confidence: number | null;
  date: string;
  created_at: string;
};

export type Category = {
  id: string;
  user_id: string;
  name: string;
  icon_name: string;
  color_hex: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export type TrackedGraph = {
  id: string;
  user_id: string;
  tracked_tag: string;
  theme_color: string;
  created_at: string;
  updated_at: string;
};
