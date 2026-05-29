# BÁO CÁO MÔN HỌC
## DỰ ÁN CÔNG NGHỆ CHUYÊN NGÀNH: WYDR
### Ứng dụng tích hợp Quản lý Công việc và Tài chính Cá nhân

---

## 1. TRANG BÌA
**Môn học:** [Điền Tên môn học]
**Lớp:** [Điền Tên lớp]
**Họ tên sinh viên:** [Điền Họ và tên của bạn]
**Mã sinh viên:** [Điền Mã sinh viên của bạn]
**Giảng viên hướng dẫn:** [Điền tên Giảng viên]
**Ngày nộp:** [Điền Ngày nộp báo cáo]

---

## 2. MỤC LỤC
1. Giới thiệu tổng quan
   1.1. Bối cảnh đề tài
   1.2. Mục tiêu dự án
2. Các công nghệ sử dụng
   2.1. Frontend: Next.js & Tailwind CSS
   2.2. Backend: Supabase (BaaS)
   2.3. Môi trường triển khai: Docker & VPS
3. Kiến trúc hệ thống và Cơ sở dữ liệu
   3.1. Sơ đồ luồng hoạt động
   3.2. Thiết kế Cơ sở dữ liệu (ERD)
   3.3. Logic nghiệp vụ tại Database
   3.4. Kịch bản Dữ liệu mẫu (Database Seeding) phục vụ Demo
4. Phân tích chi tiết chức năng và các luồng hoạt động nghiệp vụ
   4.1. Phân hệ Authentication & Quản lý Phiên truy cập
   4.2. Phân hệ Quản lý Tác vụ (Task Lifecycle)
   4.3. Phân hệ Quản lý Tài chính & AI OCR Billing
   4.4. Phân hệ Trực quan hóa dữ liệu & AI Analytics
5. Ứng dụng Trí tuệ Nhân tạo (AI) trong quá trình phát triển
6. Cấu hình Docker và Quy trình Deployment
   6.1. Đóng gói ứng dụng (Containerization)
   6.2. Triển khai lên máy chủ VPS
7. Kết luận, Hạn chế và Hướng phát triển
8. Tài liệu tham khảo

---

## 3. GIỚI THIỆU TỔNG QUAN

### 3.1. Bối cảnh đề tài
Trong kỷ nguyên số, nhịp sống nhanh đòi hỏi con người phải quản lý hiệu quả cả hai nguồn tài nguyên quan trọng nhất: thời gian và tiền bạc. Tuy nhiên, trên thị trường hiện nay, các ứng dụng thường hoạt động riêng lẻ: ứng dụng To-do list chuyên cho công việc và ứng dụng Finance chuyên cho ghi chép thu chi. Việc phải chuyển đổi liên tục giữa nhiều ứng dụng gây ra sự phân mảnh thông tin, khiến người dùng khó có được một bức tranh toàn cảnh về cuộc sống của mình.

### 3.2. Mục tiêu dự án
Dự án **WYDR** ra đời nhằm giải quyết bài toán trên bằng cách xây dựng một nền tảng tích hợp "All-in-one" (Tất cả trong một). Ứng dụng cho phép người dùng:
- Lập kế hoạch, theo dõi tiến độ các công việc hằng ngày.
- Ghi chép chi tiêu, đính kèm hóa đơn chứng từ.
- Trực quan hóa dữ liệu hiệu suất làm việc và tình hình tài chính qua các biểu đồ sinh động.
Bên cạnh đó, dự án được phát triển dựa trên việc áp dụng các tiêu chuẩn công nghệ web hiện đại nhất hiện nay nhằm đảm bảo hiệu năng cao, trải nghiệm người dùng (UX) mượt mà và khả năng mở rộng (scalability) tốt.

---

## 4. CÁC CÔNG NGHỆ SỬ DỤNG

Dự án tuân thủ nghiêm ngặt và áp dụng triệt để các công nghệ được yêu cầu trong đề cương môn học.

