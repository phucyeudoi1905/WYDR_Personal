-- ========================================================
-- BẢO VỆ AN TOÀN SCHEMA: Tự động khởi tạo bảng, chỉ mục, hàm và cột nếu người dùng chưa chạy hết các phase migration cũ
-- ========================================================

-- 1. Đảm bảo bảng categories tồn tại (Phase 3)
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) <= 100),
  icon_name text NOT NULL DEFAULT 'MoreHorizontal',
  color_hex text NOT NULL DEFAULT '#a4b0be' CHECK (char_length(color_hex) <= 9),
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Đảm bảo chỉ mục duy nhất cho danh mục theo người dùng tồn tại
CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_user_name ON public.categories(user_id, lower(name));

-- 2. Đảm bảo hàm seed_default_categories tồn tại (Phase 3)
CREATE OR REPLACE FUNCTION public.seed_default_categories(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.categories (user_id, name, icon_name, color_hex, is_default) VALUES
    (target_user_id, 'Food & Drink',       'UtensilsCrossed', '#ff6b6b', true),
    (target_user_id, 'Living',             'Home',            '#4ecdc4', true),
    (target_user_id, 'Education',          'GraduationCap',   '#45b7d1', true),
    (target_user_id, 'Personal',           'User',            '#f9ca24', true),
    (target_user_id, 'Fuel / Gas',         'Fuel',            '#f0932b', true),
    (target_user_id, 'Transport',          'Car',             '#6c5ce7', true),
    (target_user_id, 'Entertainment',      'Gamepad2',        '#e056fd', true),
    (target_user_id, 'Shopping',           'ShoppingBag',     '#00d2d3', true),
    (target_user_id, 'Health',             'HeartPulse',      '#ff4757', true),
    (target_user_id, 'Bills & Utilities',  'Receipt',         '#7bed9f', true),
    (target_user_id, 'Savings',            'PiggyBank',       '#ffa502', true),
    (target_user_id, 'Other',             'MoreHorizontal',  '#a4b0be', true)
  ON CONFLICT DO NOTHING;
END;
$$;

-- 3. Đảm bảo cột category_id trong bảng expenses (Phase 3)
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL;

-- 4. Đảm bảo cột image_url trong bảng expenses (Phase 2)
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS image_url text;

-- 5. Đảm bảo cột ai_confidence trong bảng expenses (Phase 4)
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS ai_confidence real CHECK (ai_confidence IS NULL OR (ai_confidence >= 0 AND ai_confidence <= 1));

-- 6. Đảm bảo cột tag và completed_at trong bảng tasks (Phase 3)
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS tag text CHECK (char_length(tag) <= 100);
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- 7. Đảm bảo bảng tracked_graphs tồn tại (Phase 3)
CREATE TABLE IF NOT EXISTS public.tracked_graphs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tracked_tag text NOT NULL CHECK (char_length(tracked_tag) <= 100),
  theme_color text NOT NULL DEFAULT '#00ff88' CHECK (char_length(theme_color) <= 9),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Đảm bảo chỉ mục duy nhất cho tracked_graphs tồn tại
CREATE UNIQUE INDEX IF NOT EXISTS idx_tracked_graphs_user_tag ON public.tracked_graphs(user_id, lower(tracked_tag));

DO $$
DECLARE
  target_user_id UUID;
  food_id UUID;
  living_id UUID;
  education_id UUID;
  personal_id UUID;
  fuel_id UUID;
  transport_id UUID;
  entertainment_id UUID;
  shopping_id UUID;
  health_id UUID;
  bills_id UUID;
  savings_id UUID;
  other_id UUID;
  
  i INTEGER;
  rand_date DATE;
  rand_amount NUMERIC(12,2);
  rand_desc TEXT;
  rand_conf REAL;
  rand_img TEXT;
  
  -- Task variables
  task_title TEXT;
  task_desc TEXT;
  task_tag TEXT;
  task_priority TEXT;
BEGIN
  -- 1. Tìm người dùng cụ thể theo email '2213795@dlu.edu.vn'
  SELECT id INTO target_user_id FROM auth.users WHERE email = '2213795@dlu.edu.vn' LIMIT 1;
  
  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'Không tìm thấy tài khoản với email "2213795@dlu.edu.vn" trong hệ thống! Vui lòng đăng ký tài khoản này trên giao diện web trước khi chạy script này.';
  END IF;

  RAISE NOTICE 'Đang tạo dữ liệu mẫu phong phú cho tài khoản email 2213795@dlu.edu.vn (UUID: %)', target_user_id;

  -- 2. Đảm bảo người dùng đã có các danh mục chi tiêu mặc định
  PERFORM public.seed_default_categories(target_user_id);

  -- Lấy các ID danh mục của người dùng này để liên kết chính xác khóa ngoại (FK)
  SELECT id INTO food_id FROM public.categories WHERE user_id = target_user_id AND name = 'Food & Drink';
  SELECT id INTO living_id FROM public.categories WHERE user_id = target_user_id AND name = 'Living';
  SELECT id INTO education_id FROM public.categories WHERE user_id = target_user_id AND name = 'Education';
  SELECT id INTO personal_id FROM public.categories WHERE user_id = target_user_id AND name = 'Personal';
  SELECT id INTO fuel_id FROM public.categories WHERE user_id = target_user_id AND name = 'Fuel / Gas';
  SELECT id INTO transport_id FROM public.categories WHERE user_id = target_user_id AND name = 'Transport';
  SELECT id INTO entertainment_id FROM public.categories WHERE user_id = target_user_id AND name = 'Entertainment';
  SELECT id INTO shopping_id FROM public.categories WHERE user_id = target_user_id AND name = 'Shopping';
  SELECT id INTO health_id FROM public.categories WHERE user_id = target_user_id AND name = 'Health';
  SELECT id INTO bills_id FROM public.categories WHERE user_id = target_user_id AND name = 'Bills & Utilities';
  SELECT id INTO savings_id FROM public.categories WHERE user_id = target_user_id AND name = 'Savings';
  SELECT id INTO other_id FROM public.categories WHERE user_id = target_user_id AND name = 'Other';

  -- 3. Làm sạch dữ liệu cũ của người dùng này trước khi chèn mới để tránh bị rác/trùng lặp
  DELETE FROM public.expenses WHERE user_id = target_user_id;
  DELETE FROM public.tasks WHERE user_id = target_user_id;
  DELETE FROM public.tracked_graphs WHERE user_id = target_user_id;

  -- 4. TẠO DỮ LIỆU CHI TIÊU (EXPENSES) - KHOẢNG 90+ GIAO DỊCH
  -- Thiết kế phân bổ: 
  -- - Tháng 4/2026 (Tháng trước): Tiêu dùng ổn định, vừa phải (~7.5 triệu VNĐ)
  -- - Tháng 5/2026 (Tháng này): Tiêu dùng tăng vọt (~18 triệu VNĐ) do phát sinh khóa học, mua sắm siêu thị qua AI OCR, hóa đơn điện cao và ăn uống cuối tuần.
  -- Điều này sẽ kích hoạt hoàn hảo thuật toán dự báo (Forecasting) và cảnh báo của AI Analytics!

  -- ========================================================
  -- === THÁNG TRƯỚC: THÁNG 4 NĂM 2026 (~35 giao dịch) ===
  -- ========================================================
  
  -- Food & Drink (Ăn uống hàng ngày)
  FOR i IN 1..15 LOOP
    rand_date := DATE '2026-04-01' + (i * 2 - 1);
    rand_amount := (random() * 70000 + 35000)::INTEGER; -- Từ 35.000đ đến 105.000đ
    INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
    VALUES (target_user_id, rand_amount, food_id::text, food_id, 'Ăn trưa & cafe sáng ngày ' || EXTRACT(DAY FROM rand_date), rand_date, rand_date + INTERVAL '12 hours');
  END LOOP;

  -- Living (Sinh hoạt phí cố định)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 3500000.00, living_id::text, living_id, 'Tiền thuê nhà chung cư tháng 4', '2026-04-01', '2026-04-01 08:00:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 500000.00, living_id::text, living_id, 'Phí quản lý & dịch vụ tòa nhà T4', '2026-04-05', '2026-04-05 10:00:00+07');

  -- Bills & Utilities (Hóa đơn tiện ích)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 380000.00, bills_id::text, bills_id, 'Tiền nước sinh hoạt tháng 4', '2026-04-10', '2026-04-10 09:30:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 920000.00, bills_id::text, bills_id, 'Tiền điện sinh hoạt tháng 4', '2026-04-12', '2026-04-12 11:00:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 250000.00, bills_id::text, bills_id, 'Cước Internet cáp quang Viettel T4', '2026-04-15', '2026-04-15 14:00:00+07');

  -- Transport & Fuel (Di chuyển & Đổ xăng)
  FOR i IN 1..4 LOOP
    rand_date := DATE '2026-04-02' + (i * 7);
    INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
    VALUES (target_user_id, 80000.00, fuel_id::text, fuel_id, 'Đổ xăng xe máy Wave Alpha', rand_date, rand_date + INTERVAL '8 hours');
  END LOOP;

  -- Shopping (Mua sắm)
  FOR i IN 1..3 LOOP
    rand_date := DATE '2026-04-05' + (i * 8);
    rand_amount := (random() * 250000 + 150000)::INTEGER; -- 150.000đ - 400.000đ
    INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
    VALUES (target_user_id, rand_amount, shopping_id::text, shopping_id, 'Mua vật dụng cá nhân & đồ dùng phòng tắm', rand_date, rand_date + INTERVAL '15 hours');
  END LOOP;

  -- Entertainment (Giải trí & tụ tập)
  FOR i IN 1..3 LOOP
    rand_date := DATE '2026-04-04' + (i * 9);
    rand_amount := (random() * 200000 + 100000)::INTEGER; -- 100.000đ - 300.000đ
    INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
    VALUES (target_user_id, rand_amount, entertainment_id::text, entertainment_id, 'Xem phim rạp CGV & đi trà sữa cùng bạn', rand_date, rand_date + INTERVAL '19:30:00');
  END LOOP;

  -- Other (Chi phí khác)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 150000.00, other_id::text, other_id, 'Cắt tóc nam tại Liêm Barber', '2026-04-18', '2026-04-18 16:00:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 250000.00, other_id::text, other_id, 'Mua quà sinh nhật bạn thân', '2026-04-26', '2026-04-26 18:30:00+07');


  -- ========================================================
  -- === THÁNG NÀY: THÁNG 5 NĂM 2026 (~55 giao dịch) ===
  -- ========================================================
  
  -- Food & Drink (Ăn uống tăng nhẹ về tần suất và giá tiền)
  FOR i IN 1..26 LOOP
    rand_date := DATE '2026-05-01' + (i - 1);
    IF rand_date <= DATE '2026-05-28' THEN
      rand_amount := (random() * 100000 + 45000)::INTEGER; -- 45.000đ - 145.000đ
      -- Cuối tuần (Thứ bảy & Chủ nhật) thì đi ăn uống nhà hàng sang trọng hơn
      IF EXTRACT(DOW FROM rand_date) IN (0, 6) THEN
        rand_amount := rand_amount + (random() * 250000 + 150000)::INTEGER;
      END IF;
      
      INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
      VALUES (target_user_id, rand_amount, food_id::text, food_id, 'Ăn uống ngoài & Cafe ngày ' || EXTRACT(DAY FROM rand_date), rand_date, rand_date + INTERVAL '12 hours');
    END IF;
  END LOOP;

  -- Living (Sinh hoạt phí cố định)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 3500000.00, living_id::text, living_id, 'Tiền thuê nhà chung cư tháng 5', '2026-05-01', '2026-05-01 08:00:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 500000.00, living_id::text, living_id, 'Phí quản lý & dịch vụ tòa nhà T5', '2026-05-05', '2026-05-05 10:00:00+07');

  -- Bills & Utilities (Tiền điện tăng vọt do nắng nóng)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 410000.00, bills_id::text, bills_id, 'Tiền nước sinh hoạt tháng 5', '2026-05-08', '2026-05-08 09:30:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 1550000.00, bills_id::text, bills_id, 'Tiền điện T5 (Nắng nóng cao điểm bật điều hòa 24/7)', '2026-05-11', '2026-05-11 11:00:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 250000.00, bills_id::text, bills_id, 'Cước Internet cáp quang định kỳ T5', '2026-05-15', '2026-05-15 14:00:00+07');

  -- Education (Đầu tư học tập lớn - tạo điểm nhấn đột biến)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 4200000.00, education_id::text, education_id, 'Đóng học phí Khóa học Next.js App Router Chuyên sâu', '2026-05-10', '2026-05-10 14:30:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 450000.00, education_id::text, education_id, 'Mua sách lập trình Refactoring & clean code', '2026-05-18', '2026-05-18 10:15:00+07');

  -- Transport & Fuel (Di chuyển tăng thêm)
  FOR i IN 1..5 LOOP
    rand_date := DATE '2026-05-02' + (i * 5);
    IF rand_date <= DATE '2026-05-28' THEN
      INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
      VALUES (target_user_id, 90000.00, fuel_id::text, fuel_id, 'Đổ xăng xe máy định kỳ T5', rand_date, rand_date + INTERVAL '8 hours');
    END IF;
  END LOOP;

  -- GrabCar & Taxi công nghệ
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 280000.00, transport_id::text, transport_id, 'GrabCar đi thuyết trình báo cáo môn học', '2026-05-13', '2026-05-13 09:00:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 140000.00, transport_id::text, transport_id, 'Đặt xe ôm GrabBike đi ăn sinh nhật', '2026-05-22', '2026-05-22 19:00:00+07');

  -- Shopping (Mua sắm) - Giả lập OCR quét hóa đơn AI để thấy thanh chỉ số Độ tin cậy (ai_confidence)
  FOR i IN 1..6 LOOP
    rand_date := DATE '2026-05-02' + (i * 4);
    IF rand_date <= DATE '2026-05-28' THEN
      rand_amount := (random() * 500000 + 150000)::INTEGER; -- 150k - 650k
      rand_desc := 'Mua sắm quần áo thời trang hè';
      rand_conf := null;
      rand_img := null;
      
      -- Hóa đơn giả lập quét AI OCR thành công
      IF i = 2 THEN
        rand_amount := 568000.00;
        rand_desc := '[AI OCR] Hóa đơn thanh toán WinMart+ Cầu Giấy';
        rand_conf := 0.98; -- 98% AI confidence
        rand_img := 'https://gbkhlelrfcejjkvsaedh.supabase.co/storage/v1/object/public/expense-images/' || target_user_id || '/mock_invoice_winmart.jpg';
      ELSIF i = 5 THEN
        rand_amount := 1250000.00;
        rand_desc := '[AI OCR] Hóa đơn mua balo du lịch chống nước';
        rand_conf := 0.89; -- 89% AI confidence
        rand_img := 'https://gbkhlelrfcejjkvsaedh.supabase.co/storage/v1/object/public/expense-images/' || target_user_id || '/mock_invoice_balo.jpg';
      END IF;

      INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at, ai_confidence, image_url)
      VALUES (target_user_id, rand_amount, shopping_id::text, shopping_id, rand_desc, rand_date, rand_date + INTERVAL '16 hours', rand_conf, rand_img);
    END IF;
  END LOOP;

  -- Entertainment (Giải trí & Cuối tuần náo nhiệt)
  FOR i IN 1..4 LOOP
    rand_date := DATE '2026-05-03' + (i * 6);
    IF rand_date <= DATE '2026-05-28' THEN
      rand_amount := (random() * 300000 + 100000)::INTEGER;
      
      -- Ngày đột biến chi tiêu giải trí
      IF i = 2 THEN
        rand_amount := 1480000; -- Đi liên hoan lớn cùng nhóm đồ án môn học
      END IF;
      
      INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
      VALUES (target_user_id, rand_amount, entertainment_id::text, entertainment_id, 'Họp mặt liên hoan bạn bè cuối tuần ' || i, rand_date, rand_date + INTERVAL '20 hours');
    END IF;
  END LOOP;

  -- Health (Sức khỏe & Y tế)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 450000.00, health_id::text, health_id, 'Mua hộp thực phẩm bổ sung bảo vệ mắt', '2026-05-07', '2026-05-07 10:00:00+07');
  
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 600000.00, health_id::text, health_id, 'Mua thẻ bảo hiểm y tế tự nguyện gia hạn', '2026-05-21', '2026-05-21 15:30:00+07');

  -- Savings (Tiết kiệm tích lũy)
  INSERT INTO public.expenses (user_id, amount, category, category_id, description, date, created_at)
  VALUES (target_user_id, 2000000.00, savings_id::text, savings_id, 'Trích lập quỹ khẩn cấp định kỳ T5', '2026-05-01', '2026-05-01 08:30:00+07');


  -- ========================================================
  -- 5. TẠO DỮ LIỆU CÔNG VIỆC (TASKS) - 30 NHIỆM VỤ
  -- Phân bổ hợp lý để hiển thị Kanban board cực đẹp với các thẻ tag:
  -- 'Next.js', 'Supabase', 'Database', 'Docker', 'Report', 'UI/UX', 'SEO', 'Deployment'
  -- ========================================================

  -- --- NHIỆM VỤ ĐÃ HOÀN THÀNH (DONE) --- 16 Nhiệm vụ có completed_at hợp lý
  FOR i IN 1..16 LOOP
    rand_date := DATE '2026-04-15' + (i * 2);
    
    task_title := CASE (i % 8)
      WHEN 0 THEN 'Khởi tạo cấu trúc dự án Next.js (App Router)'
      WHEN 1 THEN 'Thiết kế cơ sở dữ liệu & Sơ đồ ERD chuẩn'
      WHEN 2 THEN 'Kết nối Supabase và cài đặt xác thực Auth'
      WHEN 3 THEN 'Tạo giao diện Đăng ký / Đăng nhập'
      WHEN 4 THEN 'Cài đặt Middleware kiểm tra JWT bảo mật'
      WHEN 5 THEN 'Phát triển API Server Actions quản lý chi tiêu'
      WHEN 6 THEN 'Thiết lập bảng Quản lý Công việc & Trạng thái'
      WHEN 7 THEN 'Xây dựng Bảng điều khiển (Dashboard) trực quan'
    END || ' [Done]';
    
    task_desc := 'Công việc đã được hoàn thành đúng kế hoạch, vượt qua khâu kiểm thử cơ bản và được đẩy lên nhánh main của Git.';
    
    task_tag := CASE (i % 6)
      WHEN 0 THEN 'Next.js'
      WHEN 1 THEN 'Supabase'
      WHEN 2 THEN 'Database'
      WHEN 3 THEN 'UI/UX'
      WHEN 4 THEN 'SEO'
      ELSE 'Report'
    END;
    
    task_priority := CASE (i % 3)
      WHEN 0 THEN 'low'
      WHEN 1 THEN 'medium'
      ELSE 'high'
    END;

    INSERT INTO public.tasks (user_id, title, description, status, priority, due_date, tag, completed_at, created_at)
    VALUES (target_user_id, task_title, task_desc, 'done', task_priority, rand_date, task_tag, rand_date + INTERVAL '16 hours', rand_date - INTERVAL '3 days');
  END LOOP;

  -- --- NHIỆM VỤ ĐANG THỰC HIỆN (IN PROGRESS) --- 6 Nhiệm vụ hiển thị cột Đang làm
  FOR i IN 1..6 LOOP
    task_title := CASE (i % 6)
      WHEN 0 THEN 'Tích hợp mô hình AI OCR nhận diện hóa đơn thông minh'
      WHEN 1 THEN 'Xây dựng hệ thống Forecast dự báo chi tiêu cuối tháng'
      WHEN 2 THEN 'Cấu hình tối ưu hóa thẻ Meta & Cải thiện hiệu suất SEO'
      WHEN 3 THEN 'Tối ưu hóa hình ảnh tải lên và nén ảnh Client-side'
      WHEN 4 THEN 'Đóng gói ứng dụng toàn vẹn với Docker & Docker Compose'
      ELSE 'Viết chi tiết Báo cáo tổng kết dự án môn học (CK)'
    END;
    
    task_desc := 'Nhiệm vụ đang được triển khai thực hiện. Đang chạy kiểm thử cục bộ và hoàn thiện nốt các góc cạnh nhỏ giao diện.';
    
    task_tag := CASE (i % 4)
      WHEN 0 THEN 'AI'
      WHEN 1 THEN 'UI/UX'
      WHEN 2 THEN 'Docker'
      ELSE 'Report'
    END;
    
    task_priority := CASE (i % 3)
      WHEN 0 THEN 'low'
      WHEN 1 THEN 'medium'
      ELSE 'high'
    END;
    
    rand_date := DATE '2026-05-25' + (i * 2);

    INSERT INTO public.tasks (user_id, title, description, status, priority, due_date, tag, created_at)
    VALUES (target_user_id, task_title, task_desc, 'in_progress', task_priority, rand_date, task_tag, DATE '2026-05-20');
  END LOOP;

  -- --- NHIỆM VỤ CẦN THỰC HIỆN (TODO) --- 8 Nhiệm vụ (có 2 nhiệm vụ sắp hết hạn ngày mai/hôm nay)
  -- Hạn chót rơi vào các ngày xung quanh mốc hiện tại (28/05/2026) để kích hoạt thông báo đỏ!
  FOR i IN 1..8 LOOP
    task_title := CASE (i % 6)
      WHEN 0 THEN 'Cấu hình SSL, Tên miền & triển khai Deploy lên VPS'
      WHEN 1 THEN 'Viết cẩm nang hướng dẫn sử dụng phần mềm (User Manual)'
      WHEN 2 THEN 'Kiểm thử toàn diện hiệu năng tải trang bằng Google Lighthouse'
      WHEN 3 THEN 'Cài đặt tự động sao lưu định kỳ cơ sở dữ liệu Supabase'
      WHEN 4 THEN 'Chuẩn bị Slide báo cáo trình bày đồ án cuối kỳ'
      ELSE 'Sửa lỗi giao diện Responsive trên màn hình điện thoại iPhone SE'
    END;
    
    task_desc := 'Công việc chưa bắt đầu. Cần thu xếp thời gian hoàn thành sớm để chuẩn bị thuyết trình đồ án.';
    
    task_tag := CASE (i % 4)
      WHEN 0 THEN 'Deployment'
      WHEN 1 THEN 'Report'
      WHEN 2 THEN 'SEO'
      ELSE 'UI/UX'
    END;
    
    task_priority := CASE (i % 3)
      WHEN 0 THEN 'low'
      WHEN 1 THEN 'medium'
      ELSE 'high'
    END;
    
    -- i=1 -> Hạn chót 28/05 (Đúng hôm nay), i=2 -> Hạn chót 29/05 (Ngày mai). Kích hoạt thông báo nhắc nhở rất sinh động!
    rand_date := DATE '2026-05-28' + (i - 1);

    INSERT INTO public.tasks (user_id, title, description, status, priority, due_date, tag, created_at)
    VALUES (target_user_id, task_title, task_desc, 'todo', task_priority, rand_date, task_tag, DATE '2026-05-22');
  END LOOP;


  -- ========================================================
  -- 6. TẠO CẤU HÌNH BIỂU ĐỒ THEO DÕI MẪU (TRACKED GRAPHS)
  -- Thiết lập tối đa 4 biểu đồ cho người dùng để theo dõi tiến độ các thẻ tag
  -- ========================================================
  INSERT INTO public.tracked_graphs (user_id, tracked_tag, theme_color)
  VALUES (target_user_id, 'Next.js', '#00ff88');

  INSERT INTO public.tracked_graphs (user_id, tracked_tag, theme_color)
  VALUES (target_user_id, 'Supabase', '#00d2d3');

  INSERT INTO public.tracked_graphs (user_id, tracked_tag, theme_color)
  VALUES (target_user_id, 'UI/UX', '#e056fd');

  INSERT INTO public.tracked_graphs (user_id, tracked_tag, theme_color)
  VALUES (target_user_id, 'Report', '#ff9f43');

  RAISE NOTICE 'Hoàn tất! Dữ liệu mẫu cực nhiều và đẹp đã được tạo thành công cho user UUID: %', target_user_id;
END $$;
