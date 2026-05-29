/**
 * AI OCR Receipt Scanning — Gemini Vision Integration
 *
 * Sends receipt images to Google Gemini Vision API for structured data extraction.
 * All processing runs server-side to keep the API key secure.
 */

import type { OCRResult } from "@/types/analytics";
import type { Category } from "@/types/database";

/* ---------- Constants ---------- */

const GEMINI_MODEL = "gemini-2.0-flash";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

type AllowedMime = (typeof ALLOWED_MIME_TYPES)[number];

/**
 * Normalized OCR categories that map to default WYDR categories.
 * The Gemini prompt constrains output to these values.
 */
const OCR_CATEGORY_MAP: Record<string, string[]> = {
  "Food": ["Food & Drink", "Food", "Ăn uống"],
  "Transport": ["Transport", "Fuel / Gas", "Di chuyển"],
  "Shopping": ["Shopping", "Mua sắm"],
  "Bills": ["Bills & Utilities", "Living", "Hóa đơn"],
  "Entertainment": ["Entertainment", "Giải trí"],
  "Healthcare": ["Health", "Sức khỏe"],
  "Education": ["Education", "Giáo dục"],
  "Other": ["Other", "Personal", "Savings", "Khác"],
};

/* ---------- Prompt ---------- */

const RECEIPT_PROMPT = `You are a receipt data extraction system. Analyze this receipt image and extract the following information.

RULES:
1. Return ONLY valid JSON. No markdown, no code fences, no explanations.
2. If a field is unclear or missing, use reasonable defaults.
3. For "amount", extract the TOTAL amount paid. Use numeric value only (no currency symbols). If multiple totals exist, use the final/grand total.
4. For "date", use ISO format YYYY-MM-DD. If no date is visible, use today's date.
5. For "category", classify into exactly ONE of: Food, Transport, Shopping, Bills, Entertainment, Healthcare, Education, Other.
6. For "note", combine merchant name and brief description (max 100 chars).
7. For "confidence", rate your extraction confidence from 0.0 to 1.0.

OUTPUT FORMAT (strict JSON, no other text):
{"amount":0,"date":"2024-01-01","category":"Other","note":"","confidence":0.5}

IMPORTANT:
- amount MUST be a positive number
- If the receipt is blurry or unreadable, still return valid JSON with confidence < 0.3
- Never return markdown or wrapped JSON`;

/* ---------- Validation ---------- */

/**
 * Validates that a MIME type is allowed for OCR processing.
 */
export function isAllowedMimeType(mime: string): mime is AllowedMime {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mime);
}

/**
 * Validates image size is within limits.
 */
export function isImageSizeValid(sizeBytes: number): boolean {
  return sizeBytes > 0 && sizeBytes <= MAX_IMAGE_SIZE_BYTES;
}

/**
 * Defensively parse and validate raw OCR response from Gemini.
 * Returns a sanitized OCRResult or null if the response is invalid.
 */
export function validateOCRResponse(raw: string): OCRResult | null {
  try {
    // Strip any accidental markdown code fences
    let cleaned = raw.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const parsed = JSON.parse(cleaned);

    // Type guards
    if (typeof parsed !== "object" || parsed === null) return null;

    const amount = Number(parsed.amount);
    if (!Number.isFinite(amount) || amount <= 0) return null;

    // Date validation: must be YYYY-MM-DD format
    const dateStr = String(parsed.date ?? "");
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const date = dateRegex.test(dateStr) ? dateStr : new Date().toISOString().slice(0, 10);

    // Category validation: must be in allowed set
    const rawCategory = String(parsed.category ?? "Other");
    const category = Object.keys(OCR_CATEGORY_MAP).includes(rawCategory)
      ? rawCategory
      : "Other";

    // Note sanitization: limit length, strip potential injection
    const note = String(parsed.note ?? "")
      .replace(/[<>]/g, "")
      .slice(0, 100);

    // Confidence validation
    const rawConfidence = Number(parsed.confidence);
    const confidence = Number.isFinite(rawConfidence)
      ? Math.max(0, Math.min(1, rawConfidence))
      : undefined;

    return { amount, date, category, note, confidence };
  } catch {
    console.error("[OCR] Failed to parse response:", raw.slice(0, 200));
    return null;
  }
}

/**
 * Map an OCR-extracted category name to a user's category_id.
 * Uses fuzzy matching against the OCR_CATEGORY_MAP and user's categories.
 */
export function mapCategoryToCategoryId(
  extractedCategory: string,
  userCategories: Category[],
): string | null {
  // Get possible label matches for the extracted category
  const possibleLabels = OCR_CATEGORY_MAP[extractedCategory] ?? OCR_CATEGORY_MAP["Other"] ?? [];

  // Try to match against user's categories (case-insensitive)
  for (const label of possibleLabels) {
    const match = userCategories.find(
      (cat) => cat.name.toLowerCase() === label.toLowerCase(),
    );
    if (match) return match.id;
  }

  // Fallback: try direct name match
  const directMatch = userCategories.find(
    (cat) => cat.name.toLowerCase() === extractedCategory.toLowerCase(),
  );
  if (directMatch) return directMatch.id;

  // Final fallback: "Other" category
  const otherCat = userCategories.find(
    (cat) => cat.name.toLowerCase() === "other",
  );
  return otherCat?.id ?? null;
}

/* ---------- Core extraction ---------- */

/**
 * Send a receipt image to Gemini Vision and extract structured expense data.
 *
 * @param imageBase64 - Base64-encoded image data (no data: prefix)
 * @param mimeType    - MIME type of the image
 * @returns Parsed OCRResult or null if extraction fails
 */
export async function extractReceiptData(
  imageBase64: string,
  mimeType: string,
): Promise<OCRResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("[OCR] GEMINI_API_KEY is not configured");
    return null;
  }

  if (!isAllowedMimeType(mimeType)) {
    console.error("[OCR] Invalid MIME type:", mimeType);
    return null;
  }

  const url = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: RECEIPT_PROMPT },
          {
            inline_data: {
              mime_type: mimeType,
              data: imageBase64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1, // Low temperature for deterministic extraction
      topP: 0.8,
      maxOutputTokens: 512,
    },
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      console.error(`[OCR] Gemini API error ${response.status}:`, errorText.slice(0, 300));
      return null;
    }

    const data = await response.json();

    // Extract text from Gemini response structure
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== "string" || text.trim().length === 0) {
      console.error("[OCR] Empty or invalid Gemini response");
      return null;
    }

    return validateOCRResponse(text);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.error("[OCR] Request timed out after", REQUEST_TIMEOUT_MS, "ms");
    } else {
      console.error("[OCR] Unexpected error:", error);
    }
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