### 4.1. Frontend: Next.js (App Router) & Tailwind CSS
- **Next.js 14+ (App Router):** Ứng dụng tận dụng tối đa mô hình App Router mới nhất. Việc phân chia rạch ròi giữa Server Components (để fetch dữ liệu trực tiếp, render HTML tại server giúp tăng tốc trang và cải thiện SEO) và Client Components (xử lý state, sự kiện tương tác người dùng) giúp tối ưu hóa hiệu suất. Tuyệt đối không sử dụng mô hình Pages Router cũ.
- **Server Actions:** Thay vì xây dựng các REST API riêng biệt gây dư thừa mã nguồn, ứng dụng sử dụng Next.js Server Actions để thực thi các tác vụ thay đổi dữ liệu (Mutations) một cách an toàn trực tiếp từ Client gọi hàm lên Server.
- **TypeScript:** Toàn bộ dự án được viết bằng TypeScript với các Type Annotations rõ ràng. Điều này giúp kiểm soát chặt chẽ kiểu dữ liệu trả về từ Supabase, tránh các lỗi Runtime.
- **Tailwind CSS & shadcn/ui:** Hệ thống giao diện được thiết kế theo hướng tiện ích (Utility-first). Các components tái sử dụng (như Button, Dialog, Form) được lấy cảm hứng từ shadcn/ui, mang lại một giao diện người dùng sạch sẽ, chuyên nghiệp, hỗ trợ Responsive hoàn hảo trên cả Mobile và Desktop.

### 4.2. Backend: Supabase (BaaS)
- **Database & Authentication:** Dự án không sử dụng Custom Backend (như Node.js/Express) mà tận dụng hệ sinh thái Supabase. Postgres Database của Supabase cung cấp khả năng lưu trữ mạnh mẽ, an toàn. Hệ thống Supabase Auth xử lý trọn vẹn luồng đăng ký, đăng nhập và quản lý phiên (session) qua JWT.
- **Row Level Security (RLS):** Bảo mật cấp độ dòng của PostgreSQL được kích hoạt cho mọi bảng, đảm bảo nguyên tắc: Người dùng chỉ có thể tương tác với dữ liệu mà họ sở hữu.
- **Supabase Storage:** Tích hợp bộ nhớ lưu trữ đám mây của Supabase để lưu trữ hình ảnh hóa đơn do người dùng tải lên, kết hợp thuật toán nén ảnh ở phía Client để giảm băng thông.

### 4.3. Môi trường triển khai: Docker & VPS
- Đóng gói ứng dụng thông qua **Dockerfile** (sử dụng Multi-stage build để giảm kích thước Image).
- Khởi chạy các dịch vụ thông qua **Docker Compose**.
- Triển khai sản phẩm thực tế lên máy chủ **VPS**, cấu hình tên miền (Domain) và cài đặt chứng chỉ bảo mật **SSL (HTTPS)**.

---

## 5. THIẾT KẾ KIẾN TRÚC VÀ CƠ SỞ DỮ LIỆU

### 5.1. Kiến trúc luồng hoạt động hệ thống (System Architecture)
Hệ thống WYDR được thiết kế theo mô hình Client-Server hiện đại, tận dụng triệt để sức mạnh của Next.js (Server Actions) và Supabase. Sơ đồ xử lý Request (vòng đời của một luồng thao tác dữ liệu) diễn ra như sau:

**Client $\rightarrow$ Middleware (JWT Check) $\rightarrow$ Server Actions $\rightarrow$ Supabase Client**

1. **Client (Trình duyệt):** Nơi khởi tạo các tương tác. Ví dụ: Người dùng bấm nút "Thêm chi tiêu". Form data sẽ được thu thập. Nếu có file ảnh, Client sẽ thực thi nén ảnh (`browser-image-compression`) trước khi gửi đi.
2. **Middleware (JWT Check):** Trước khi request chạm đến logic nghiệp vụ, Next.js Middleware sẽ chặn lại để kiểm tra tính hợp lệ của JWT Token (lưu trong HTTP-only Cookies). Nếu token hết hạn hoặc không tồn tại, Request bị từ chối và điều hướng về trang `/login`.
3. **Server Actions (Next.js Server):** Các hàm bất đồng bộ chạy hoàn toàn trên server. Đây là nơi chứa logic nghiệp vụ chính (như validate dữ liệu, xử lý tag công việc). Nhờ Server Actions, hệ thống không cần lộ API Endpoint ra ngoài, bảo mật tối đa.
4. **Supabase Client:** Server Actions khởi tạo kết nối với Supabase thông qua `@supabase/ssr`, tự động gắn kèm thông tin định danh của người dùng (User Session) vào Header. Cơ sở dữ liệu PostgreSQL của Supabase tiếp nhận, kiểm tra qua rào chắn RLS (Row Level Security) và thực thi câu truy vấn.

