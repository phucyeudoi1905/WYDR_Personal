"use client";

import { useMemo } from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ComposedChart,
  Bar,
} from "recharts";
import { TrendingUp, TrendingDown, Minus, Brain, Zap, AlertTriangle, Info, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CategoryIcon } from "@/components/ui/category-icon";
import { ContributionGrid } from "@/components/dashboard/contribution-grid";
import { useLanguage, useCategories } from "@/components/providers";
import { getCategoryLabel } from "@/lib/categories";
import { formatVND } from "@/lib/i18n";
import type { Expense } from "@/types/database";
import type {
  DailyAggregate,
  TrendlinePoint,
  ForecastResult,
  AIInsight,
} from "@/types/analytics";
import type { ContributionGridData } from "@/types/contribution";

/* ---------- Props ---------- */

type AnalyticsContentProps = {
  expenses: Expense[];
  monthExpenses: Expense[];
  dailyData: DailyAggregate[];
  trendline: TrendlinePoint[];
  forecast: ForecastResult;
  insights: AIInsight[];
  contributionGrids: ContributionGridData[];
};

/* ---------- Helpers ---------- */

function VelocityIcon({ change }: { change: number }) {
  if (change > 5) return <TrendingUp size={18} className="text-destructive" />;
  if (change < -5) return <TrendingDown size={18} className="text-accent" />;
  return <Minus size={18} className="text-accent-tertiary" />;
}

function InsightIcon({ severity }: { severity: string }) {
  switch (severity) {
    case "alert":
      return <AlertTriangle size={14} className="text-destructive" />;
    case "warning":
      return <Zap size={14} className="text-[#f0932b]" />;
    default:
      return <Info size={14} className="text-accent-tertiary" />;
  }
}

function severityBorder(severity: string): string {
  switch (severity) {
    case "alert":
      return "border-destructive/60";
    case "warning":
      return "border-[#f0932b]/60";
    default:
      return "border-accent-tertiary/40";
  }
}

/* ---------- Custom Tooltip ---------- */

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name?: string; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chamfer border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: entry.color ?? "#00ff88" }}>
          {formatVND(entry.value)}
        </p>
      ))}
    </div>
  );
}

/* ---------- Main Component ---------- */

