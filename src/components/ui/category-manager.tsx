"use client";

import { useState } from "react";
import { Settings, Plus, Trash2, X, Check } from "lucide-react";
import { CategoryIcon, iconMap } from "@/components/ui/category-icon";
import { useCategories, useLanguage } from "@/components/providers";
import { AVAILABLE_ICONS, PRESET_COLORS } from "@/lib/categories";
import { createCategory, updateCategory, deleteCategory } from "@/app/actions/categories";

export function CategoryManager() {
  const { categories, dbCategories } = useCategories();
  const { locale, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form state for add/edit
  const [formName, setFormName] = useState("");
  const [formIcon, setFormIcon] = useState("MoreHorizontal");
  const [formColor, setFormColor] = useState("#00ff88");

  const startEdit = (cat: typeof categories[number]) => {
    setEditingId(cat.id);
    setFormName(cat.labelEn);
    setFormIcon(cat.icon);
    setFormColor(cat.color);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormName("");
    setFormIcon("MoreHorizontal");
    setFormColor("#00ff88");
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="chamfer inline-flex items-center gap-1.5 border border-border px-2.5 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground transition hover:border-accent hover:text-accent"
      >
        <Settings size={12} />
        {t("categorySettings")}
      </button>
    );
  }

  return (
    <div className="chamfer border border-accent/40 bg-card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-[0.18em] text-accent">
          {t("manageCategories")}
        </h3>
        <button
          type="button"
          onClick={() => { setIsOpen(false); setEditingId(null); setIsAdding(false); }}
          className="text-muted-foreground hover:text-foreground transition"
        >
          <X size={16} />
        </button>
      </div>

      {/* Category list */}
      <div className="space-y-1 max-h-72 overflow-y-auto">
        {categories.map((cat) => (
          <div key={cat.id}>
            {editingId === cat.id ? (
              /* Editing mode */
              <div className="space-y-2 border border-accent/30 bg-muted/20 p-3 chamfer">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("categoryName") ?? "Name"}
                  </label>
                  <input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="mt-0.5 w-full border border-border bg-input px-2 py-1 text-sm text-foreground outline-none focus:border-accent chamfer"
                  />
                </div>

                {/* Icon picker */}
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("categoryIcon")}
                  </label>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {AVAILABLE_ICONS.map((iconName) => (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setFormIcon(iconName)}
                        className={`flex h-7 w-7 items-center justify-center rounded border transition ${
                          formIcon === iconName
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-border text-muted-foreground hover:border-accent/40 hover:text-foreground"
                        }`}
                      >
                        <CategoryIcon iconName={iconName} size={14} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color picker */}
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("categoryColor")}
                  </label>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormColor(color)}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          formColor === color ? "border-white scale-110" : "border-transparent hover:scale-105"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <form action={updateCategory} className="flex gap-2">
                  <input type="hidden" name="id" value={cat.id} />
                  <input type="hidden" name="name" value={formName} />
                  <input type="hidden" name="icon_name" value={formIcon} />
                  <input type="hidden" name="color_hex" value={formColor} />
                  <button
                    type="submit"
                    className="chamfer inline-flex items-center gap-1 border border-accent px-2 py-1 text-[10px] uppercase tracking-wider text-accent transition hover:bg-accent/10"
                  >
                    <Check size={12} /> {t("save")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="chamfer inline-flex items-center gap-1 border border-border px-2 py-1 text-[10px] uppercase tracking-wider text-muted-foreground transition hover:border-foreground hover:text-foreground"
                  >
                    {t("cancel")}
                  </button>
                </form>
              </div>
            ) : (
              /* Display mode */
              <div className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-muted/20 transition rounded group">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded"
                  style={{ backgroundColor: cat.color + "22", color: cat.color }}
                >
                  <CategoryIcon iconName={cat.icon} size={14} />
                </span>
                <span className="flex-1 text-foreground">{cat.labelEn}</span>
                <span className="text-[10px] text-muted-foreground">
                  {cat.isDefault ? (locale === "vi" ? "mặc định" : "default") : (locale === "vi" ? "tùy chỉnh" : "custom")}
                </span>
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="opacity-0 group-hover:opacity-100 text-[10px] uppercase tracking-wider text-accent-tertiary hover:text-accent transition"
                >
                  {t("edit")}
                </button>
                {!cat.isDefault && (
                  <form action={deleteCategory} className="inline">
                    <input type="hidden" name="id" value={cat.id} />
                    <button
                      type="submit"
                      className="opacity-0 group-hover:opacity-100 text-destructive hover:text-red-400 transition"
                    >
                      <Trash2 size={13} />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add new category form */}
      {isAdding ? (
        <div className="space-y-2 border border-accent-secondary/30 bg-muted/20 p-3 chamfer">
          <h4 className="text-[10px] uppercase tracking-wider text-accent-secondary">{t("addCategory")}</h4>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("categoryName") ?? "Name"}
            </label>
            <input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Category name"
              className="mt-0.5 w-full border border-border bg-input px-2 py-1 text-sm text-foreground outline-none focus:border-accent chamfer placeholder:text-muted-foreground"
            />
          </div>

          {/* Icon picker */}
          <div>
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("categoryIcon")}
            </label>
            <div className="mt-1 flex flex-wrap gap-1">
              {AVAILABLE_ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setFormIcon(iconName)}
                  className={`flex h-7 w-7 items-center justify-center rounded border transition ${
                    formIcon === iconName
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-border text-muted-foreground hover:border-accent/40 hover:text-foreground"
                  }`}
                >
                  <CategoryIcon iconName={iconName} size={14} />
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("categoryColor")}
            </label>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormColor(color)}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    formColor === color ? "border-white scale-110" : "border-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <form action={createCategory}>
              <input type="hidden" name="name" value={formName} />
              <input type="hidden" name="icon_name" value={formIcon} />
              <input type="hidden" name="color_hex" value={formColor} />
              <button
                type="submit"
                className="chamfer inline-flex items-center gap-1 border border-accent-secondary px-2 py-1 text-[10px] uppercase tracking-wider text-accent-secondary transition hover:bg-accent-secondary/10"
              >
                <Check size={12} /> {t("add")}
              </button>
            </form>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="chamfer inline-flex items-center gap-1 border border-border px-2 py-1 text-[10px] uppercase tracking-wider text-muted-foreground transition hover:border-foreground hover:text-foreground"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={startAdd}
          className="chamfer inline-flex w-full items-center justify-center gap-1.5 border border-dashed border-accent-secondary/50 px-3 py-2 text-[10px] uppercase tracking-wider text-accent-secondary transition hover:border-accent-secondary hover:bg-accent-secondary/10"
        >
          <Plus size={12} />
          {t("addCategory")}
        </button>
      )}
    </div>
  );
}