### 5.2. Chuẩn hóa và thiết kế Cơ sở dữ liệu (ERD)
Dữ liệu của dự án được chuẩn hóa (Database Normalization) nhằm giảm thiểu dư thừa và đảm bảo tính nhất quán. Các bảng được liên kết với nhau qua khóa ngoại (Foreign Keys).

- **Bảng `auth.users`:** Do Supabase quản lý nội bộ. Chịu trách nhiệm lưu trữ định danh hệ thống (Email, mã băm mật khẩu, thông tin metadata của tài khoản). Mọi bảng khác đều có khóa ngoại (`user_id`) tham chiếu đến bảng này.
- **Bảng `public.categories`:** Dùng để chuẩn hóa danh mục chi tiêu (thay vì lưu dạng text thô). 
  - Lưu trữ: Tên danh mục, màu sắc (Hex code), và Icon.
  - Ràng buộc: Thiết lập **Unique Indexing** trên tổ hợp `(user_id, name)` để đảm bảo một người dùng không thể tạo 2 danh mục trùng tên.
- **Bảng `public.expenses`:** Quản lý lịch sử giao dịch.
  - Liên kết với `categories` thông qua `category_id` (Khóa ngoại).
  - Lưu trữ số tiền (`amount`), mô tả, và đặc biệt là đường dẫn đến minh chứng hóa đơn (nếu có) được lưu trên Supabase Storage.
- **Bảng `public.tasks`:** Quản lý vòng đời công việc hằng ngày.
  - Lưu trữ tiêu đề, mô tả, nhãn (Tag phân loại) và trạng thái công việc (`status`).
  - Tracking thời gian: Sử dụng trường `completed_at` để lưu chính xác thời điểm người dùng chuyển trạng thái công việc sang "Hoàn thành" (Done).
- **Bảng `public.tracked_graphs`:** Lưu trữ cấu hình cá nhân hóa của biểu đồ thống kê.
  - Người dùng có thể tự định nghĩa biểu đồ theo dõi riêng biệt dựa trên các tag (ví dụ: Biểu đồ riêng cho tag "Công việc", màu "Xanh").

### 5.3. Logic nghiệp vụ tại Database
Thay vì xử lý toàn bộ logic ở tầng Backend (Next.js), dự án đẩy mạnh việc xử lý một phần logic ngay tại cấp độ cơ sở dữ liệu (Database-level) nhằm bảo toàn tính toàn vẹn dữ liệu (Data Integrity) một cách tuyệt đối, kể cả khi Server có lỗi.

**Triển khai PostgreSQL Trigger (`check_max_tracked_graphs`):**
- **Vấn đề:** Bảng `tracked_graphs` cho phép người dùng tạo biểu đồ tùy chỉnh, nhưng cần giới hạn tối đa 4 biểu đồ mỗi người để tránh lạm dụng tài nguyên UI và Server.
- **Giải pháp:** Một Trigger (hàm kích hoạt) được viết bằng PL/pgSQL chạy ngầm trong Supabase. Khi có lệnh `INSERT` biểu đồ mới, hàm sẽ đếm số lượng biểu đồ hiện có của `user_id` đó.
- **Kết quả:** Nếu số lượng $\ge$ 4, Database sẽ lập tức chối từ lệnh `INSERT` và ném ra một ngoại lệ (`RAISE EXCEPTION`), chặn đứng mọi thao tác từ bất kỳ API client nào.

### 5.4. Kịch bản Dữ liệu mẫu (Database Seeding) phục vụ Demo
Để phục vụ công tác báo cáo và demo dự án đạt hiệu quả thị giác cao nhất, một kịch bản dữ liệu mẫu (Seeding) đồ sộ đã được thiết kế và triển khai thông qua thủ tục PL/pgSQL độc lập (`supabase/seed_demo_data.sql`).

