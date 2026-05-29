/** Result from AI OCR receipt scanning */
export type OCRResult = {
  amount: number;
  date: string;
  category: string;
  note: string;
  confidence?: number;
};

/** Daily aggregate for analytics */
export type DailyAggregate = {
  date: string; // YYYY-MM-DD
  total: number;
};

/** Single point on a trendline */
export type TrendlinePoint = {
  date: string;
  value: number;
};

/** Forecast computation result */
export type ForecastResult = {
  projectedTotal: number;
  currentTotal: number;
  velocity: number; // current spending per day
  velocityChange: number; // % change vs previous period
  daysRemaining: number;
  daysElapsed: number;
  trendline: TrendlinePoint[];
};

/** AI-generated insight */
export type AIInsightSeverity = "info" | "warning" | "alert";

export type AIInsight = {
  id: string;
  type: string;
  severity: AIInsightSeverity;
  message: string;
  messageVi: string;
  value?: number;
};

/** Category analytics breakdown */
export type CategoryAnalytics = {
  categoryId: string;
  name: string;
  color: string;
  icon: string;
  total: number;
  percentage: number;
  trend: "up" | "down" | "stable";
  previousTotal: number;
};

/** API response from scan-receipt route */
export type ScanReceiptResponse = {
  success: boolean;
  data?: OCRResult;
  error?: string;
};
