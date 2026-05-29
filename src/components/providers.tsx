"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { Locale, TranslationKey } from "@/lib/i18n";
import { translations } from "@/lib/i18n";
import type { Category } from "@/types/database";

/* ---------- Language Context ---------- */
type LanguageContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("vi");

  useEffect(() => {
    const saved = localStorage.getItem("wydr-locale") as Locale | null;
    if (saved && (saved === "en" || saved === "vi")) {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("wydr-locale", l);
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translations[locale][key] ?? key,
    [locale],
  );

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

/* ---------- Categories Context ---------- */

/**
 * CategoryDef is the client-side representation of a category.
 * Maps from the DB `Category` type for backwards compatibility with existing components.
 */
export type CategoryDef = {
  id: string;
  icon: string;
  color: string;
  labelEn: string;
  labelVi: string;
  isDefault?: boolean;
};

type CategoriesContextType = {
  categories: CategoryDef[];
  dbCategories: Category[];
  getCategoryById: (id: string) => CategoryDef | undefined;
  getCategoryByLabel: (label: string) => CategoryDef | undefined;
};

const CategoriesContext = createContext<CategoriesContextType | null>(null);

/**
 * Convert a DB Category to client-side CategoryDef.
 * The category `name` is used for both labelEn and labelVi.
 */
function dbCategoryToDef(cat: Category): CategoryDef {
  return {
    id: cat.id,
    icon: cat.icon_name,
    color: cat.color_hex,
    labelEn: cat.name,
    labelVi: cat.name,
    isDefault: cat.is_default,
  };
}

type CategoriesProviderProps = {
  children: React.ReactNode;
  /** Server-fetched categories from Supabase */
  serverCategories?: Category[];
};

export function CategoriesProvider({ children, serverCategories = [] }: CategoriesProviderProps) {
  const categories: CategoryDef[] = serverCategories.map(dbCategoryToDef);

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories],
  );

  const getCategoryByLabel = useCallback(
    (label: string) =>
      categories.find(
        (c) =>
          c.labelEn.toLowerCase() === label.toLowerCase() ||
          c.labelVi.toLowerCase() === label.toLowerCase() ||
          c.id === label,
      ),
    [categories],
  );

  return (
    <CategoriesContext.Provider
      value={{
        categories,
        dbCategories: serverCategories,
        getCategoryById,
        getCategoryByLabel,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  const ctx = useContext(CategoriesContext);
  if (!ctx) throw new Error("useCategories must be used within CategoriesProvider");
  return ctx;
}
