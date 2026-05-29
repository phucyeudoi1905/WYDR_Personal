"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/components/providers";
import { formatVND } from "@/lib/i18n";
import type { TrackedGraph } from "@/types/database";
import type { ContributionGridData } from "@/types/contribution";
import { TrackedGraphManager } from "@/components/dashboard/tracked-graph-manager";
import { ContributionGrid } from "@/components/dashboard/contribution-grid";

type DashboardContentProps = {
  remainingTasks: number;
  totalMonthly: number;
  trackedGraphs: TrackedGraph[];
  availableTags: string[];
  contributionGrids: ContributionGridData[];
};

export function DashboardContent({
  remainingTasks,
  totalMonthly,
  trackedGraphs,
  availableTags,
  contributionGrids,
}: DashboardContentProps) {
  const { t } = useLanguage();

  return (
    <main className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-glitch font-['Orbitron'] text-3xl uppercase tracking-[0.2em] text-accent">
          {t("dashboardTitle")}
        </h1>
        <p className="terminal-cursor text-xs text-muted-foreground">
          {t("dashboardSubtitle")}
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <Card className="space-y-2 border-accent/70 hover:neon-glow">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{t("openTasks")}</p>
          <p className="font-['Orbitron'] text-4xl text-accent">{remainingTasks}</p>
        </Card>

        <Card className="space-y-2 border-accent-secondary/70 hover:[box-shadow:0_0_5px_#ff00ff,0_0_10px_rgba(255,0,255,0.25)]">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {t("monthlyExpenses")}
          </p>
          <p className="font-['Orbitron'] text-4xl text-accent-secondary">
            {formatVND(totalMonthly)}
          </p>
        </Card>
      </section>

      {/* Contribution Graphs Section */}
      <section className="space-y-4">
        {contributionGrids.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {contributionGrids.map((grid) => (
              <ContributionGrid key={grid.id} data={grid} />
            ))}
          </div>
        )}
        
        <Card className="border-border">
          <TrackedGraphManager graphs={trackedGraphs} availableTags={availableTags} />
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-[0.85fr_1.15fr]">
        <Card className="border-border">
          <h2 className="mb-3 text-xs uppercase tracking-[0.18em] text-accent-tertiary">{t("quickLinks")}</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/tasks" className="chamfer border border-accent px-3 py-2 text-xs text-accent">
              {t("manageTasks")}
            </Link>
            <Link
              href="/expenses"
              className="chamfer border border-accent-secondary px-3 py-2 text-xs text-accent-secondary"
            >
              {t("manageExpenses")}
            </Link>
            <Link
              href="/stats"
              className="chamfer border border-accent-tertiary px-3 py-2 text-xs text-accent-tertiary"
            >
              {t("statistics")}
            </Link>
            <Link
              href="/analytics"
              className="chamfer border border-accent px-3 py-2 text-xs text-accent"
            >
              {t("navAnalytics")}
            </Link>
          </div>
        </Card>
      </section>
    </main>
  );
}
