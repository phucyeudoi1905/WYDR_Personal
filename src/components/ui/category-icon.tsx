"use client";

import {
  UtensilsCrossed,
  Home,
  GraduationCap,
  User,
  Fuel,
  Car,
  Gamepad2,
  ShoppingBag,
  HeartPulse,
  Receipt,
  PiggyBank,
  MoreHorizontal,
  Coffee,
  Wifi,
  Phone,
  Smartphone,
  Tv,
  Music,
  Plane,
  Gift,
  Baby,
  Dog,
  Cat,
  Shirt,
  Dumbbell,
  Book,
  Wrench,
  Briefcase,
  Landmark,
  CreditCard,
  Banknote,
  Stethoscope,
  Pill,
  Scissors,
  Palette,
  Camera,
  type LucideProps,
} from "lucide-react";

const iconMap: Record<string, React.FC<LucideProps>> = {
  UtensilsCrossed,
  Home,
  GraduationCap,
  User,
  Fuel,
  Car,
  Gamepad2,
  ShoppingBag,
  HeartPulse,
  Receipt,
  PiggyBank,
  MoreHorizontal,
  Coffee,
  Wifi,
  Phone,
  Smartphone,
  Tv,
  Music,
  Plane,
  Gift,
  Baby,
  Dog,
  Cat,
  Shirt,
  Dumbbell,
  Book,
  Wrench,
  Briefcase,
  Landmark,
  CreditCard,
  Banknote,
  Stethoscope,
  Pill,
  Scissors,
  Palette,
  Camera,
};

type CategoryIconProps = LucideProps & {
  iconName: string;
};

export function CategoryIcon({ iconName, ...props }: CategoryIconProps) {
  const Icon = iconMap[iconName] ?? MoreHorizontal;
  return <Icon {...props} />;
}

export { iconMap };
