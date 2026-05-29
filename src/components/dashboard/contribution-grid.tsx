"use client";

import { useLanguage } from "@/components/providers";
import type { ContributionGridData } from "@/types/contribution";

type ContributionGridProps = {
  data: ContributionGridData;
};

export function ContributionGrid({ data }: ContributionGridProps) {
  const { t } = useLanguage();

  return (
    <div className="chamfer space-y-3 border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-foreground">
          🏷️ {data.tag}
        </h3>
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: data.color, boxShadow: `0 0 5px ${data.color}` }}
        />
      </div>

      <div className="flex flex-col gap-1">
        {/* CSS Grid 7 rows x 5 columns = 35 cells. We have 30 days, so we can use a 5x6 grid instead (30 cells) */}
        <div className="grid grid-cols-6 grid-rows-5 gap-1.5 self-center">
          {data.days.map((day) => {
            const hasData = day.count > 0;
            const intensity = day.intensity;

            // Calculate styling based on intensity
            let style = {};
            if (hasData) {
              style = {
                backgroundColor: data.color,
                opacity: Math.max(0.3, intensity), // Base opacity + intensity
              };

              // Neon glow for high intensity
              if (day.count >= 3) {
                style = {
                  ...style,
                  boxShadow: `0 0 5px ${data.color}, 0 0 10px ${data.color}80`,
                  opacity: 1,
                };
              }
            }

            return (
              <div
                key={day.date}
                className="group relative h-4 w-4 rounded-[2px] transition-all hover:scale-110"
                style={hasData ? style : undefined}
              >
                {!hasData && (
                  <div className="absolute inset-0 rounded-[2px] bg-muted/30" />
                )}

                {/* Tooltip */}
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded border border-border bg-card px-2 py-1 text-[10px] opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="text-accent">{day.count}</span>{" "}
                  {t("tasksCompleted") ?? "tasks"} <br />
                  <span className="text-muted-foreground">{day.date}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[9px] uppercase tracking-wider text-muted-foreground">
          <span>{t("less") ?? "Less"}</span>
          <span>{t("more") ?? "More"}</span>
        </div>
      </div>
    </div>
  );
}
