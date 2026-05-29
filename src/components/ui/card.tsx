import * as React from "react";
import { cn } from "@/lib/utils";

type CardProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "ui-surface chamfer transition hover:border-accent/70",
        className,
      )}
      {...props}
    />
  );
}
