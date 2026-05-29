import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  withPrompt?: boolean;
};

export function Input({ className, withPrompt = false, ...props }: InputProps) {
  if (withPrompt) {
    return (
      <div className="ui-input-wrap chamfer flex items-center gap-2">
        <span className="text-accent">{">"}</span>
        <input
          className={cn(
            "w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground",
            className,
          )}
          {...props}
        />
      </div>
    );
  }

  return (
    <input
      className={cn(
        "ui-input chamfer w-full outline-none",
        className,
      )}
      {...props}
    />
  );
}
