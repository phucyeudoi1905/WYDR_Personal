import type { Locale } from "./i18n";
import type { CategoryDef } from "@/components/providers";

/**
 * Re-export CategoryDef from providers for backwards compatibility.
 */
export type { CategoryDef };

/** All available Lucide icon names for the category picker */
export const AVAILABLE_ICONS = [
  "UtensilsCrossed",
  "Home",
  "GraduationCap",
  "User",
  "Fuel",
  "Car",
  "Gamepad2",
  "ShoppingBag",
  "HeartPulse",
  "Receipt",
  "PiggyBank",
  "MoreHorizontal",
  "Coffee",
  "Wifi",
  "Phone",
  "Smartphone",
  "Tv",
  "Music",
  "Plane",
  "Gift",
  "Baby",
  "Dog",
  "Cat",
  "Shirt",
  "Dumbbell",
  "Book",
  "Wrench",
  "Briefcase",
  "Landmark",
  "CreditCard",
  "Banknote",
  "Stethoscope",
  "Pill",
  "Scissors",
  "Palette",
  "Camera",
] as const;

export const PRESET_COLORS = [
  "#ff6b6b",
  "#ee5a24",
  "#f0932b",
  "#f9ca24",
  "#7bed9f",
  "#4ecdc4",
  "#45b7d1",
  "#00d2d3",
  "#6c5ce7",
  "#e056fd",
  "#ff4757",
  "#a4b0be",
  "#00ff88",
  "#ff00ff",
  "#00d4ff",
  "#ffa502",
];

export function getCategoryLabel(cat: CategoryDef, locale: Locale): string {
  return locale === "vi" ? cat.labelVi : cat.labelEn;
}
