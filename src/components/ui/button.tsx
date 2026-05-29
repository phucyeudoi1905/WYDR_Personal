import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "accent" | "secondary" | "ghost" | "danger";
};

export function Button({
  className,
  variant = "accent",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "ui-btn chamfer inline-flex items-center justify-center transition",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variant === "accent" && "ui-btn-accent",
        variant === "secondary" && "ui-btn-secondary",
        variant === "ghost" && "ui-btn-ghost",
        variant === "danger" && "ui-btn-danger",
        className,
      )}
      {...props}
    />
  );
}
