"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, BellOff, BellRing } from "lucide-react";
import { useLanguage } from "@/components/providers";
import type { Task } from "@/types/database";

type TaskReminderProps = {
  tasks: Task[];
};

export function TaskReminder({ tasks }: TaskReminderProps) {
  const { t } = useLanguage();
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
      const saved = localStorage.getItem("wydr-notif-enabled");
      if (saved === "true" && Notification.permission === "granted") {
        setEnabled(true);
      }
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setPermission(perm);
    if (perm === "granted") {
      setEnabled(true);
      localStorage.setItem("wydr-notif-enabled", "true");
    }
  }, []);

  const toggleNotifications = useCallback(() => {
    if (enabled) {
      setEnabled(false);
      localStorage.setItem("wydr-notif-enabled", "false");
    } else {
      if (permission === "granted") {
        setEnabled(true);
        localStorage.setItem("wydr-notif-enabled", "true");
      } else {
        requestPermission();
      }
    }
  }, [enabled, permission, requestPermission]);

  const checkReminders = useCallback(() => {
    if (!enabled || permission !== "granted") return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);

    const pendingTasks = tasks.filter((task) => task.status !== "done" && task.due_date);

    let notifCount = 0;

    pendingTasks.forEach((task) => {
      const due = new Date(task.due_date!);
      due.setHours(0, 0, 0, 0);

      if (due.getTime() < today.getTime()) {
        // Overdue
        new Notification(`⚠️ ${t("taskOverdue")}`, {
          body: `"${task.title}" — ${task.due_date}`,
          icon: "/favicon.ico",
          tag: `overdue-${task.id}`,
        });
        notifCount++;
      } else if (due.getTime() === today.getTime()) {
        // Due today
        new Notification(`🔔 ${t("dueToday")}`, {
          body: `"${task.title}"`,
          icon: "/favicon.ico",
          tag: `today-${task.id}`,
        });
        notifCount++;
      } else if (due.getTime() === tomorrow.getTime()) {
        // Due tomorrow
        new Notification(`📋 ${t("dueTomorrow")}`, {
          body: `"${task.title}"`,
          icon: "/favicon.ico",
          tag: `tomorrow-${task.id}`,
        });
        notifCount++;
      }
    });

    if (notifCount === 0) {
      new Notification("✅", {
        body: t("noData"),
        icon: "/favicon.ico",
        tag: "no-reminders",
      });
    }
  }, [enabled, permission, tasks, t]);

  // Auto-check on mount if enabled
  useEffect(() => {
    if (enabled) {
      const timer = setTimeout(checkReminders, 2000);
      return () => clearTimeout(timer);
    }
  }, [enabled, checkReminders]);

  const overdueTasks = tasks.filter((task) => {
    if (task.status === "done" || !task.due_date) return false;
    const due = new Date(task.due_date);
    due.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due.getTime() < today.getTime();
  });

  const dueSoonTasks = tasks.filter((task) => {
    if (task.status === "done" || !task.due_date) return false;
    const due = new Date(task.due_date);
    due.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const twoDays = new Date(today);
    twoDays.setDate(twoDays.getDate() + 2);
    return due.getTime() >= today.getTime() && due.getTime() < twoDays.getTime();
  });

  return (
    <div className="flex items-center gap-2">
      {/* Badge indicators */}
      {overdueTasks.length > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-destructive/20 px-2 py-0.5 text-[10px] text-destructive">
          <BellRing size={10} className="animate-pulse" />
          {overdueTasks.length} {t("overdue")}
        </span>
      )}
      {dueSoonTasks.length > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-accent-secondary/20 px-2 py-0.5 text-[10px] text-accent-secondary">
          {dueSoonTasks.length} {t("dueSoon")}
        </span>
      )}

      {/* Toggle button */}
      <button
        type="button"
        onClick={toggleNotifications}
        className={`chamfer flex items-center gap-1 border px-2 py-1 text-[10px] uppercase tracking-wider transition ${
          enabled
            ? "border-accent bg-accent/10 text-accent"
            : "border-border text-muted-foreground hover:border-accent/50 hover:text-foreground"
        }`}
        title={enabled ? t("disableNotifications") : t("enableNotifications")}
      >
        {enabled ? <Bell size={12} /> : <BellOff size={12} />}
        {enabled ? t("disableNotifications") : t("enableNotifications")}
      </button>

      {enabled && (
        <button
          type="button"
          onClick={checkReminders}
          className="chamfer border border-accent-tertiary/50 px-2 py-1 text-[10px] uppercase tracking-wider text-accent-tertiary transition hover:border-accent-tertiary hover:bg-accent-tertiary/10"
        >
          {t("checkReminders")}
        </button>
      )}

      {permission === "denied" && (
        <span className="text-[10px] text-destructive">{t("notifPermDenied")}</span>
      )}
    </div>
  );
}