export function AnalyticsContent({
  expenses,
  monthExpenses,
  dailyData,
  trendline,
  forecast,
  insights,
  contributionGrids,
}: AnalyticsContentProps) {
  const { t, locale } = useLanguage();
  const { getCategoryById, getCategoryByLabel } = useCategories();

  /* --- Chart data: merge daily spending with trendline --- */
  const trendChartData = useMemo(() => {
    // Take last 30 days for readability
    const recent = dailyData.slice(-30);
    const trendMap = new Map(trendline.map((t) => [t.date, t.value]));

    return recent.map((d) => ({
      date: d.date.slice(5), // MM-DD for label
      actual: d.total,
      trend: Math.round(trendMap.get(d.date) ?? 0),
    }));
  }, [dailyData, trendline]);

  /* --- Category breakdown for pie chart --- */
  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    monthExpenses.forEach((e) => {
      const key = e.category_id ?? e.category;
      map.set(key, (map.get(key) ?? 0) + Number(e.amount));
    });
    const total = Array.from(map.values()).reduce((s, v) => s + v, 0);

    return Array.from(map.entries())
      .map(([catId, amount]) => {
        const cat = getCategoryById(catId) ?? getCategoryByLabel(catId);
        return {
          id: catId,
          name: cat ? getCategoryLabel(cat, locale) : catId,
          value: amount,
          color: cat?.color ?? "#a4b0be",
          icon: cat?.icon ?? "MoreHorizontal",
          percentage: total > 0 ? (amount / total) * 100 : 0,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [monthExpenses, locale, getCategoryById, getCategoryByLabel]);

  /* --- Projection bar data --- */
  const projectionData = useMemo(
    () => [
      {
        name: locale === "vi" ? "Hiện tại" : "Current",
        current: forecast.currentTotal,
        projected: 0,
      },
      {
        name: locale === "vi" ? "Dự kiến" : "Projected",
        current: 0,
        projected: forecast.projectedTotal,
      },
    ],
    [forecast, locale],
  );

  const totalMonth = categoryData.reduce((s, c) => s + c.value, 0);

  /* --- Empty state --- */
  if (expenses.length === 0) {
    return (
      <main className="space-y-6">
        <section className="space-y-1">
          <h1 className="font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent">
            {t("analyticsTitle")}
          </h1>
          <p className="text-xs text-muted-foreground">{t("analyticsSubtitle")}</p>
        </section>
        <Card className="flex min-h-[200px] items-center justify-center border-accent/40">
          <p className="text-sm text-muted-foreground">{t("noData")}</p>
        </Card>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      {/* Header */}
      <section className="space-y-1">
        <h1 className="font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent">
          {t("analyticsTitle")}
        </h1>
        <p className="text-xs text-muted-foreground">{t("analyticsSubtitle")}</p>
      </section>

      {/* ====== Forecast Summary Cards ====== */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Projected Total */}
        <Card className="space-y-1 border-accent/60">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {t("projectedBudget")}
          </p>
          <p className="font-['Orbitron'] text-2xl text-accent">
            {formatVND(forecast.projectedTotal)}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {t("monthlyPrediction")}
          </p>
        </Card>

        {/* Current Total */}
        <Card className="space-y-1 border-accent-secondary/60">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {t("totalSpent")}
          </p>
          <p className="font-['Orbitron'] text-2xl text-accent-secondary">
            {formatVND(forecast.currentTotal)}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {locale === "vi" ? "Tháng này" : "This month"}
          </p>
        </Card>

        {/* Spending Velocity */}
        <Card className="space-y-1 border-accent-tertiary/60">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {t("spendingVelocity")}
          </p>
          <div className="flex items-center gap-2">
            <VelocityIcon change={forecast.velocityChange} />
            <p className="font-['Orbitron'] text-2xl text-accent-tertiary">
              {formatVND(forecast.velocity)}
            </p>
          </div>
          <p className="text-[10px] text-muted-foreground">
            {forecast.velocityChange > 0 ? "+" : ""}
            {forecast.velocityChange}% {t("vsLastPeriod")}
          </p>
        </Card>

        {/* Days Remaining */}
        <Card className="space-y-1 border-border">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {t("daysRemaining")}
          </p>
          <div className="flex items-center gap-2">
            <Target size={18} className="text-accent" />
            <p className="font-['Orbitron'] text-2xl text-foreground">
              {forecast.daysRemaining}
            </p>
          </div>
          <p className="text-[10px] text-muted-foreground">
            {forecast.daysElapsed} {locale === "vi" ? "ngày đã qua" : "days elapsed"}
          </p>
        </Card>
      </section>

      {/* ====== Spending Trend + Trendline Chart ====== */}
      <Card className="space-y-3 border-accent/40">
        <h2 className="text-xs uppercase tracking-[0.18em] text-accent">
          {t("spendingTrend")}
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={trendChartData}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#6b7280", fontSize: 10 }}
              axisLine={{ stroke: "#2a2a3a" }}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 10 }}
              axisLine={{ stroke: "#2a2a3a" }}
              tickFormatter={(v: number) => formatVND(v)}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#00ff88"
              fill="url(#areaGradient)"
              strokeWidth={2}
              name="Actual"
            />
            <Line
              type="monotone"
              dataKey="trend"
              stroke="#ff00ff"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
              name="Trend"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </Card>

      {/* ====== Monthly Projection ====== */}
      <Card className="space-y-3 border-accent-secondary/40">
        <h2 className="text-xs uppercase tracking-[0.18em] text-accent-secondary">
          {t("monthlyPrediction")}
        </h2>
        <div className="grid gap-4 md:grid-cols-[1fr_1.5fr]">
          {/* Progress indicator */}
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>{locale === "vi" ? "Hiện tại" : "Current"}</span>
                <span>{locale === "vi" ? "Dự kiến" : "Projected"}</span>
              </div>
              <div className="relative h-3 overflow-hidden rounded-full bg-muted">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-accent-secondary transition-all duration-700"
                  style={{
                    width: `${Math.min(100, (forecast.currentTotal / Math.max(1, forecast.projectedTotal)) * 100)}%`,
                  }}
                />
                <div className="absolute inset-y-0 left-0 w-full rounded-full bg-accent-secondary/20" />
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-accent-secondary">{formatVND(forecast.currentTotal)}</span>
                <span className="text-muted-foreground">{formatVND(forecast.projectedTotal)}</span>
              </div>
            </div>
          </div>

          {/* Projection bar chart */}
          <ResponsiveContainer width="100%" height={180}>
            <ComposedChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
              <XAxis
                dataKey="name"
                tick={{ fill: "#6b7280", fontSize: 10 }}
                axisLine={{ stroke: "#2a2a3a" }}
              />
              <YAxis
                tick={{ fill: "#6b7280", fontSize: 10 }}
                axisLine={{ stroke: "#2a2a3a" }}
                tickFormatter={(v: number) => formatVND(v)}
              />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="current" fill="#ff00ff" radius={[4, 4, 0, 0]} name="Current" />
              <Bar dataKey="projected" fill="#ff00ff44" radius={[4, 4, 0, 0]} name="Projected" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* ====== AI Insights + Category Distribution ====== */}
      <section className="grid gap-4 md:grid-cols-[1fr_1fr]">
        {/* AI Insights */}
        <Card className="space-y-3 border-accent-tertiary/40">
          <div className="flex items-center gap-2">
            <Brain size={16} className="text-accent-tertiary" />
            <h2 className="text-xs uppercase tracking-[0.18em] text-accent-tertiary">
              {t("aiInsights")}
            </h2>
          </div>
          <div className="space-y-2">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className={`chamfer flex items-start gap-2 border bg-muted/20 p-3 ${severityBorder(insight.severity)}`}
              >
                <InsightIcon severity={insight.severity} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-foreground">
                    {locale === "vi" ? insight.messageVi : insight.message}
                  </p>
                  {insight.value !== undefined && (
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {typeof insight.value === "number" && insight.value > 1000
                        ? formatVND(insight.value)
                        : `${insight.value}%`}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Category Distribution */}
        <Card className="space-y-3 border-accent/40">
          <h2 className="text-xs uppercase tracking-[0.18em] text-accent">
            {t("byCategory")}
          </h2>
          {categoryData.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-[0.8fr_1.2fr]">
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={40}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.id} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatVND(Number(value))}
                      contentStyle={{
                        background: "#12121a",
                        border: "1px solid #2a2a3a",
                        borderRadius: "4px",
                      }}
                      itemStyle={{ color: "#e0e0e0" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5">
                {categoryData.slice(0, 6).map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2 text-sm">
                    <span
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded"
                      style={{ backgroundColor: entry.color + "22", color: entry.color }}
                    >
                      <CategoryIcon iconName={entry.icon} size={12} />
                    </span>
                    <span className="flex-1 truncate text-foreground">{entry.name}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {entry.percentage.toFixed(1)}%
                    </span>
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: entry.color }}
                    >
                      {formatVND(entry.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("noData")}</p>
          )}
        </Card>
      </section>

      {/* ====== Tracked Graphs ====== */}
      {contributionGrids.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] text-accent-tertiary">
            {t("trackedGraphs")}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {contributionGrids.map((grid) => (
              <ContributionGrid key={grid.id} data={grid} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
