-- Phase 4: AI & Analytics Extensions
-- Run AFTER phase-3-restructure.sql
-- Non-breaking, additive-only changes

-- ================================================================
-- 1. ADD AI CONFIDENCE SCORE TO EXPENSES
-- ================================================================

-- Nullable column: only populated when expense was created via OCR scan.
-- Range constrained to [0, 1] for normalized confidence scores.
ALTER TABLE public.expenses
  ADD COLUMN IF NOT EXISTS ai_confidence real
  CHECK (ai_confidence IS NULL OR (ai_confidence >= 0 AND ai_confidence <= 1));

COMMENT ON COLUMN public.expenses.ai_confidence IS
  'Confidence score (0-1) from AI OCR receipt scanning. NULL if manually entered.';