**Cơ chế hoạt động của Script Seeding:**
1. **Định danh thông minh:** Script tự động truy vấn tìm ra người dùng đã đăng ký tài khoản gần đây nhất trong bảng `auth.users` để làm chủ sở hữu dữ liệu mẫu.
2. **Khởi tạo danh mục:** Thực thi hàm `seed_default_categories` để đảm bảo hệ thống danh mục chuẩn hóa (Food & Drink, Bills, Education...) được tạo đầy đủ cho tài khoản này và thu hồi chính xác các UUID của danh mục đó để gắn làm Khóa ngoại.
3. **Dữ liệu Chi tiêu (Expenses) đồ sộ (~90+ giao dịch):**
   - **Tháng 4/2026 (Tháng trước):** Phân bổ khoảng 35 giao dịch tiêu dùng ổn định (thuê nhà, ăn trưa, xăng xe) với tổng số tiền vừa phải nhằm làm mốc so sánh.
   - **Tháng 5/2026 (Tháng này):** Phân bổ hơn 55 giao dịch sinh hoạt, trong đó cố tình đưa vào các biến số tài chính lớn (đóng học phí lập trình chuyên sâu, hóa đơn điện tăng vọt do nắng nóng) cùng các giao dịch mua sắm siêu thị giả lập được quét bằng **AI OCR** có lưu vết chỉ số độ tin cậy `ai_confidence` từ 89% - 98%.
   - Luồng chênh lệch chi tiêu này nhằm mục đích kích hoạt tối đa các cảnh báo thông minh của động cơ phân tích **AI Analytics & Forecasting** (Cảnh báo chi tiêu tăng tốc `velocityChange`, phát hiện đột biến ngày `daily-spike`, dự báo vượt chi cuối tháng...).
4. **Dữ liệu Tác vụ (Tasks) phong phú (~30 nhiệm vụ):**
   - Phân bổ trải đều giữa 3 trạng thái của Kanban Board: **Cần làm (Todo)**, **Đang làm (In Progress)**, và **Đã xong (Done)**.
   - Các task có gán các thẻ tag chuyên nghiệp (`Next.js`, `Supabase`, `UI/UX`, `Docker`, `SEO`...).
   - Đặc biệt, gán các mốc thời hạn (`due_date`) sát nút với thời điểm hiện tại của demo để kích hoạt hoàn hảo bảng thông báo **Sắp đến hạn (Due Soon)** trên Dashboard.
5. **Cấu hình biểu đồ đóng góp (Tracked Graphs):**
   - Thiết lập cấu hình theo dõi 4 thẻ tag chủ lực (`Next.js`, `Supabase`, `UI/UX`, `Report`) tương ứng với màu sắc chủ đề tương ứng trên Dashboard chính.

---

## 6. PHÂN TÍCH CHI TIẾT CHỨC NĂNG VÀ CÁC LUỒNG HOẠT ĐỘNG NGHIỆP VỤ (BUSINESS FLOWS)

Để làm rõ cách thức vận hành thực tế của ứng dụng WYDR, chương này mô tả chi tiết tất cả các phân hệ chức năng cốt lõi cùng các luồng hoạt động nghiệp vụ (Business Flows) tương ứng mà người dùng trải nghiệm.

### 6.1. Phân hệ Authentication & Quản lý Phiên truy cập

#### A. Các chức năng chi tiết
- **Đăng ký tài khoản mới (Sign Up):** Người dùng đăng ký bằng email và mật khẩu. Tự động mã hóa thông tin mật khẩu tại tầng cơ sở dữ liệu của Supabase Auth.
- **Đăng nhập hệ thống (Sign In):** Xác thực người dùng thông qua so khớp email và mã băm mật khẩu. Hệ thống trả về mã Access Token (JWT) và Refresh Token.
- **Đăng xuất (Sign Out):** Thu hồi phiên đăng nhập hiện tại trên server và xóa bỏ toàn bộ cookie lưu vết ở phía trình duyệt client.
- **Đồng bộ hóa Profile người dùng:** Sau khi đăng ký thành công, Trigger `handle_new_user` tại Database sẽ tự động chèn thông tin tài khoản sang bảng `public.profiles` để hiển thị ảnh đại diện và tên người dùng, đồng thời tự động kích hoạt hàm `seed_default_categories` nạp sẵn 12 danh mục chi tiêu mặc định.

#### B. Sơ đồ Luồng hoạt động Nghiệp vụ (Auth & Session Flow)
```mermaid
sequenceDiagram
    actor User as Người dùng
    participant UI as Giao diện Frontend (Next.js)
    participant MW as Middleware (Auth Check)
    participant SA as Server Actions / Auth API
    participant SB as Supabase Auth (BaaS)

    User->>UI: Nhập email/mật khẩu & bấm Đăng nhập
    UI->>SA: Gửi FormData (Email, Password)
    SA->>SB: Gọi API xác thực thông tin
    SB-->>SA: Trả về Session JWT Token
    SA->>SA: Lưu JWT Token vào HTTP-Only Cookie
    SA-->>UI: Redirect chuyển hướng sang "/dashboard"
    Note over UI, MW: Mọi request chuyển trang sau đó
    UI->>MW: Gửi request truy cập trang bảo mật
    MW->>MW: Giải mã & Kiểm tra tính hợp lệ JWT trong Cookie
    alt JWT hợp lệ
        MW-->>UI: Cho phép hiển thị nội dung trang
    else JWT hết hạn / không hợp lệ
        MW-->>UI: Từ chối truy cập & Chuyển hướng về "/login"
    end
```

