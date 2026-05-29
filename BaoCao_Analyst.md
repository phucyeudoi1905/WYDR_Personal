# 📋 BÁO CÁO PHÂN TÍCH & THAY ĐỔI — WYDR PROJECT

> **Ngày tạo:** 2026-05-15  
> **Cập nhật lần cuối:** 2026-05-27  
> **Phiên bản:** 1.1  

---

## 📌 GIAI ĐOẠN 1: TÁI CẤU TRÚC DATABASE & TỐI ƯU LƯU TRỮ (BACKEND)

**Mục tiêu:** Chuẩn hóa dữ liệu (Normalization) và tối ưu hóa tài nguyên Cloud trước khi phát triển tính năng phức tạp.

**Trạng thái:** ✅ HOÀN THÀNH  
**Build status:** ✅ Production build thành công — 0 lỗi TypeScript

---

## 1. BẢNG `categories` ĐỘC LẬP

**Trạng thái:** ✅ Hoàn thành

### 1.1 Thay đổi Database

| Hạng mục | Chi tiết |
|----------|----------|
| **File SQL** | `supabase/phase-3-restructure.sql` |
| **Bảng mới** | `public.categories` |
| **Cột** | `id (uuid PK)`, `user_id (FK → auth.users)`, `name`, `icon_name`, `color_hex`, `is_default`, `created_at`, `updated_at` |
| **Index** | `idx_categories_user_name` (unique: user_id + lower(name)), `idx_categories_user_id` |
| **RLS** | 4 policies: select/insert/update/delete — chỉ truy cập dữ liệu của chính user |
| **Trigger** | `set_categories_updated_at` — tự động cập nhật `updated_at` |

### 1.2 Foreign Key từ `expenses` → `categories`

```sql
ALTER TABLE public.expenses
  ADD COLUMN IF NOT EXISTS category_id uuid
  REFERENCES public.categories(id) ON DELETE SET NULL;
```

- Cột `category_id` là **nullable** để hỗ trợ dữ liệu cũ (backward compatible)
- Dữ liệu mới ghi cả `category` (text legacy) và `category_id` (UUID FK)
- Index: `idx_expenses_category_id`

### 1.3 Seed dữ liệu mặc định

- **12 danh mục mặc định** được tạo tự động cho mỗi user mới qua trigger `handle_new_user()`
- User hiện tại được seed qua vòng lặp `DO` block
- Function `seed_default_categories(target_user_id)` dùng chung cho cả 2 trường hợp

### 1.4 Thay đổi Frontend

| File | Thay đổi |
|------|----------|
| `src/types/database.ts` | Thêm type `Category`, thêm `category_id` vào type `Expense` |
| `src/app/actions/categories.ts` | **MỚI** — Server actions: `createCategory`, `updateCategory`, `deleteCategory`, `fetchCategories` |
| `src/components/providers.tsx` | Refactor `CategoriesProvider`: nhận `serverCategories` props từ server thay vì localStorage |
| `src/app/(dashboard)/layout.tsx` | Fetch categories từ Supabase, truyền vào `CategoriesProvider` |
| `src/components/ui/category-manager.tsx` | Chuyển từ client-side CRUD sang server actions |
| `src/components/ui/category-select.tsx` | Tương thích — dùng `cat.id` (giờ là UUID) |
| `src/components/dashboard/expense-form.tsx` | `resolveCat()` ưu tiên `category_id` (FK), fallback `category` (text legacy) |
| `src/components/dashboard/stats-content.tsx` | `resolveCatById()` cho biểu đồ thống kê |
| `src/lib/categories.ts` | Loại bỏ `DEFAULT_CATEGORIES` hardcoded, giữ `AVAILABLE_ICONS` và `PRESET_COLORS` |

### 1.5 Luồng dữ liệu mới

```mermaid
flowchart LR
    A[User chọn category] --> B[CategorySelect gửi UUID]
    B --> C[Server Action: createExpense]
    C --> D["Ghi DB: category=UUID, category_id=UUID"]
    D --> E[expense-form resolve qua category_id FK]
    D --> F[stats-content resolve qua resolveCatById]
```

---

## 2. CẬP NHẬT BẢNG `tasks`

**Trạng thái:** ✅ Hoàn thành

### 2.1 Thay đổi Database

| Cột mới | Kiểu | Ràng buộc | Mục đích |
|---------|------|-----------|----------|
| `tag` | `text` | `char_length(tag) <= 100` | Phân loại công việc (vd: work, personal) |
| `completed_at` | `timestamptz` | nullable | Ghi nhận thời điểm hoàn thành chính xác |

