"use client";

import { useState, useRef } from "react";
import { Search, X, ScanLine, Loader2, CheckCircle, AlertCircle, RotateCcw } from "lucide-react";
import { useLanguage } from "@/components/providers";
import { CategorySelect } from "@/components/ui/category-select";
import { AmountInput } from "@/components/ui/amount-input";
import { CategoryManager } from "@/components/ui/category-manager";
import { ImageUpload } from "@/components/ui/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { CategoryIcon } from "@/components/ui/category-icon";
import { useCategories } from "@/components/providers";
import { getCategoryLabel } from "@/lib/categories";
import { formatVND } from "@/lib/i18n";
import { compressImage } from "@/lib/image-compression";
import type { Expense } from "@/types/database";
import type { ScanReceiptResponse } from "@/types/analytics";
import { createExpense, deleteExpense, updateExpense } from "@/app/actions/expenses";

type ExpenseFormProps = {
  expenses: Expense[];
  error?: string;
  success?: string;
};

export function ExpenseForm({ expenses, error, success }: ExpenseFormProps) {
  const { t, locale } = useLanguage();
  const { getCategoryById, getCategoryByLabel } = useCategories();
  const [searchQuery, setSearchQuery] = useState("");

  /* ---------- OCR State ---------- */
  const [ocrStatus, setOcrStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<ScanReceiptResponse["data"] | null>(null);
  const ocrInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleScanReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrStatus("scanning");
    setOcrError(null);
    setOcrResult(null);

    try {
      // Compress before sending
      const compressed = await compressImage(file);

      const formData = new FormData();
      formData.append("image", compressed);

      const response = await fetch("/api/scan-receipt", {
        method: "POST",
        body: formData,
      });

      const result: ScanReceiptResponse = await response.json();

      if (result.success && result.data) {
        setOcrResult(result.data);
        setOcrStatus("success");
      } else {
        setOcrError(result.error ?? t("scanFailed"));
        setOcrStatus("error");
      }
    } catch {
      setOcrError(t("scanFailed"));
      setOcrStatus("error");
    }

    // Reset file input for retry
    if (ocrInputRef.current) ocrInputRef.current.value = "";
  };

  const handleRetryOcr = () => {
    setOcrStatus("idle");
    setOcrError(null);
    setOcrResult(null);
    ocrInputRef.current?.click();
  };

  const handleDismissOcr = () => {
    setOcrStatus("idle");
    setOcrError(null);
    setOcrResult(null);
  };

  const resolveCat = (expense: Expense) => {
    // Prefer category_id (UUID FK) for new records, fall back to legacy text
    if (expense.category_id) {
      return getCategoryById(expense.category_id);
    }
    return getCategoryById(expense.category) ?? getCategoryByLabel(expense.category);
  };

  // Filter expenses by search query
  const filteredExpenses = expenses.filter((expense) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const cat = resolveCat(expense);
    const catLabel = cat ? getCategoryLabel(cat, locale).toLowerCase() : expense.category.toLowerCase();
    return (
      catLabel.includes(q) ||
      (expense.description?.toLowerCase().includes(q) ?? false) ||
      String(expense.amount).includes(q) ||
      expense.date.includes(q)
    );
  });

  return (
    <main className="space-y-6">
      <section className="space-y-1">
        <h1 className="font-['Orbitron'] text-2xl uppercase tracking-[0.2em] text-accent-secondary">
          {t("expenseTitle")}
        </h1>
        <p className="text-xs text-muted-foreground">{t("expenseSubtitle")}</p>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        {success ? <p className="text-xs text-accent-tertiary">Action: {success}</p> : null}
      </section>

      {/* OCR Receipt Scanner */}
      <Card className="space-y-3 border-accent-tertiary/60">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.18em] text-accent-tertiary">
            {t("scanReceipt")}
          </h2>
          {ocrResult?.confidence !== undefined && (
            <span className="text-[10px] text-muted-foreground">
              {t("confidence")}: {(ocrResult.confidence * 100).toFixed(0)}%
            </span>
          )}
        </div>

        {ocrStatus === "idle" && (
          <button
            type="button"
            onClick={() => ocrInputRef.current?.click()}
            className="chamfer flex w-full items-center justify-center gap-2 border border-dashed border-accent-tertiary/50 px-4 py-4 text-xs uppercase tracking-wider text-accent-tertiary transition hover:border-accent-tertiary hover:bg-accent-tertiary/10"
          >
            <ScanLine size={18} />
            {t("scanReceipt")}
          </button>
        )}

        {ocrStatus === "scanning" && (
          <div className="chamfer flex items-center justify-center gap-3 border border-accent-tertiary/40 bg-accent-tertiary/5 px-4 py-4">
            <Loader2 size={18} className="animate-spin text-accent-tertiary" />
            <span className="text-xs uppercase tracking-wider text-accent-tertiary animate-pulse">
              {t("scanningReceipt")}
            </span>
          </div>
        )}

        {ocrStatus === "success" && ocrResult && (
          <div className="space-y-2">
            <div className="chamfer flex items-center gap-2 border border-accent/40 bg-accent/5 px-3 py-2">
              <CheckCircle size={14} className="text-accent" />
              <span className="text-xs text-accent">{t("scanSuccess")}</span>
              <button
                type="button"
                onClick={handleDismissOcr}
                className="ml-auto text-muted-foreground hover:text-foreground transition"
              >
                <X size={14} />
              </button>
            </div>
            <div className="grid gap-1.5 text-xs text-muted-foreground">
              <p><span className="text-accent-tertiary">{t("amount")}:</span> {formatVND(ocrResult.amount)}</p>
              <p><span className="text-accent-tertiary">{t("category")}:</span> {ocrResult.category}</p>
              <p><span className="text-accent-tertiary">{t("date")}:</span> {ocrResult.date}</p>
              {ocrResult.note && <p><span className="text-accent-tertiary">{t("description")}:</span> {ocrResult.note}</p>}
            </div>
          </div>
        )}

        {ocrStatus === "error" && (
          <div className="space-y-2">
            <div className="chamfer flex items-center gap-2 border border-destructive/40 bg-destructive/5 px-3 py-2">
              <AlertCircle size={14} className="text-destructive" />
              <span className="text-xs text-destructive">{ocrError ?? t("scanFailed")}</span>
            </div>
            <button
              type="button"
              onClick={handleRetryOcr}
              className="chamfer flex items-center gap-1.5 border border-accent-tertiary/50 px-3 py-1.5 text-[10px] uppercase tracking-wider text-accent-tertiary transition hover:bg-accent-tertiary/10"
            >
              <RotateCcw size={12} />
              {t("retryOcr")}
            </button>
          </div>
        )}

        <input
          ref={ocrInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleScanReceipt}
          className="hidden"
        />
      </Card>

      {/* Create expense form */}
      <Card className="space-y-3 border-accent-secondary/60">
        <h2 className="text-xs uppercase tracking-[0.18em] text-accent-tertiary">{t("logExpense")}</h2>
        <form
          ref={formRef}
          action={createExpense}
          className="grid gap-3 md:grid-cols-2"
          encType="multipart/form-data"
        >
          <AmountInput
            name="amount"
            required
            key={ocrResult ? `ocr-amount-${ocrResult.amount}` : "amount"}
            defaultValue={ocrResult ? String(ocrResult.amount) : undefined}
          />
          <CategorySelect
            name="category"
            required
            key={ocrResult ? `ocr-cat-${ocrResult.category}` : "category"}
            defaultValue={ocrResult?.category}
          />
          <Input
            withPrompt
            name="description"
            placeholder={t("description")}
            key={ocrResult ? `ocr-desc-${ocrResult.note}` : "description"}
            defaultValue={ocrResult?.note ?? ""}
          />
          <Input
            name="date"
            type="date"
            key={ocrResult ? `ocr-date-${ocrResult.date}` : "date"}
            defaultValue={ocrResult?.date ?? new Date().toISOString().slice(0, 10)}
            required
          />
          {ocrResult?.confidence !== undefined && (
            <input type="hidden" name="ai_confidence" value={String(ocrResult.confidence)} />
          )}
          <div className="md:col-span-2">
            <ImageUpload name="image" />
          </div>
          <Button type="submit" variant="secondary">
            {t("addExpense")}
          </Button>
        </form>
      </Card>

      {/* Category Manager */}
      <CategoryManager />

      {/* Search bar */}
      <div className="ui-input-wrap chamfer flex items-center gap-2">
        <Search size={14} className="text-accent-tertiary" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("searchExpenses")}
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="text-muted-foreground hover:text-foreground transition"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {searchQuery && (
        <p className="text-[10px] text-muted-foreground">
          {t("showingResults")}: {filteredExpenses.length} / {expenses.length}
        </p>
      )}

      {/* Expense list */}
      <Card className="space-y-3 border-accent-tertiary/60">
        <h2 className="text-xs uppercase tracking-[0.18em] text-accent-tertiary">{t("recentEntries")}</h2>
        <div className="space-y-2">
          {filteredExpenses.map((expense) => {
            const cat = resolveCat(expense);
            return (
              <div key={expense.id}>
                <div className="chamfer flex items-center gap-3 border border-border bg-muted/30 p-3 text-sm">
                  {/* Category icon */}
                  {cat ? (
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: cat.color + "22", color: cat.color }}
                    >
                      <CategoryIcon iconName={cat.icon} size={18} />
                    </span>
                  ) : null}

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <p style={{ color: cat?.color ?? "var(--accent-secondary)" }}>
                      {cat ? getCategoryLabel(cat, locale) : expense.category}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{expense.description}</p>
                  </div>

                  {/* Image thumbnail */}
                  {expense.image_url && (
                    <a href={expense.image_url} target="_blank" rel="noopener noreferrer" className="shrink-0">
                      <div className="chamfer h-12 w-12 overflow-hidden border border-accent-tertiary/30 transition hover:border-accent-tertiary">
                        <img
                          src={expense.image_url}
                          alt={t("receipt")}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </a>
                  )}

                  {/* Amount & date */}
                  <div className="shrink-0 text-right">
                    <p className="text-accent-tertiary font-semibold">
                      {formatVND(Number(expense.amount))}
                    </p>
                    <p className="text-xs text-muted-foreground">{expense.date}</p>
                  </div>

                  {/* Delete */}
                  <form action={deleteExpense} className="shrink-0">
                    <input type="hidden" name="id" value={expense.id} />
                    <Button type="submit" variant="danger" className="px-2 py-1 text-[10px]">
                      {t("delete")}
                    </Button>
                  </form>
                </div>

                {/* Edit form */}
                <details className="mt-2">
                  <summary className="cursor-pointer text-[10px] uppercase tracking-[0.16em] text-accent-tertiary">
                    {t("editExpense")}
                  </summary>
                  <form action={updateExpense} className="mt-2 grid gap-2 sm:grid-cols-2" encType="multipart/form-data">
                    <input type="hidden" name="id" value={expense.id} />
                    <AmountInput name="amount" defaultValue={String(expense.amount)} required />
                    <CategorySelect name="category" defaultValue={expense.category_id ?? expense.category} required />
                    <Input
                      withPrompt
                      name="description"
                      defaultValue={expense.description ?? ""}
                      placeholder={t("description")}
                    />
                    <Input name="date" type="date" defaultValue={expense.date} required />
                    <div className="sm:col-span-2">
                      <ImageUpload name="image" existingUrl={expense.image_url} />
                    </div>
                    <Button type="submit" variant="secondary" className="sm:col-span-2 sm:w-max">
                      {t("saveExpense")}
                    </Button>
                  </form>
                </details>
              </div>
            );
          })}
        </div>
      </Card>
    </main>
  );
}