---

### 6.2. Phân hệ Quản lý Tác vụ (Task Lifecycle Management)

#### A. Các chức năng chi tiết
- **Kanban Board Trực quan:** Chia các tác vụ làm 3 cột trạng thái chuẩn: *Cần làm (Todo)*, *Đang làm (In Progress)*, và *Đã xong (Done)*. Hỗ trợ thao tác cập nhật trạng thái nhanh chóng.
- **Tạo mới & Điều chỉnh Tác vụ:** Người dùng điền tiêu đề (tối đa 200 ký tự), mô tả chi tiết, độ ưu tiên (`low`, `medium`, `high`), ngày hạn chót (`due_date`) và gắn các nhãn tag (`Next.js`, `Supabase`...) để phân loại.
- **Tự động Ghi vết thời gian hoàn thành (Completed At):** Khi người dùng chuyển trạng thái công việc sang `done`, cơ chế trigger phía database `handle_task_completion` tự động điền mốc thời gian thực hiện hoàn thành vào cột `completed_at`. Nếu chuyển ngược lại trạng thái chưa xong, cột này sẽ tự động được xóa đi (`null`).
- **Thông báo Nhắc nhở Sắp đến hạn (Due Soon Notifications):** Dashboard tự động lọc ra các công việc có trạng thái là `todo` hoặc `in_progress` có `due_date` trùng khớp với hôm nay hoặc ngày mai để kích hoạt cảnh báo đỏ trên UI, giúp người dùng không bao giờ bị trễ hạn.

#### B. Sơ đồ Luồng hoạt động Nghiệp vụ (Task Lifecycle Flow)
```mermaid
graph TD
    A([Tạo Tác vụ mới]) -->|Mặc định trạng thái: todo| B[Cần làm - Todo]
    B -->|Bắt đầu thực hiện| C[Đang làm - In Progress]
    C -->|Hoàn thành công việc| D[Đã xong - Done]
    B -->|Hoàn thành ngay| D
    
    subgraph Database Trigger Level
        D -->|Database Trigger tự kích hoạt| E[Ghi nhận completed_at = now()]
        C -->|Chuyển ngược lại trạng thái| F[Xóa hoàn toàn completed_at = null]
        B -->|Chuyển ngược lại trạng thái| F
    end

    subgraph Notification Engine
        B -->|Kiểm tra due_date sát nút| G{Đến hạn hôm nay / ngày mai?}
        C -->|Kiểm tra due_date sát nút| G
        G -->|Đúng| H[Kích hoạt thông báo Nhắc nhở đỏ trên Dashboard]
        G -->|Sai| I[Hiển thị bình thường không cảnh báo]
    end
```

---

### 6.3. Phân hệ Quản lý Tài chính (Expenses & AI OCR Billing)

#### A. Các chức năng chi tiết
- **Ghi chép giao dịch chi tiêu:** Người dùng nhập số tiền (`amount`), chọn danh mục liên kết, mô tả và ngày giao dịch.
- **Chuẩn hóa danh mục (Categories):** Chi tiêu không lưu text thô mà được liên kết động với bảng `categories` thông qua khóa ngoại `category_id`.
- **Nén ảnh hóa đơn phía Trình duyệt (Client-side Compression):** Tải lên tệp ảnh hóa đơn minh chứng. Trước khi gửi lên máy chủ để đẩy lên Supabase Storage, trình duyệt sử dụng thư viện `browser-image-compression` để tự động nén kích thước file xuống dưới 500KB nhằm tiết kiệm băng thông và tài nguyên lưu trữ đám mây.
- **Tự động quét hóa đơn thông minh bằng AI OCR:** Người dùng chỉ cần chụp hóa đơn, hệ thống gửi ảnh đến API trung gian, AI tự động bóc tách thông tin số tiền, ngày tháng, danh mục dự kiến và hiển thị đề xuất điền form tự động với độ tin cậy của mô hình (`ai_confidence`).

