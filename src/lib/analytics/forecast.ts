/**
 * Analytics & Forecasting Engine
 *
 * Pure TypeScript analytics computations running entirely within Next.js.
 * Uses simple-statistics for linear regression / trendline generation.
 */

import { linearRegression, linearRegressionLine } from "simple-statistics";
import type { Expense } from "@/types/database";
import type {
  DailyAggregate,
  TrendlinePoint,
  ForecastResult,
  AIInsight,
} from "@/types/analytics";

/* ---------- Aggregation ---------- */

/**
 * Group expenses by date and sum totals per day.
 * Returns sorted array of { date, total } aggregates.
 */
export function aggregateExpensesByDay(expenses: Expense[]): DailyAggregate[] {
  const map = new Map<string, number>();

  for (const expense of expenses) {
    const date = expense.date;
    map.set(date, (map.get(date) ?? 0) + Number(expense.amount));
  }

  return Array.from(map.entries())
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/* ---------- Trendline ---------- */

/**
 * Generate a linear regression trendline from daily aggregate data.
 * Uses day-index as X-axis for regression calculation.
 *
 * @returns Array of trendline points aligned to the original dates
 */
export function generateTrendline(dailyData: DailyAggregate[]): TrendlinePoint[] {
  if (dailyData.length < 2) {
    return dailyData.map((d) => ({ date: d.date, value: d.total }));
  }

  // Convert to [x, y] pairs where x = day index
  const pairs: [number, number][] = dailyData.map((d, i) => [i, d.total]);

  const regression = linearRegression(pairs);
  const predict = linearRegressionLine(regression);

  return dailyData.map((d, i) => ({
    date: d.date,
    value: Math.max(0, predict(i)), // Clamp to non-negative
  }));
}

/* ---------- Forecasting ---------- */

/**
 * Predict the end-of-month total based on current spending patterns.
 *
 * Strategy:
 * 1. Calculate daily spending rate from existing data this month
 * 2. Apply linear regression slope for trend adjustment
 * 3. Extrapolate to end of month
 */
export function predictMonthlyTotal(
  expenses: Expense[],
  targetMonth?: string, // YYYY-MM, defaults to current
): ForecastResult {
  const now = new Date();
  const month = targetMonth ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const [yearStr, monthStr] = month.split("-");
  const year = parseInt(yearStr, 10);
  const monthNum = parseInt(monthStr, 10);

  // Days in the target month
  const daysInMonth = new Date(year, monthNum, 0).getDate();

  // Current day of month (clamped to daysInMonth for past months)
  const today = now.getFullYear() === year && now.getMonth() + 1 === monthNum
    ? now.getDate()
    : daysInMonth;

  const daysElapsed = Math.max(1, today);
  const daysRemaining = Math.max(0, daysInMonth - today);

  // Filter expenses for the target month
  const monthExpenses = expenses.filter((e) => e.date.startsWith(month));
  const currentTotal = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  // Daily aggregates for trendline
  const dailyData = aggregateExpensesByDay(monthExpenses);
  const trendline = generateTrendline(dailyData);

  // Calculate spending velocity (daily rate)
  const velocity = currentTotal / daysElapsed;

  // Calculate velocity change vs previous period
  const velocityChange = calculateSpendingVelocity(expenses, month);

  // Project total: current + (velocity * remaining days)
  // Adjust with trendline slope if we have enough data
  let projectedTotal = currentTotal;
  if (dailyData.length >= 2) {
    const pairs: [number, number][] = dailyData.map((d, i) => [i, d.total]);
    const regression = linearRegression(pairs);
    const slope = regression.m;

    // Project each remaining day with slope adjustment
    for (let d = 1; d <= daysRemaining; d++) {
      const dayIndex = dailyData.length + d - 1;
      const predicted = velocity + slope * (dayIndex - dailyData.length / 2);
      projectedTotal += Math.max(0, predicted);
    }
  } else {
    // Simple linear projection
    projectedTotal = currentTotal + velocity * daysRemaining;
  }

  return {
    projectedTotal: Math.round(projectedTotal),
    currentTotal: Math.round(currentTotal),
    velocity: Math.round(velocity),
    velocityChange,
    daysRemaining,
    daysElapsed,
    trendline,
  };
}

/* ---------- Spending Velocity ---------- */

/**
 * Calculate spending velocity change between current and previous periods.
 * Returns percentage change (positive = spending faster, negative = slower).
 */
export function calculateSpendingVelocity(
  expenses: Expense[],
  currentMonth?: string,
): number {
  const now = new Date();
  const month = currentMonth ??
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [yearStr, monthStr] = month.split("-");
  const year = parseInt(yearStr, 10);
  const monthNum = parseInt(monthStr, 10);

  // Previous month
  const prevDate = new Date(year, monthNum - 2, 1); // monthNum-2 because monthNum is 1-indexed
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;

  // Calculate daily rate for current month
  const currentExpenses = expenses.filter((e) => e.date.startsWith(month));
  const today = now.getFullYear() === year && now.getMonth() + 1 === monthNum
    ? now.getDate()
    : new Date(year, monthNum, 0).getDate();
  const currentDays = Math.max(1, today);
  const currentTotal = currentExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const currentRate = currentTotal / currentDays;

  // Calculate daily rate for previous month
  const prevExpenses = expenses.filter((e) => e.date.startsWith(prevMonth));
  const prevDaysInMonth = new Date(
    prevDate.getFullYear(),
    prevDate.getMonth() + 1,
    0,
  ).getDate();
  const prevTotal = prevExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const prevRate = prevTotal / prevDaysInMonth;

  if (prevRate === 0) return 0;

  return Math.round(((currentRate - prevRate) / prevRate) * 100);
}

/* ---------- AI Insights ---------- */

/**
 * Generate rule-based spending insights from expense data.
 * Uses statistical analysis rather than LLM calls to avoid per-request costs.
 */
export function generateAIInsights(
  expenses: Expense[],
  forecast: ForecastResult,
): AIInsight[] {
  const insights: AIInsight[] = [];
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthExpenses = expenses.filter((e) => e.date.startsWith(currentMonth));

  // 1. Velocity insight
  if (forecast.velocityChange > 20) {
    insights.push({
      id: "velocity-spike",
      type: "velocity",
      severity: "warning",
      message: `Spending rate is ${forecast.velocityChange}% higher than last month`,
      messageVi: `Tốc độ chi tiêu cao hơn ${forecast.velocityChange}% so với tháng trước`,
      value: forecast.velocityChange,
    });
  } else if (forecast.velocityChange < -10) {
    insights.push({
      id: "velocity-down",
      type: "velocity",
      severity: "info",
      message: `Spending rate is ${Math.abs(forecast.velocityChange)}% lower than last month`,
      messageVi: `Tốc độ chi tiêu thấp hơn ${Math.abs(forecast.velocityChange)}% so với tháng trước`,
      value: forecast.velocityChange,
    });
  } else {
    insights.push({
      id: "velocity-stable",
      type: "velocity",
      severity: "info",
      message: "Spending rate is stable compared to last month",
      messageVi: "Tốc độ chi tiêu ổn định so với tháng trước",
    });
  }

  // 2. Daily spending spike detection
  const dailyData = aggregateExpensesByDay(monthExpenses);
  if (dailyData.length >= 3) {
    const amounts = dailyData.map((d) => d.total);
    const avg = amounts.reduce((s, v) => s + v, 0) / amounts.length;
    const lastDay = amounts[amounts.length - 1];

    if (lastDay > avg * 2 && lastDay > 0) {
      insights.push({
        id: "daily-spike",
        type: "spike",
        severity: "alert",
        message: `Today's spending is ${((lastDay / avg - 1) * 100).toFixed(0)}% above your daily average`,
        messageVi: `Chi tiêu hôm nay cao hơn ${((lastDay / avg - 1) * 100).toFixed(0)}% so với trung bình ngày`,
        value: lastDay,
      });
    }
  }

  // 3. Category concentration
  const categoryMap = new Map<string, number>();
  monthExpenses.forEach((e) => {
    const key = e.category_id ?? e.category;
    categoryMap.set(key, (categoryMap.get(key) ?? 0) + Number(e.amount));
  });
  const categoryTotals = Array.from(categoryMap.values()).sort((a, b) => b - a);
  const totalMonth = categoryTotals.reduce((s, v) => s + v, 0);

  if (categoryTotals.length > 0 && totalMonth > 0) {
    const topPct = (categoryTotals[0] / totalMonth) * 100;
    if (topPct > 60) {
      insights.push({
        id: "category-concentration",
        type: "category",
        severity: "warning",
        message: `${topPct.toFixed(0)}% of spending is in a single category`,
        messageVi: `${topPct.toFixed(0)}% chi tiêu tập trung vào một danh mục`,
        value: topPct,
      });
    }
  }

  // 4. Projection insight
  if (forecast.daysRemaining > 0 && forecast.projectedTotal > forecast.currentTotal * 1.5) {
    insights.push({
      id: "projection-high",
      type: "projection",
      severity: "warning",
      message: `Projected end-of-month total is significantly higher than current spending`,
      messageVi: `Dự kiến tổng cuối tháng cao hơn đáng kể so với chi tiêu hiện tại`,
      value: forecast.projectedTotal,
    });
  }

  // 5. On-track insight (if no warnings)
  if (insights.every((i) => i.severity === "info")) {
    insights.push({
      id: "on-track",
      type: "status",
      severity: "info",
      message: "Your spending is on track this month",
      messageVi: "Chi tiêu của bạn đang đúng kế hoạch tháng này",
    });
  }

  return insights;
}
