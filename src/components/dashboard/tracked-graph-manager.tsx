"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useLanguage } from "@/components/providers";
import { createTrackedGraph, deleteTrackedGraph } from "@/app/actions/tracked-graphs";
import type { TrackedGraph } from "@/types/database";

const PRESET_COLORS = [
  "#00ff88", // neon green
  "#ff00ff", // neon pink
  "#00d4ff", // neon cyan
  "#ffaa00", // neon orange
  "#ff3366", // neon red
];

type TrackedGraphManagerProps = {
  graphs: TrackedGraph[];
  availableTags: string[];
};

export function TrackedGraphManager({ graphs, availableTags }: TrackedGraphManagerProps) {
  const { t } = useLanguage();
  const [isAdding, setIsAdding] = useState(false);

  const canAdd = graphs.length < 4;
  const unassignedTags = availableTags.filter(
    (tag) => !graphs.some((g) => g.tracked_tag === tag)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs uppercase tracking-[0.18em] text-accent-tertiary">
          {t("contributionGraph") ?? "Contribution Graphs"}
        </h2>
        {canAdd && !isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-accent transition hover:text-accent/80"
          >
            <Plus size={12} /> {t("addTrackedGraph") ?? "Add Graph"}
          </button>
        )}
      </div>

      {isAdding && (
        <form
          action={(formData) => {
            createTrackedGraph(formData);
            setIsAdding(false);
          }}
          className="chamfer flex flex-wrap items-center gap-3 border border-border bg-card p-3"
        >
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-muted-foreground">
              {t("selectTagToTrack") ?? "Select Tag"}
            </label>
            <select
              name="tracked_tag"
              required
              className="chamfer block border border-border bg-input px-2 py-1.5 text-xs"
            >
              <option value="">-- select tag --</option>
              {unassignedTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-muted-foreground">Color</label>
            <div className="flex gap-2">
              {PRESET_COLORS.map((color, i) => (
                <label key={color} className="cursor-pointer">
                  <input
                    type="radio"
                    name="theme_color"
                    value={color}
                    defaultChecked={i === 0}
                    className="peer sr-only"
                  />
                  <div
                    className="h-6 w-6 rounded-sm border-2 border-transparent peer-checked:border-white"
                    style={{ backgroundColor: color }}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2 pt-4">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs uppercase text-muted-foreground hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="chamfer bg-accent/20 px-3 py-1.5 text-xs uppercase text-accent hover:bg-accent/30"
            >
              Add
            </button>
          </div>
        </form>
      )}

      {/* List of current graphs so user can delete them */}
      {graphs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {graphs.map((g) => (
            <div
              key={g.id}
              className="flex items-center gap-2 rounded border border-border bg-card px-2 py-1"
            >
              <div
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: g.theme_color }}
              />
              <span className="text-xs">{g.tracked_tag}</span>
              <form action={deleteTrackedGraph}>
                <input type="hidden" name="id" value={g.id} />
                <button
                  type="submit"
                  className="ml-2 text-muted-foreground hover:text-destructive"
                  title="Remove graph"
                >
                  <X size={12} />
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
