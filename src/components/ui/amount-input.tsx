"use client";

import { useState, useRef } from "react";
import { useLanguage } from "@/components/providers";
import { VND_DENOMINATIONS, formatVND } from "@/lib/i18n";

type AmountInputProps = {
  name: string;
  defaultValue?: string;
  required?: boolean;
};

export function AmountInput({ name, defaultValue, required }: AmountInputProps) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = (amount: number) => {
    setValue(String(amount));
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const displayValue = value ? formatVND(Number(value)) : "";

  return (
    <div className="relative">
      {/* Hidden field for the raw numeric value */}
      <input type="hidden" name={name} value={value} />

      <div className="ui-input-wrap chamfer flex items-center gap-2">
        <span className="text-accent">{">"}</span>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9]/g, "");
            setValue(raw);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => {
            // Delay hide to allow click on suggestion
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          placeholder={t("amount")}
          required={required}
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        {value && (
          <span className="shrink-0 text-xs text-accent-tertiary">{displayValue}</span>
        )}
      </div>

      {showSuggestions && (
        <div className="absolute z-50 mt-1 w-full border border-border bg-card shadow-lg shadow-black/50 chamfer p-2">
          <p className="mb-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            {t("amountSuggestions")}
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {VND_DENOMINATIONS.map((amount) => (
              <button
                key={amount}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(amount);
                }}
                className="chamfer border border-border bg-muted/30 px-2 py-1.5 text-[11px] text-foreground transition hover:border-accent hover:bg-accent/10 hover:text-accent"
              >
                {formatVND(amount)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
