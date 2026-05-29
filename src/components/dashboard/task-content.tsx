"use client";

import { useState, useOptimistic, useTransition } from "react";
import { Search, X, Filter, Tag, Loader2 } from "lucide-react";
import { createTask, deleteTask, updateTask, updateTaskStatus } from "@/app/actions/tasks";
import { updateTaskStatusOptimistic } from "@/app/actions/tasks-optimistic";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TaskReminder } from "@/components/dashboard/task-reminder";
import { useLanguage } from "@/components/providers";
import type { Task } from "@/types/database";

const statuses: Task["status"][] = ["todo", "in_progress", "done"];

type TaskContentProps = {
  tasks: Task[];
  error?: string;
  success?: string;
};

export function TaskContent({ tasks, error, success }: TaskContentProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterDue, setFilterDue] = useState<string>("all");
  const [filterTag, setFilterTag] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Optimistic UI state
  const [optimisticTasks, addOptimisticUpdate] = useOptimistic(
    tasks,
    (state, update: { id: string; status: Task["status"] }) => {
      return state.map((task) => {
        if (task.id === update.id) {
          // If moving to 'done', optimistically add completed_at
          return {
            ...task,
            status: update.status,
            completed_at:
              update.status === "done" && task.status !== "done"
                ? new Date().toISOString()
                : task.completed_at,
          };
        }
        return task;
      });
    }
  );

  const statusLabelMap: Record<Task["status"], string> = {
    todo: t("statusTodo"),
    in_progress: t("statusInProgress"),
    done: t("statusDone"),
  };

  // Extract unique tags from tasks
  const uniqueTags = Array.from(
    new Set(optimisticTasks.map((task) => task.tag).filter(Boolean) as string[])
  ).sort();

  // Filter tasks based on optimistic state
  const filteredTasks = optimisticTasks.filter((task) => {
    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !task.title.toLowerCase().includes(q) &&
        !(task.description?.toLowerCase().includes(q) ?? false) &&
        !(task.tag?.toLowerCase().includes(q) ?? false)
      ) {
        return false;
      }
    }

    // Priority
    if (filterPriority !== "all" && task.priority !== filterPriority) return false;

    // Tag filter
    if (filterTag !== "all") {
      if (filterTag === "__no_tag__") {
        if (task.tag) return false;
      } else {
        if (task.tag !== filterTag) return false;
      }
    }

    // Due date
    if (filterDue !== "all") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (filterDue === "overdue") {
        if (!task.due_date) return false;
        const due = new Date(task.due_date);
        due.setHours(0, 0, 0, 0);
        if (due.getTime() >= today.getTime() || task.status === "done") return false;
      } else if (filterDue === "due_soon") {
        if (!task.due_date) return false;
        const due = new Date(task.due_date);
        due.setHours(0, 0, 0, 0);
        const twoDays = new Date(today);
        twoDays.setDate(twoDays.getDate() + 2);
        if (due.getTime() < today.getTime() || due.getTime() >= twoDays.getTime()) return false;
      } else if (filterDue === "no_due") {
        if (task.due_date) return false;
      }
    }

    return true;
  });

  const hasActiveFilters = searchQuery || filterPriority !== "all" || filterDue !== "all" || filterTag !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setFilterPriority("all");
    setFilterDue("all");
    setFilterTag("all");
  };

  const handleStatusChange = async (taskId: string, newStatus: Task["status"]) => {
    // Update UI optimistically
    startTransition(() => {
      addOptimisticUpdate({ id: taskId, status: newStatus });
    });

    // Send server request
    const { error } = await updateTaskStatusOptimistic(taskId, newStatus);
    if (error) {
      console.error("Failed to update status:", error);
      // The server state will automatically roll back the UI if revalidation fails
    }
  };

  return (
    <main className="space-y-6">
      <section className="space-y-1">
        <h1 className="font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent">{t("taskTitle")}</h1>
        <p className="text-xs text-muted-foreground">{t("taskSubtitle")}</p>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        {success ? <p className="text-xs text-accent-tertiary">Action: {success}</p> : null}
      </section>

      {/* Notifications / Reminders */}
      <TaskReminder tasks={tasks} />

      {/* Create task */}
      <Card className="space-y-3 border-accent/60">
        <h2 className="text-xs uppercase tracking-[0.18em] text-accent-secondary">{t("createTask")}</h2>
        <form action={createTask} className="grid gap-3 md:grid-cols-2">
          <Input withPrompt name="title" placeholder={t("taskPlaceholderTitle")} required />
          <Input withPrompt name="description" placeholder={t("taskPlaceholderDesc")} />
          <select name="status" className="chamfer border border-border bg-input px-3 py-2 text-sm">
            <option value="todo">{statusLabelMap.todo}</option>
            <option value="in_progress">{statusLabelMap.in_progress}</option>
            <option value="done">{statusLabelMap.done}</option>
          </select>
          <select name="priority" className="chamfer border border-border bg-input px-3 py-2 text-sm">
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
          <Input name="due_date" type="date" />
          <div className="flex items-center gap-2">
            <Tag size={14} className="shrink-0 text-accent-tertiary" />
            <Input name="tag" placeholder={t("tagPlaceholder") ?? "Tag (e.g. work, personal)"} />
          </div>
          <Button type="submit">{t("addTask")}</Button>
        </form>
      </Card>

      {/* Search + Filter bar */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <div className="ui-input-wrap chamfer flex flex-1 items-center gap-2">
            <Search size={14} className="text-accent" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("search") + "..."}
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-muted-foreground hover:text-foreground transition"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`chamfer flex items-center gap-1 border px-3 py-2 text-[10px] uppercase tracking-wider transition ${
              showFilters || hasActiveFilters
                ? "border-accent bg-accent/10 text-accent"
                : "border-border text-muted-foreground hover:border-accent/50"
            }`}
          >
            <Filter size={12} />
            {t("filter")}
          </button>
        </div>

        {showFilters && (
          <div className="chamfer flex flex-wrap items-center gap-2 border border-accent/30 bg-card p-3">
            {/* Priority filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("filterByPriority")}</label>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="chamfer border border-border bg-input px-2 py-1 text-[11px] text-foreground"
              >
                <option value="all">{t("allPriorities")}</option>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>

            {/* Due date filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("filterByDueDate")}</label>
              <select
                value={filterDue}
                onChange={(e) => setFilterDue(e.target.value)}
                className="chamfer border border-border bg-input px-2 py-1 text-[11px] text-foreground"
              >
                <option value="all">{t("allStatuses")}</option>
                <option value="overdue">⚠️ {t("overdue")}</option>
                <option value="due_soon">🔔 {t("dueSoon")}</option>
                <option value="no_due">📋 {t("noDueDate")}</option>
              </select>
            </div>

            {/* Tag filter */}
            {uniqueTags.length > 0 && (
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("filterByTag") ?? "Tag"}
                </label>
                <select
                  value={filterTag}
                  onChange={(e) => setFilterTag(e.target.value)}
                  className="chamfer border border-border bg-input px-2 py-1 text-[11px] text-foreground"
                >
                  <option value="all">{t("allTags") ?? "All tags"}</option>
                  <option value="__no_tag__">🏷️ {t("noTag") ?? "No tag"}</option>
                  {uniqueTags.map((tag) => (
                    <option key={tag} value={tag}>🏷️ {tag}</option>
                  ))}
                </select>
              </div>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="chamfer mt-4 border border-destructive/50 px-2 py-1 text-[10px] uppercase tracking-wider text-destructive transition hover:bg-destructive/10"
              >
                {t("clearFilters")}
              </button>
            )}
          </div>
        )}

        {hasActiveFilters && (
          <p className="text-[10px] text-muted-foreground">
            {t("showingResults")}: {filteredTasks.length} / {optimisticTasks.length}
          </p>
        )}
        
        {isPending && (
          <p className="flex items-center gap-1 text-[10px] uppercase text-accent">
            <Loader2 size={10} className="animate-spin" /> {t("movingTask") ?? "Syncing..."}
          </p>
        )}
      </div>

      {/* Kanban columns */}
      <section className="grid gap-4 lg:grid-cols-3">
        {statuses.map((status) => {
          const statusTasks = filteredTasks.filter((task) => task.status === status);
          return (
            <Card key={status} className="space-y-3 border-accent/50">
              <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-accent">
                {statusLabelMap[status]}
                <span className="text-[10px] text-muted-foreground">({statusTasks.length})</span>
              </h3>
              {statusTasks.map((task) => {
                const isOverdue = task.due_date && task.status !== "done" && new Date(task.due_date) < new Date();
                
                // Track if this task is being optimistically updated
                const isOptimistic = tasks.find(t => t.id === task.id)?.status !== task.status;
                
                return (
                  <div
                    key={task.id}
                    className={`chamfer space-y-2 border p-3 transition-opacity ${
                      isOptimistic ? "opacity-50" : ""
                    } ${
                      isOverdue
                        ? "border-destructive/60 bg-destructive/5"
                        : "border-border bg-muted/30"
                    }`}
                  >
                    <p className="text-sm text-foreground">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.description}</p>

                    {/* Tag badge */}
                    {task.tag && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-accent-tertiary/30 bg-accent-tertiary/10 px-1.5 py-0.5 text-[10px] text-accent-tertiary">
                        <Tag size={10} />
                        {task.tag}
                      </span>
                    )}

                    {task.due_date && (
                      <p className={`text-[10px] ${isOverdue ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
                        📅 {task.due_date} {isOverdue ? `(${t("overdue")})` : ""}
                      </p>
                    )}

                    {/* Completed at timestamp */}
                    {task.completed_at && task.status === "done" && (
                      <p className="text-[10px] text-accent-tertiary">
                        ✓ {new Date(task.completed_at).toLocaleString()}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <Button 
                        type="button" 
                        variant="ghost" 
                        className="px-2 py-1 text-[10px]"
                        onClick={() => handleStatusChange(task.id, statuses[Math.max(0, statuses.indexOf(task.status) - 1)])}
                      >
                        {t("prev")}
                      </Button>

                      <Button 
                        type="button" 
                        variant="ghost" 
                        className="px-2 py-1 text-[10px]"
                        onClick={() => handleStatusChange(task.id, statuses[Math.min(statuses.length - 1, statuses.indexOf(task.status) + 1)])}
                      >
                        {t("next")}
                      </Button>

                      <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value as Task["status"])}
                          className="chamfer min-w-0 flex-1 border border-border bg-input px-2 py-1 text-[10px] uppercase sm:w-[130px] sm:flex-none"
                        >
                          {statuses.map((nextStatus) => (
                            <option key={nextStatus} value={nextStatus}>
                              {statusLabelMap[nextStatus]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <form action={deleteTask} className="shrink-0">
                        <input type="hidden" name="id" value={task.id} />
                        <Button type="submit" variant="danger" className="px-2 py-1 text-[10px]">
                          {t("delete")}
                        </Button>
                      </form>
                    </div>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-[10px] uppercase tracking-[0.16em] text-accent-tertiary">
                        {t("editTask")}
                      </summary>
                      <form action={updateTask} className="mt-2 grid gap-2">
                        <input type="hidden" name="id" value={task.id} />
                        <Input name="title" defaultValue={task.title} required />
                        <Input
                          name="description"
                          defaultValue={task.description ?? ""}
                          placeholder={t("taskPlaceholderDesc")}
                        />
                        <div className="grid gap-2 sm:grid-cols-3">
                          <select
                            name="status"
                            defaultValue={task.status}
                            className="chamfer border border-border bg-input px-2 py-1 text-[10px] uppercase"
                          >
                            {statuses.map((nextStatus) => (
                              <option key={nextStatus} value={nextStatus}>
                                {statusLabelMap[nextStatus]}
                              </option>
                            ))}
                          </select>
                          <select
                            name="priority"
                            defaultValue={task.priority}
                            className="chamfer border border-border bg-input px-2 py-1 text-[10px] uppercase"
                          >
                            <option value="low">low</option>
                            <option value="medium">medium</option>
                            <option value="high">high</option>
                          </select>
                          <Input
                            name="due_date"
                            type="date"
                            defaultValue={task.due_date ?? ""}
                            className="text-[10px] uppercase"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Tag size={12} className="shrink-0 text-accent-tertiary" />
                          <Input
                            name="tag"
                            defaultValue={task.tag ?? ""}
                            placeholder={t("tagPlaceholder") ?? "Tag"}
                            className="text-[10px]"
                          />
                        </div>
                        <Button type="submit" variant="secondary" className="w-full sm:w-auto">
                          {t("saveTask")}
                        </Button>
                      </form>
                    </details>
                  </div>
                );
              })}
            </Card>
          );
        })}
      </section>
    </main>
  );
}
