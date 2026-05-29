"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { CategoryIcon } from "@/components/ui/category-icon";
import { useCategories, useLanguage } from "@/components/providers";
import { getCategoryLabel } from "@/lib/categories";

type CategorySelectProps = {
  name: string;
  defaultValue?: string;
  required?: boolean;
};

export function CategorySelect({ name, defaultValue, required }: CategorySelectProps) {
  const { categories, getCategoryById } = useCategories();
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(defaultValue ?? "");
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = getCategoryById(selectedId);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {/* Hidden input to submit the category id with the form */}
      <input type="hidden" name={name} value={selectedId} />

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="ui-input-wrap chamfer flex w-full items-center gap-2 text-left"
      >
        <span className="text-accent">{">"}</span>
        {selected ? (
          <span className="flex items-center gap-2 text-sm">
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded"
              style={{ backgroundColor: selected.color + "22", color: selected.color }}
            >
              <CategoryIcon iconName={selected.icon} size={14} />
            </span>
            <span className="text-foreground">{getCategoryLabel(selected, locale)}</span>
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">
            {locale === "vi" ? "Chọn danh mục" : "Select category"}
          </span>
        )}
        <ChevronDown
          size={14}
          className={`ml-auto text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto border border-border bg-card shadow-lg shadow-black/50 chamfer">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedId(cat.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-muted/60 ${
                selectedId === cat.id ? "bg-muted/40 text-accent" : "text-foreground"
              }`}
            >
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded"
                style={{ backgroundColor: cat.color + "22", color: cat.color }}
              >
                <CategoryIcon iconName={cat.icon} size={15} />
              </span>
              <span>{getCategoryLabel(cat, locale)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
