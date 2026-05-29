/**
 * POST /api/scan-receipt
 *
 * Server-side route handler for AI OCR receipt scanning.
 * Accepts a receipt image, sends it to Gemini Vision, and returns
 * structured expense data for auto-filling the expense form.
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  extractReceiptData,
  validateOCRResponse,
  mapCategoryToCategoryId,
  isAllowedMimeType,
  isImageSizeValid,
} from "@/lib/ai/receipt-ocr";
import type { Category } from "@/types/database";
import type { ScanReceiptResponse } from "@/types/analytics";

/** Max upload size: 10MB */
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function POST(request: NextRequest): Promise<NextResponse<ScanReceiptResponse>> {
  try {
    // 1. Auth check
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 },
      );
    }

    // 2. Parse multipart form data
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { success: false, error: "Invalid form data" },
        { status: 400 },
      );
    }

    const imageFile = formData.get("image") as File | null;
    if (!imageFile || imageFile.size === 0) {
      return NextResponse.json(
        { success: false, error: "No image provided" },
        { status: 400 },
      );
    }

    // 3. MIME validation
    if (!isAllowedMimeType(imageFile.type)) {
      return NextResponse.json(
        { success: false, error: `Unsupported image type: ${imageFile.type}. Use JPEG, PNG, or WebP.` },
        { status: 400 },
      );
    }

    // 4. Size validation
    if (!isImageSizeValid(imageFile.size)) {
      return NextResponse.json(
        { success: false, error: `Image too large. Max ${MAX_UPLOAD_BYTES / 1024 / 1024}MB.` },
        { status: 400 },
      );
    }

    // 5. Convert to base64
    const arrayBuffer = await imageFile.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    // 6. Extract data via Gemini Vision
    const ocrResult = await extractReceiptData(base64, imageFile.type);

    if (!ocrResult) {
      return NextResponse.json(
        { success: false, error: "Could not extract data from this image. Try a clearer photo." },
        { status: 422 },
      );
    }

    // 7. Map category to user's category_id
    const { data: categoriesData } = await supabase
      .from("categories")
      .select("*")
      .order("is_default", { ascending: false });

    const categories = (categoriesData ?? []) as Category[];
    const categoryId = mapCategoryToCategoryId(ocrResult.category, categories);

    // 8. Return enriched result
    return NextResponse.json({
      success: true,
      data: {
        ...ocrResult,
        // Override category with the resolved category_id if found
        category: categoryId ?? ocrResult.category,
      },
    });
  } catch (error) {
    console.error("[scan-receipt] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