#### B. Sơ đồ Luồng hoạt động Nghiệp vụ (Expense & AI OCR Upload Flow)
```mermaid
sequenceDiagram
    actor User as Người dùng
    participant UI as Giao diện Frontend (Client)
    participant COMP as Nén Ảnh (Image Compressor)
    participant API as Server Action / API Route
    participant AI as AI Vision Engine (OCR)
    participant ST as Supabase Storage
    participant DB as Postgres Database

    User->>UI: Chọn ảnh hóa đơn chi tiêu & bấm tải lên
    UI->>COMP: Truyền file ảnh gốc nặng (>5MB)
    COMP->>COMP: Thực thi nén ảnh xuống dưới 500KB
    COMP-->>UI: Trả về file ảnh đã tối ưu hóa dung lượng
    UI->>API: Gửi file ảnh nén đến API Quét Hóa Đơn
    API->>AI: Gửi ảnh yêu cầu bóc tách thông tin
    AI-->>API: Trả về cấu trúc JSON (Số tiền, Ngày, Nội dung, Độ tin cậy)
    API->>ST: Upload file ảnh đã nén vào bucket "expense-images"
    ST-->>API: Trả về URL công khai của ảnh hóa đơn
    API-->>UI: Điền sẵn thông tin bóc tách & URL ảnh lên form
    User->>UI: Kiểm tra lại thông tin & bấm Xác nhận lưu
    UI->>API: Gọi Server Action "createExpense"
    API->>DB: Thực hiện INSERT bản ghi kèm category_id & ai_confidence
    DB-->>UI: Đồng bộ dữ liệu mới & Tải lại biểu đồ thống kê
```

---

### 6.4. Phân hệ Trực quan hóa dữ liệu & Phân tích AI Analytics

#### A. Các chức năng chi tiết
- **Biểu đồ tài chính tổng quan (Recharts):** 
  - Biểu đồ tròn (Pie/Doughnut Chart) hiển thị tỷ trọng phần trăm chi tiêu phân bổ theo các nhóm danh mục.
  - Biểu đồ cột (Bar Chart) hoặc biểu đồ đường (Line Chart) thống kê biến động dòng tiền tiêu dùng hàng ngày trong tháng.
- **Động cơ phân tích AI Insights & Forecasting:** 
  - Động cơ chạy độc lập tại server Next.js. Thực hiện truy xuất toàn bộ lịch sử chi tiêu của người dùng trong tháng trước và tháng hiện tại để chạy mô hình hồi quy tuyến tính.
  - Dự đoán chi tiêu cuối tháng (`projectedTotal`) dựa trên tỷ lệ tiêu dùng bình quan hàng ngày và độ dốc (slope) hướng chi tiêu.
  - Phát hiện các đột biến chi tiêu ngày (`daily-spike`) khi chi tiêu trong ngày vượt quá 200% so với mức trung bình ngày của cả tháng.
  - Tính toán tốc độ chi tiêu (`Spending Velocity Change`) so với tháng trước để cảnh báo người dùng đang kiểm soát tài chính tốt hay tiêu dùng quá tay.
- **Biểu đồ đóng góp tag tùy chỉnh (Tracked Graphs):** Người dùng thiết lập tối đa 4 tag công việc yêu thích. Dashboard sẽ hiển thị 4 biểu đồ phân tích tần suất hoạt động (Contribution Grid) riêng biệt cho từng tag giúp theo dõi sát sao hiệu suất.