**Index mới:**
- `idx_tasks_tag` — tăng tốc lọc theo tag
- `idx_tasks_completed_at` — tăng tốc query theo thời gian hoàn thành

### 2.2 Trigger tự động

```sql
-- Trigger: handle_task_completion()
-- Khi status → 'done': completed_at = now()
-- Khi status rời 'done': completed_at = null
```

- **Backfill:** Task đã `done` trước migration → `completed_at = updated_at`

### 2.3 Thay đổi Frontend

| File | Thay đổi |
|------|----------|
| `src/types/database.ts` | Thêm `tag: string \| null`, `completed_at: string \| null` vào type `Task` |
| `src/app/actions/tasks.ts` | `createTask` và `updateTask` xử lý field `tag`; set `completed_at` khi tạo task với status `done` |
| `src/components/dashboard/task-content.tsx` | Input tag trong form tạo/sửa, hiển thị tag badge, timestamp `completed_at`, bộ lọc tag |

### 2.4 UI mới trong Task Card

```
┌─────────────────────────────┐
│ Task Title                  │
│ Description text            │
│ 🏷️ work                    │  ← Tag badge (mới)
│ 📅 2026-05-15 (Quá hạn)    │
│ ✓ 15/05/2026, 14:30:00     │  ← Completed at (mới)
│ [Prev] [Next] [Set] [Xóa]  │
└─────────────────────────────┘
```

---

## 3. BẢNG `tracked_graphs`

**Trạng thái:** ✅ Hoàn thành

### 3.1 Thay đổi Database

| Hạng mục | Chi tiết |
|----------|----------|
| **Bảng mới** | `public.tracked_graphs` |
| **Cột** | `id (uuid PK)`, `user_id (FK)`, `tracked_tag`, `theme_color`, `created_at`, `updated_at` |
| **Unique index** | `idx_tracked_graphs_user_tag` (user_id + lower(tracked_tag)) |
| **RLS** | 4 policies: select/insert/update/delete — chỉ truy cập dữ liệu của chính user |
| **Ràng buộc** | **Tối đa 4 bản ghi/user** — enforced qua trigger `enforce_max_tracked_graphs()` |

### 3.2 Trigger giới hạn

```sql
-- Trigger: check_max_tracked_graphs (BEFORE INSERT)
-- Đếm số bản ghi hiện tại của user
-- Nếu >= 4 → RAISE EXCEPTION
```

### 3.3 Thay đổi Frontend

| File | Thay đổi |
|------|----------|
| `src/types/database.ts` | Thêm type `TrackedGraph` |
| `src/app/actions/tracked-graphs.ts` | **MỚI** — Server actions: `createTrackedGraph`, `updateTrackedGraph`, `deleteTrackedGraph`, `fetchTrackedGraphs` |

> **Ghi chú:** UI hiển thị tracked graphs sẽ được xây dựng ở giai đoạn sau khi mở rộng trang Stats/Analytics.

---

## 4. XỬ LÝ HÌNH ẢNH CLIENT-SIDE

**Trạng thái:** ✅ Hoàn thành

### 4.1 Thư viện

```json
"browser-image-compression": "^2.x"
```

### 4.2 Compression Utility

**File:** `src/lib/image-compression.ts`

| Function | Mục đích |
|----------|----------|
| `compressImage(file)` | Nén ảnh xuống < 500KB, max 1920px |
| `isFileTooLarge(file)` | Kiểm tra file vượt giới hạn |
| `formatFileSize(bytes)` | Format kích thước file (human-readable) |

**Cấu hình nén:**
- `maxSizeMB`: 0.5 (500KB)
- `maxWidthOrHeight`: 1920px
- `useWebWorker`: true (không block UI thread)
- `initialQuality`: 0.8
- Tự động skip nếu file đã < 500KB
- Graceful fallback nếu nén thất bại

### 4.3 Tích hợp UI

**File:** `src/components/ui/image-upload.tsx`

| Tính năng | Mô tả |
|-----------|-------|
| Nén tự động | Nén ngay khi chọn file, trước khi form submit |
| Loading state | Spinner + text "Đang nén ảnh..." |
| Compression info | Hiển thị tỷ lệ nén: `2.3MB → 480KB` |
| DataTransfer API | Thay thế file gốc bằng file đã nén trong form input |

### 4.4 Luồng xử lý

