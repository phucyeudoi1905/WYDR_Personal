"use client";

import { useState, useMemo } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend, LineChart, Line,
} from "recharts";
import { Card } from "@/components/ui/card";
import { CategoryIcon } from "@/components/ui/category-icon";
import { useLanguage, useCategories } from "@/components/providers";
import { getCategoryLabel } from "@/lib/categories";
import { formatVND } from "@/lib/i18n";
import type { Expense } from "@/types/database";

type TimeRange = "weekly" | "monthly" | "yearly";

type StatsContentProps = {
  expenses: Expense[];
};

export function StatsContent({ expenses }: StatsContentProps) {
  const { t, locale } = useLanguage();
  const { getCategoryById, getCategoryByLabel } = useCategories();
  const [timeRange, setTimeRange] = useState<TimeRange>("monthly");

  const resolveCatById = (id: string) => getCategoryById(id) ?? getCategoryByLabel(id);

  /* --- Category breakdown --- */
  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach((e) => {
      const key = e.category_id ?? e.category;
      map.set(key, (map.get(key) ?? 0) + Number(e.amount));
    });
    return Array.from(map.entries())
      .map(([catId, total]) => {
        const cat = resolveCatById(catId);
        return {
          id: catId,
          name: cat ? getCategoryLabel(cat, locale) : catId,
          value: total,
          color: cat?.color ?? "#a4b0be",
          icon: cat?.icon ?? "MoreHorizontal",
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [expenses, locale]);

  /* --- Time series --- */
  const timeData = useMemo(() => {
    const map = new Map<string, number>();
    const now = new Date();

    expenses.forEach((e) => {
      const d = new Date(e.date);
      let key: string;
      if (timeRange === "weekly") {
        // ISO week: YYYY-Www
        const startOfYear = new Date(d.getFullYear(), 0, 1);
        const weekNum = Math.ceil(((d.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
        key = `${d.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
      } else if (timeRange === "monthly") {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      } else {
        key = String(d.getFullYear());
      }
      map.set(key, (map.get(key) ?? 0) + Number(e.amount));
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([period, total]) => ({ period, total }));
  }, [expenses, timeRange]);

  /* --- Summary stats --- */
  const totalSpent = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const daySpan = expenses.length > 0
    ? Math.max(1, Math.ceil((Date.now() - new Date(expenses[expenses.length - 1]?.date ?? Date.now()).getTime()) / 86400000))
    : 1;
  const avgPerDay = totalSpent / daySpan;
  const topCat = categoryData[0];

  const rangeButtons: { key: TimeRange; label: string }[] = [
    { key: "weekly", label: t("weekly") },
    { key: "monthly", label: t("monthly") },
    { key: "yearly", label: t("yearly") },
  ];

  const CustomTooltipContent = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="chamfer border border-border bg-card px-3 py-2 shadow-lg">
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-accent">{formatVND(payload[0].value)}</p>
      </div>
    );
  };

  if (expenses.length === 0) {
    return (
      <main className="space-y-6">
        <section className="space-y-1">
          <h1 className="font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent-tertiary">
            {t("statsTitle")}
          </h1>
          <p className="text-xs text-muted-foreground">{t("statsSubtitle")}</p>
        </section>
        <Card className="flex min-h-[200px] items-center justify-center border-accent-tertiary/40">
          <p className="text-sm text-muted-foreground">{t("noData")}</p>
        </Card>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <section className="space-y-1">
        <h1 className="font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent-tertiary">
          {t("statsTitle")}
        </h1>
        <p className="text-xs text-muted-foreground">{t("statsSubtitle")}</p>
      </section>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-1 border-accent/60">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("totalSpent")}</p>
          <p className="font-['Orbitron'] text-2xl text-accent">{formatVND(totalSpent)}</p>
        </Card>
        <Card className="space-y-1 border-accent-secondary/60">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("avgPerDay")}</p>
          <p className="font-['Orbitron'] text-2xl text-accent-secondary">{formatVND(avgPerDay)}</p>
        </Card>
        <Card className="space-y-1 border-accent-tertiary/60">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("topCategory")}</p>
          <div className="flex items-center gap-2">
            {topCat && (
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded"
                style={{ backgroundColor: topCat.color + "22", color: topCat.color }}
              >
                <CategoryIcon iconName={topCat.icon} size={16} />
              </span>
            )}
            <p className="font-['Orbitron'] text-lg text-accent-tertiary">{topCat?.name ?? "—"}</p>
          </div>
        </Card>
      </section>

      {/* Pie chart: By category */}
      <Card className="space-y-3 border-accent/40">
        <h2 className="text-xs uppercase tracking-[0.18em] text-accent">{t("byCategory")}</h2>
        <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={50}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatVND(Number(value))}
                  contentStyle={{ background: "#12121a", border: "1px solid #2a2a3a", borderRadius: "4px" }}
                  itemStyle={{ color: "#e0e0e0" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5">
            {categoryData.map((entry) => (
              <div key={entry.id} className="flex items-center gap-2 text-sm">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded"
                  style={{ backgroundColor: entry.color + "22", color: entry.color }}
                >
                  <CategoryIcon iconName={entry.icon} size={13} />
                </span>
                <span className="flex-1 text-foreground">{entry.name}</span>
                <span className="text-xs text-muted-foreground">
                  {((entry.value / totalSpent) * 100).toFixed(1)}%
                </span>
                <span className="text-xs font-semibold" style={{ color: entry.color }}>
                  {formatVND(entry.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Bar / Line chart: Over time */}
      <Card className="space-y-3 border-accent-secondary/40">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.18em] text-accent-secondary">{t("overTime")}</h2>
          <div className="flex gap-1">
            {rangeButtons.map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setTimeRange(btn.key)}
                className={`chamfer px-2 py-1 text-[10px] uppercase tracking-wider transition ${
                  timeRange === btn.key
                    ? "border border-accent-secondary bg-accent-secondary/15 text-accent-secondary"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={timeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
            <XAxis
              dataKey="period"
              tick={{ fill: "#6b7280", fontSize: 10 }}
              axisLine={{ stroke: "#2a2a3a" }}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 10 }}
              axisLine={{ stroke: "#2a2a3a" }}
              tickFormatter={(v: number) => formatVND(v)}
            />
            <Tooltip content={<CustomTooltipContent />} />
            <Bar dataKey="total" fill="#ff00ff" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </main>
  );
}