#### B. Sơ đồ Luồng hoạt động Nghiệp vụ (AI Forecasting Flow)
```mermaid
graph TD
    A[Người dùng truy cập trang Phân tích - Analytics] --> B[Server Action truy vấn lịch sử chi tiêu của User]
    B --> C[Lọc dữ liệu chi tiêu tháng hiện tại và tháng trước]
    
    subgraph Thuật toán AI Analytics Engine
        C --> D[Tính tổng chi tiêu hiện tại - currentTotal]
        C --> E[Tính chi tiêu trung bình ngày - velocity]
        C --> F[Tính tốc độ chi tiêu so với tháng trước - velocityChange]
        C --> G[Áp dụng thuật toán Hồi quy tuyến tính Linear Regression]
        G --> H[Dự báo tổng chi tiêu cuối tháng - projectedTotal]
        C --> I[Tìm kiếm các ngày chi tiêu đột biến > 200%]
    end
    
    D --> J[Đồng bộ dữ liệu và hiển thị lên UI]
    H --> J
    F --> K{Tốc độ tăng > 20%?}
    K -->|Đúng| L[Hiển thị Cảnh báo Đỏ: Tiêu dùng vượt ngưỡng]
    K -->|Sai| M[Hiển thị trạng thái: Tiêu dùng An toàn / Đúng kế hoạch]
    I -->|Có| N[Hiển thị Cảnh báo Spike: Chi tiêu tăng vọt trong ngày]
    J --> O[Vẽ biểu đồ xu hướng chi tiêu thực tế song song với đường Dự báo]
end

---

## 7. ỨNG DỤNG TRÍ TUỆ NHÂN TẠO (AI) TRONG PHÁT TRIỂN

Dự án áp dụng chặt chẽ các công cụ AI (GitHub Copilot / Gemini / Antigravity CLI) như một người hỗ trợ lập trình (Pair-programming Assistant), giúp xử lý các thuật toán phức tạp, sinh mã boilerplate và thiết kế cấu trúc CSDL chuẩn.

**Bảng phụ lục: Trích xuất các prompt tiêu biểu trong quá trình phát triển**

| # | Prompt đã thực hiện | Mục đích & Giải thích | Kết quả đạt được |
| :--- | :--- | :--- | :--- |
| **1** | *"Hãy viết câu lệnh SQL Supabase để tạo bảng categories độc lập, thiết lập các Role Level Security (RLS) policies, và tạo Foreign Key liên kết với bảng expenses cũ."* | Chuyển đổi dữ liệu từ dạng text thông thường sang chuẩn hóa 3NF có quan hệ (Database Normalization). | AI cung cấp file SQL Migration hoàn chỉnh. Giảm rủi ro sai sót trong việc tạo các Foreign Keys và các Index tự động. |
| **2** | *"Viết một đoạn script xử lý nén ảnh tại Client-side cho dự án Next.js bằng thư viện browser-image-compression, yêu cầu dung lượng ảnh nén xuống dưới 500KB trước khi submit form."* | Giải quyết bài toán tốn bộ nhớ server do người dùng upload ảnh dung lượng quá lớn (VD: Ảnh chụp từ iPhone 5-10MB). | Xây dựng thành công `src/lib/image-compression.ts`, tích hợp trơn tru vào DataTransfer API của input file form, giúp giảm >80% dung lượng file ảnh. |
| **3** | *"Làm cách nào để chuyển đổi CategoriesContext từ Client Component (sử dụng useEffect để fetch dữ liệu) sang việc dùng Server Actions để lấy dữ liệu ngay trên Server trong file layout.tsx?"* | Khắc phục tình trạng "Waterfall fetching" gây chậm tốc độ tải trang, tận dụng sức mạnh SSR của Next.js App Router. | Code được refactor chuẩn xác: Dữ liệu được fetch bằng thư viện `@supabase/ssr` trên server và truyền xuống React Context dưới dạng initialProps, loại bỏ hoàn toàn UI Loading thừa thãi. |
| **4** | *"Hãy viết một PostgreSQL Trigger (Before Insert) để giới hạn một user chỉ được phép tạo tối đa 4 bản ghi trong bảng tracked_graphs."* | Đây là bài toán Data Integrity, cần khóa điều kiện giới hạn tài nguyên trực tiếp ở cấp độ Database chứ không nên chỉ tin tưởng vào chặn phía Frontend hay Backend API. | Trigger được tạo và gán vào DB thành công. Nếu Server gửi lệnh insert biểu đồ thứ 5, Supabase Database sẽ trực tiếp chối từ (RAISE EXCEPTION). |
| **5** | *"Tạo cấu hình Dockerfile multi-stage build cho dự án Next.js 14. Mục tiêu là tối ưu hóa dung lượng image để dễ dàng deploy lên VPS RAM 1GB."* | Phục vụ yêu cầu Containerization của đề bài, cần image nhẹ để triển khai ổn định trên server yếu. | AI tạo Dockerfile tận dụng chế độ `standalone` build của Next.js, loại bỏ thư mục `node_modules` khổng lồ, Image production chỉ còn vài chục MB so với >1GB nguyên bản. |

---

## 8. CẤU HÌNH DOCKER VÀ QUY TRÌNH DEPLOYMENT

### 8.1. Đóng gói ứng dụng (Containerization)
Dự án được container hóa bằng `Dockerfile` sử dụng kỹ thuật **Multi-stage build**:
1. **Stage 1 (deps):** Sử dụng node:alpine, cài đặt các dependencies (dựa trên package-lock.json).
2. **Stage 2 (builder):** Tiến hành build mã nguồn (chạy lệnh `next build`). Nhờ cấu hình `output: "standalone"` trong `next.config.js`, Next.js chỉ trích xuất các file thực sự cần thiết.
3. **Stage 3 (runner):** Copy thư mục `.next/standalone` và `public` sang một image siêu nhẹ mới. Chạy ứng dụng bằng câu lệnh `node server.js`.

File `docker-compose.yml` định nghĩa service `web`, ánh xạ port 3000 ra môi trường máy chủ và cấu hình biến môi trường (`.env.local`) trỏ tới Supabase.

### 8.2. Triển khai lên máy chủ VPS (Deployment)
Quy trình đưa sản phẩm lên môi trường Internet thực tế:
1. **Chuẩn bị Server:** Thuê VPS (Ubuntu), cài đặt Git, Docker và Docker Compose.
2. **Cloning & Build:** Clone repository GitHub dự án về VPS. Tạo file `.env.local` chứa các key kết nối đến Supabase (URL, Anon Key, Service Role Key).
3. **Run Services:** Thực thi lệnh `docker compose up -d --build`. Ứng dụng web sẽ chạy ngầm ở cổng 3000 trên VPS.
4. **Reverse Proxy & SSL:**
   - Cài đặt Nginx làm Reverse Proxy để chuyển hướng lưu lượng từ cổng 80 (HTTP) và 443 (HTTPS) vào ứng dụng ở cổng 3000.
   - Gán Tên miền (Domain) vào IP của VPS.
   - Sử dụng **Certbot (Let's Encrypt)** chạy lệnh tự động sinh chứng chỉ bảo mật SSL, mã hóa lưu lượng mạng, giúp trang web đạt chuẩn HTTPS và có biểu tượng ổ khóa an toàn trên trình duyệt.

---

## 9. KẾT LUẬN, HẠN CHẾ VÀ HƯỚNG PHÁT TRIỂN

### 9.1. Kết luận
Dự án **WYDR** đã hoàn thành toàn diện và vượt mức các yêu cầu kỹ thuật tối thiểu của đề tài môn học. Sản phẩm chứng minh được việc áp dụng mượt mà các xu hướng lập trình hiện đại: từ Next.js App Router (SSR, Server Actions), cơ sở dữ liệu thời gian thực trên Cloud (Supabase), giao diện linh hoạt (Tailwind CSS) cho đến quy trình đóng gói, triển khai hạ tầng chuyên nghiệp (Docker, VPS).

### 9.2. Hạn chế còn tồn đọng
- **Thiếu tính năng tương tác xã hội:** Dự án hiện tại tập trung quản lý cá nhân, chưa có khả năng chia sẻ tiến độ công việc hoặc sổ thu chi với người khác (Ví dụ: vợ chồng dùng chung một quỹ chi tiêu).
- **Trải nghiệm offline:** Ứng dụng vẫn phụ thuộc hoàn toàn vào kết nối mạng tới Supabase, chưa tích hợp Service Workers để thao tác khi mất mạng (PWA Offline First).
- **Quy trình Deploy thủ công:** Hiện tại việc cập nhật source code lên VPS vẫn phải SSH vào server và gõ lệnh git pull/docker build thủ công, gây rủi ro downtime cục bộ.

### 9.3. Hướng phát triển trong tương lai
- **Phát triển CI/CD Pipeline:** Xây dựng luồng GitHub Actions để tự động hóa quá trình test và deploy lên VPS mỗi khi có commit mới gộp vào nhánh main.
- **Nhắc nhở tự động:** Triển khai tính năng Cron Job kết hợp Web Push Notifications để gửi thông báo nhắc việc hoặc cảnh báo khi người dùng tiêu vượt định mức tài chính cho phép.
- **Mở rộng giao diện:** Tối ưu hóa toàn diện cho Dark Mode và cung cấp tính năng xuất báo cáo Excel/PDF cho mục đích cá nhân.

---

## 10. TÀI LIỆU THAM KHẢO
1. **Next.js Documentation:** https://nextjs.org/docs (Tài liệu về App Router, Server Actions, Fetching).
2. **Supabase Documentation:** https://supabase.com/docs (Tài liệu về Auth, Storage, RLS Postgres).
3. **Tailwind CSS & shadcn/ui:** https://tailwindcss.com/docs, https://ui.shadcn.com/.
4. **Docker Documentation:** https://docs.docker.com/ (Tài liệu Multi-stage build và Docker Compose).
5. **browser-image-compression:** https://github.com/Donaldcwl/browser-image-compression.
6. **Let's Encrypt / Certbot:** Hướng dẫn cấu hình SSL Nginx trên Ubuntu.