```mermaid
flowchart TD
    A[User chọn/chụp ảnh] --> B{File > 500KB?}
    B -- Không --> C[Dùng file gốc]
    B -- Có --> D[Hiển thị spinner]
    D --> E[browser-image-compression xử lý]
    E --> F{Nén thành công?}
    F -- Có --> G[Thay file trong input via DataTransfer]
    F -- Không --> H[Fallback: dùng file gốc]
    G --> I[Hiển thị preview + compression info]
    H --> I
    I --> J[Form submit → Server upload to Supabase Storage]
```

---

## 5. I18N — TRANSLATION KEYS MỚI

**File:** `src/lib/i18n.ts`

| Key | EN | VI |
|-----|----|----|
| `compressingImage` | Compressing image... | Đang nén ảnh... |
| `tagPlaceholder` | Tag (e.g. work, personal) | Tag (vd: công việc, cá nhân) |
| `filterByTag` | By Tag | Theo Tag |
| `allTags` | All Tags | Tất Cả Tag |
| `noTag` | No Tag | Không Có Tag |
| `trackedGraphs` | Tracked Graphs | Biểu Đồ Theo Dõi |
| `addGraph` | Add Graph | Thêm Biểu Đồ |
| `deleteGraph` | Delete | Xóa |
| `graphTag` | Tag to track | Tag theo dõi |
| `graphColor` | Theme color | Màu chủ đề |
| `maxGraphsReached` | Max 4 graphs reached | Đã đạt tối đa 4 biểu đồ |
| `completionTrend` | Completion Trend | Xu Hướng Hoàn Thành |

---

## 📁 TỔNG KẾT FILE THAY ĐỔI

### Files tạo mới (4)

| # | File | Loại |
|---|------|------|
| 1 | `supabase/phase-3-restructure.sql` | SQL Migration |
| 2 | `src/app/actions/categories.ts` | Server Action |
| 3 | `src/app/actions/tracked-graphs.ts` | Server Action |
| 4 | `src/lib/image-compression.ts` | Utility |

### Files chỉnh sửa (10)

| # | File | Thay đổi chính |
|---|------|----------------|
| 1 | `src/types/database.ts` | +`Category`, +`TrackedGraph`, cập nhật `Task` & `Expense` |
| 2 | `src/app/actions/tasks.ts` | Xử lý `tag` + `completed_at` |
| 3 | `src/app/actions/expenses.ts` | Ghi `category_id` FK |
| 4 | `src/components/providers.tsx` | Refactor sang server-driven categories |
| 5 | `src/app/(dashboard)/layout.tsx` | Fetch categories từ Supabase |
| 6 | `src/components/ui/image-upload.tsx` | Tích hợp image compression |
| 7 | `src/components/ui/category-manager.tsx` | Server actions thay localStorage |
| 8 | `src/components/dashboard/task-content.tsx` | Tag UI + completed_at + tag filter |
| 9 | `src/components/dashboard/stats-content.tsx` | Category FK resolution |
| 10 | `src/lib/i18n.ts` | +17 translation keys (EN + VI) |

### Package mới (1)

| Package | Version | Mục đích |
|---------|---------|----------|
| `browser-image-compression` | ^2.x | Nén ảnh client-side |

---

## ✅ HÀNH ĐỘNG ĐÃ HOÀN THÀNH

- [x] Chạy SQL migration `phase-3-restructure.sql` trên Supabase Dashboard (2026-05-16)
- [x] Kiểm tra bảng `categories`, `tracked_graphs` đã tạo thành công
- [x] Cột `tag`, `completed_at` trên `tasks` hoạt động đúng
- [x] Cột `category_id` trên `expenses` có FK đến `categories`

---

## 🔧 HOTFIX LOG

| Ngày | Vấn đề | Giải pháp | File |
|------|--------|-----------|------|
| 2026-05-16 | `Cookies can only be modified in a Server Action` (Next.js 16) | Wrap `cookieStore.set()` trong `try-catch` | `src/lib/supabase/server.ts` |
| 2026-05-16 | Route `/stats` không protected | Thêm `/stats` vào middleware protected routes | `src/lib/supabase/middleware.ts` |

---

## 📊 TRẠNG THÁI DỰ ÁN (2026-05-27)

| Hạng mục | Trạng thái |
|----------|------------|
| Phase 1 — Schema cơ bản | ✅ Hoàn thành |
| Phase 2 — Hỗ trợ hình ảnh | ✅ Hoàn thành |
| Phase 3 — Tái cấu trúc DB | ✅ Hoàn thành |
| Hotfix — Cookie + Middleware | ✅ Đã sửa |
| TypeScript | ✅ 0 lỗi |
| Production Build | ✅ Thành công |
| Browser Testing | ✅ Tất cả trang hoạt động |

---

*Báo cáo được tạo và cập nhật bởi Antigravity AI Assistant*
