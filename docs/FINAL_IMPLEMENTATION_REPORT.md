# BÁO CÁO TRIỂN KHAI HOÀN THIỆN WEBSITE RE:GLASS

> **Ngày hoàn thiện:** 02/12/2026  
> **Ứng dụng:** `reglass-app/` (Next.js 16.4.6 · React 19.2.9 · TypeScript strict · Payload CMS 3.94.2 · Tailwind CSS 4 · shadcn/ui · libSQL/Turso)  
> **Trạng thái tổng thể:** Đã hoàn thiện toàn bộ website công khai, luồng nghiệp vụ kết nối backend thật, bộ ảnh AI gốc, tùy biến Payload Admin CMS với KPI dữ liệu thực, kiểm thử tự động & production build.

---

## 1. Các trang công khai đã hoàn thiện

| Trang | Đường dẫn | Tích hợp dữ liệu & điểm nổi bật |
|---|---|---|
| **Trang chủ** | `/` | Bố cục *Bold Sustainable Editorial*: dải thông báo đổi chai, Hero nền Forest bất đối xứng (ảnh AI riêng desktop/mobile), trục vòng đời chai 3 bước (`01–03`), gói workshop từ Payload CMS, khối giới thiệu chương trình Đổi chai, sản phẩm thủ công từ CMS, quy trình 4 bước, FAQ accordion và CTA chốt trang. |
| **Giới thiệu** | `/gioi-thieu` | Câu chuyện thương hiệu RE:GLASS (`RECYCLE • RECREATE • RECONNECT`), ảnh chất liệu thủy tinh ánh sáng tự nhiên, 3 trụ cột giá trị, cam kết minh bạch (không bịa số liệu tác động) và hỗ trợ hiển thị thêm khối nội dung từ Payload `pages` (slug `gioi-thieu`). |
| **Danh sách Workshop** | `/workshop` | Đọc trực tiếp gói hoạt động từ CMS (`Basic 79.000đ`, `Flower 119.000đ` — Gói chủ lực, `Premium 159.000đ`), bảng so sánh quyền lợi, và danh sách buổi workshop sắp mở kèm số chỗ còn lại theo thời gian thực (có trạng thái trống rõ ràng khi chưa mở lịch). |
| **Chi tiết Workshop** | `/workshop/[slug]` | Thông tin chi tiết từng gói, danh sách vật liệu bao gồm, mô tả Lexical an toàn (`RichText`), ước tính mức giá sau ưu đãi đổi chai, lịch các buổi mở riêng của gói và gợi ý các gói khác. |
| **Đổi chai nhận ưu đãi** | `/doi-chai` (chuyển hướng từ `/doi-chai-nhan-uu-dai`) | Đáp ứng đầy đủ §4–§8 `REGLASS_Doi_Chai_Uu_Dai.md`: Hero chiến dịch, 2 hình thức tham gia, quy trình 5 bước, bảng tiêu chuẩn Tiếp nhận / Không tiếp nhận (icon + chữ), bảng ưu đãi 0–30.000đ (bảng semantic desktop / danh sách nhãn rõ mobile), **máy tính ưu đãi tương tác**, hướng dẫn mã giảm giá 4 bước + ví dụ (`RG-DEMO-3` ghi chú rõ minh họa), 8 câu FAQ accordion và CTA cuối. |
| **Bộ sưu tập Sản phẩm** | `/san-pham` | Kết nối thật collection `products` từ Payload CMS; có bộ lọc danh mục (thanh lọc desktop / ngăn kéo `Sheet` mobile) và nút xóa lọc. Khi chưa có sản phẩm bán lẻ bật `isActive` trong CMS, hiển thị 4 mẫu thiết kế minh họa ý tưởng kèm ghi chú trung thực (không giả lập tồn kho hay giỏ hàng/thanh toán). |
| **Chi tiết Sản phẩm** | `/san-pham/[slug]` | Ảnh 4:5, giá `formatVND`, trạng thái tồn kho thật từ CMS, hướng dẫn bảo quản và hướng dẫn liên hệ đặt làm (không giả lập checkout online). |
| **Đăng ký Workshop** | `/dang-ky` | Form kết nối thật `GET /api/public/workshops/:id/sessions`, `POST /api/public/vouchers/validate`, `POST /api/public/bookings`; tóm tắt đơn sticky trên desktop / inline trên mobile; lưu giữ dữ liệu khi có lỗi. |
| **Xác nhận đăng ký** | `/dang-ky/xac-nhan` | Hiển thị mã đơn `RGB-...`, nút sao chép mã, tổng tiền và chi tiết do máy chủ xác nhận (`sessionStorage`, không để lộ PII qua URL hay truy vấn công khai). |
| **Liên hệ** | `/lien-he` | Đọc từ global `site-settings`; mọi thông tin chưa có cờ `verified: true` hiển thị minh bạch `"Đang cập nhật"`, tuyệt đối không bịa địa chỉ/hotline/mạng xã hội. |
| **Trang 404 & Hệ thống** | `/not-found`, `/robots.txt`, `/sitemap.xml`, `/foundation` | Trang 404 tiếng Việt thân thiện, sitemap tự động gồm cả slug CMS, robots chặn index `/admin`, `/api`, `/foundation`, `/dang-ky/xac-nhan`. |

---

## 2. Chức năng nghiệp vụ đã hoàn thiện & xác minh

- **Đặt lịch workshop end-to-end thật:** Tải danh sách buổi mở trực tiếp theo gói, kiểm tra sức chứa còn lại, xác thực dữ liệu phía client và máy chủ (Zod `.strict()` từ chối mọi trường giá gửi từ trình duyệt), chống gửi trùng bằng `idempotencyKey` UUID tái sử dụng khi thử lại lỗi mạng, trường bẫy spam `website` ẩn, thông báo quyền riêng tư trước khi gửi.
- **Kiểm tra & áp dụng mã ưu đãi đổi chai (đủ 7 trạng thái):** Chưa nhập mã · Đang kiểm tra · Hợp lệ (hiện mức giảm từ máy chủ) · Không hợp lệ / không đúng SĐT (kể cả mã minh họa `RG-DEMO-3` bị từ chối thật) · Đã sử dụng · Hết hạn · Lỗi kết nối có nút thử lại.
- **Máy tính ưu đãi đổi chai (`DiscountCalculator`):** Dùng chung hàm `estimateQuote` từ `src/lib/pricing.ts` với backend; mặc định `Flower / 1 người / 0 chai`, tự động đưa mức giảm về `0đ` khi chọn `"Không mang chai"`, từ chối số âm/số lẻ/NaN, gắn nhãn rõ **"Giá tạm tính"** cùng `aria-live="polite"`, truyền `goi / soNguoi / soChai` sang `/dang-ky` không mang dữ liệu cá nhân.
- **Tối ưu bảo mật & dữ liệu:** Giữ nguyên toàn bộ RBAC, Payload Auth, atomic SQL (`src/services/sql.ts`), không dùng `dangerouslySetInnerHTML`, không hạ quyền truy cập Local API (`overrideAccess: false` cho mọi truy vấn khách công khai và dashboard theo người dùng).

---

## 3. Tài nguyên hình ảnh đã tạo & tích hợp

Theo dõi đầy đủ trong `docs/IMAGE_MANIFEST.md` (21 mục ảnh — **0 ảnh stock, 0 Unsplash/Pexels, 0 hotlink, 0 ảnh từ IWAS**):

- **11 ảnh AI gốc độc lập** đã được sinh bằng công cụ sinh ảnh gốc (`gemini-3.1-flash-image`), kiểm định trực quan từng ảnh và tối ưu WebP + AVIF bằng Sharp (nhẹ hơn ngân sách 120–250KB rất nhiều):
  - `home-hero-bottles-bouquet` (1365×768 · WebP 37KB / AVIF 24KB)
  - `home-hero-bottles-bouquet-m` (896×1120 · WebP 47KB / AVIF 30KB)
  - `workshop-card-basic` (896×1120 · WebP 39KB / AVIF 27KB)
  - `workshop-card-flower` (896×1120 · WebP 82KB / AVIF 51KB)
  - `workshop-card-premium` (896×1120 · WebP 77KB / AVIF 47KB)
  - `workshop-scene-table` (1264×843 · WebP 134KB / AVIF 81KB)
  - `doi-chai-hero` (1365×768 · WebP 66KB / AVIF 43KB)
  - `doi-chai-hero-m` (896×1120 · WebP 52KB / AVIF 34KB)
  - `products-vase-olive` (896×1120 · WebP 31KB / AVIF 20KB)
  - `products-gift-set` (896×1120 · WebP 49KB / AVIF 30KB)
  - `about-hero-material` (1365×768 · WebP 67KB / AVIF 45KB)
- **5 ảnh trọng tâm** (Hero desktop/mobile + 3 gói workshop) đã được nhập vào **Payload Media Library** (`scripts/import-media.ts`) với đầy đủ siêu dữ liệu nguồn gốc (`aiGenerated: true`, `approvalStatus: 'pending'`) và liên kết vào 3 gói workshop + global `homepage` trong DB cục bộ (`scripts/link-media.ts`).
- **10 ảnh phụ trợ & Open Graph** (`og-default` 1200×630 JPEG 50KB + 9 khung chi tiết cho vòng đời chai, các bước đổi chai, 2 thẻ sản phẩm và góc xưởng) được trích xuất có chủ đích bằng Sharp từ chính 11 tệp ảnh AI gốc RE:GLASS (`scripts/prepare-asset.mjs`, `scripts/derive-editorial-crops.mjs`) do hạn mức máy chủ sinh ảnh chạm ngưỡng `429 RESOURCE_EXHAUSTED` (ghi nhận minh bạch ở Mục 12 và `docs/IMAGE_MANIFEST.md`).

---

## 4. Quyết định thiết kế

- **Cảm hứng từ IWAS (`https://iwasproducts.com/en-us`), bản sắc 100% RE:GLASS:** Áp dụng nhịp khối màu tương phản đậm–sáng (`Forest #203D2B` ↔ `Cream #F5F1E8` ↔ `Olive #CBD5A5`), typography cỡ lớn kết hợp nhấn nghiêng `Playfair Display` tinh tế cho cụm từ giàu cảm xúc (*"nở hoa"*, *"vòng đời mới"*), trục kể chuyện đánh số `01–03`, và bố cục split bất đối xứng không lạm dụng đổ bóng/thẻ bo tròn kiểu SaaS.
- **Khắc phục nhược điểm của trang tham khảo:** Không dùng widget nổi che nút CTA trên mobile; tuyệt đối trung thực — không tạo số liệu môi trường hay đánh giá khách hàng giả.
- **Khóa chặt 5 mã màu thương hiệu:** Forest `#203D2B`, Olive `#CBD5A5`, Cream `#F5F1E8`, Amber `#C18B4D`, Ink `#20201E` qua biến CSS trong `src/app/(frontend)/globals.css`. Chuyển quy tắc chữ nền tối sang `@layer base` để các nút CTA nền Cream trên nền Forest luôn giữ độ tương phản 10.56:1.

---

## 5. Trạng thái tích hợp Payload CMS & Admin

- Bảo toàn toàn bộ 14 collection, 4 global, RBAC 4 vai trò (`super-admin`, `manager`, `staff`, `content-editor`), xuất CSV có lọc và nút cấp voucher đổi chai.
- **Tùy biến giao diện & KPI thực (`src/payload.config.ts`, `src/app/(payload)/custom.scss`):**
  - Logo `AdminLogo` và biểu tượng `AdminIcon` mang nhận diện RE:GLASS (`src/components/admin/AdminBrand.tsx`).
  - **Bảng điều khiển KPI thực (`src/components/admin/AdminKpiDashboard.tsx`):** Server Component tính số liệu sống từ DB theo đúng quyền người dùng (`overrideAccess: false`): nhóm vận hành thấy Đăng ký chờ xác nhận, Đã xác nhận, Buổi sắp mở, Phiếu đổi chai chờ kiểm tra, Voucher đang hiệu lực + nút mở nhanh quản lý/xuất CSV; nhóm biên tập (`content-editor`) chỉ thấy KPI nội dung (Workshop, Sản phẩm, Media, Trang).
  - Đã chạy `npm run generate:importmap` để cập nhật `src/app/(payload)/admin/importMap.js`.

---

## 6. Trạng thái tích hợp cơ sở dữ liệu

- Sử dụng duy nhất `@payloadcms/db-sqlite` (libSQL) + hệ thống Payload migration (`20261202_143639_initial`), không thêm ORM hay cơ sở dữ liệu thứ hai.
- Cục bộ: `data/reglass.db` đã migrate, seed và liên kết 5 ảnh AI vào Media Library; test tích hợp chạy trên `data/test.db` và E2E chạy trên `data/e2e.db` tách biệt hoàn toàn.
- Remote Turso: giữ nguyên cấu hình `DATABASE_URL` / `DATABASE_AUTH_TOKEN`, chưa xác minh thực tế do chưa có thông tin đăng nhập Turso.

---

## 7. Xác minh Responsive

- Đã chạy Playwright trên **toàn bộ 15 viewport** theo `REGLASS_DESIGN_SYSTEM.md` §6 (`320`, `360`, `375`, `390`, `414`, `480`, `844×390` mobile landscape, `640`, `768`, `820`, `1024`, `1280`, `1366`, `1440`, `1920`): **30/30 bài kiểm thử đạt (0px tràn ngang trên cả 8 trang công khai)**.
- Trong quá trình kiểm thử đã phát hiện và khắc phục dứt điểm lỗi tràn ngang `30px` tại mốc `1024px` (`tablet-landscape-1024`) trên `/gioi-thieu` bằng `flex-wrap` và tối ưu padding thanh menu ở breakpoint `lg`.

---

## 8. Bằng chứng kiểm định trực quan trên trình duyệt (Visual QA)

- Đã khởi chạy bản production (`next start`) và chạy kiểm định tự động kết hợp chụp ảnh màn hình trực tiếp trên Chrome (Playwright) cho 32 tổ hợp trang × viewport (`1440`, `768`, `390`, `320`): **0/32 lỗi** (0 tràn ngang, 0 ảnh vỡ, 0 thiếu alt, 0 input thiếu nhãn, 0 lỗi console, 0 lỗi JS).
- Các lỗi phát hiện từ ảnh chụp ở vòng 1 (chữ nút CTA nền sáng trong khối nền tối, `<Reveal>` làm trống vùng giữa khi chụp nhanh, lệch chân 3 nút thẻ workshop, 404 favicon) đều đã được sửa và xác minh lại bằng ảnh chụp màn hình ở vòng 2 và vòng 3.

---

## 9. Xác minh Accessibility (WCAG 2.2 AA)

- Khai báo `lang="vi"`, một `<h1>` duy nhất trên mỗi trang, đầy đủ landmark `<header>`, `<nav>`, `<main id="main">`, `<footer>`, có `SkipLink` ("Bỏ qua điều hướng") chuyển tiêu điểm vào `#main`.
- Bổ sung `scroll-padding-top` khớp chiều cao sticky header (WCAG 2.4.11 Focus Not Obscured), focus ring rõ ràng trên cả nền sáng và tối (`:focus-visible`, `focus-within`).
- Toàn bộ ảnh có `alt` tiếng Việt mô tả đúng nội dung; toàn bộ input biểu mẫu có `<Label htmlFor>`, kích thước chữ ≥ 16px, lỗi gắn `aria-invalid` & `aria-describedby`; kết quả máy tính ưu đãi và kiểm tra mã voucher có `aria-live="polite"`; menu di động Radix Dialog hỗ trợ Escape + bẫy tiêu điểm + trả tiêu điểm về nút mở; FAQ accordion đóng mở bằng bàn phím.
- Kiểm tra tỷ lệ tương phản bảng màu đã chốt (14.48:1 Ink/Cream, 10.56:1 Forest/Cream, 10.57:1 Ink/Olive, 5.49:1 Ink/Amber).

---

## 10. Kết quả kiểm thử (thực chạy ngày 02/12/2026)

| Bộ kiểm thử | Lệnh | Kết quả |
|---|---|---|
| Định dạng mã nguồn | `npm run format:check` | ✅ Đạt |
| Kiểm tra tĩnh ESLint | `npm run lint` | ✅ 0 lỗi, 0 cảnh báo |
| Kiểm tra kiểu TypeScript | `npm run typecheck` | ✅ Đạt (`tsc --noEmit`) |
| Unit tests | `npm run test:unit` | ✅ **76 / 76** |
| Integration tests (Payload + SQLite thật) | `npm run test:int` | ✅ **61 / 61** |
| Playwright E2E đầy đủ (API + Booking UI + Admin KPI + 4 viewport lõi) | `npm run test:e2e` | ✅ **55 / 55** |
| Playwright ma trận 15 viewport (`E2E_ALL_VIEWPORTS=1`) | `playwright test --grep "all public routes\|navigation"` | ✅ **30 / 30** |
| Visual QA trên bản production | `visual-qa.mjs` (32 tổ hợp) | ✅ **32 / 32 (0 lỗi)** |

---

## 11. Kết quả Production Build

- Lệnh `npm run build` (`Next.js 16.4.6 Turbopack`): **✅ Thành công**, TypeScript strict sạch, prerender thành công 13/13 route tĩnh (`/`, `/gioi-thieu`, `/workshop`, `/doi-chai`, `/doi-chai-nhan-uu-dai`, `/san-pham`, `/lien-he`, `/foundation`, `/icon.svg`, `/robots.txt`, `/sitemap.xml`, `/_not-found`) cùng các route động `/workshop/[slug]`, `/san-pham/[slug]`, `/dang-ky`, `/dang-ky/xac-nhan`, `/admin/[[...segments]]`, `/api/[...slug]`.

---

## 12. Các điểm bị chặn / hạng mục hạ tầng còn chờ trước khi mở bán chính thức

1. **Hạn mức sinh ảnh AI (`429 RESOURCE_EXHAUSTED`):** Đã sinh 11 ảnh AI độc lập; 9 ô phụ trợ còn lại đang dùng ảnh trích xuất chất lượng cao từ chính 11 ảnh AI gốc RE:GLASS (độ sắc nét và ánh sáng đồng nhất). Có thể chạy sinh bổ sung ảnh độc lập sau khi hạn mức khôi phục (~4h32m) nếu muốn đa dạng hóa thêm góc chụp.
2. **Turso remote (`DATABASE_URL` / `DATABASE_AUTH_TOKEN`):** Chưa có thông tin tài khoản để chạy `npm run db:poc` trên cơ sở dữ liệu Turso thực tế.
3. **Cloudflare R2 (`S3_*`):** Chưa cấu hình kho lưu trữ đối tượng cho môi trường production (hiện lưu tại `./media` khi chạy cục bộ).
4. **Email adapter (Resend/SMTP), Edge Rate Limit (Vercel Firewall/Upstash), CSP nonce:** Cần cấu hình khi triển khai tên miền production (chi tiết tại `docs/SECURITY.md`).
5. **Cross-browser Firefox/WebKit & thiết bị thật:** Mới kiểm thử trên Chromium/Chrome; cần cài `npx playwright install firefox webkit` và kiểm thử trên Safari iOS / Chrome Android thật trước ngày ra mắt.
6. **Git repository / Vercel deploy:** Chưa khởi tạo Git hoặc deploy công khai theo đúng nguyên tắc không tự ý push/deploy.

---

## 13. Các chính sách kinh doanh chưa được chủ dự án chốt chính thức

Giữ nguyên danh sách minh bạch theo `docs/BUSINESS_RULES.md` §8 (website tuyệt đối không tự công bố như chính sách chính thức):
- Mức giá 3 gói workshop (79k / 119k / 159k) và bảng ưu đãi 5k–30k hiện là mức **đề xuất**.
- Giảm 1 lần trên tổng đơn so với giảm theo từng người (hiện mặc định an toàn: 1 lần/đơn).
- Quy định chai cá nhân dùng trực tiếp có tính vào số chai ưu đãi hay không, giới hạn số chai tiếp nhận thêm, kích thước/nhãn chai và lịch tiếp nhận trước.
- Thời hạn sử dụng voucher, khả năng chuyển nhượng, quy trình hủy đơn / hoàn tiền / hoàn mã voucher.
- Phương thức thanh toán trực tuyến và danh mục sản phẩm làm sẵn mở bán chính thức.
- Địa chỉ xưởng thật, số điện thoại hotline, email chính thức, giờ mở cửa và tài khoản mạng xã hội đã xác minh (hiện hiển thị `"Đang cập nhật"`).

---

## 14. Hướng dẫn chạy website cục bộ

```powershell
cd d:\Repository\reglass\reglass-app
npm.cmd ci
npm.cmd run migrate
npm.cmd run seed
npm.cmd run dev
```

Mở trình duyệt tại `http://localhost:3000` (hoặc chạy bản production bằng `npm.cmd run build` rồi `npm.cmd run start`).

---

## 15. Hướng dẫn truy cập & vận hành Payload Admin CMS

1. Mở `http://localhost:3000/admin`.
2. Ở lần đầu sử dụng trên cơ sở dữ liệu mới, tạo tài khoản đầu tiên ngay tại màn hình khởi tạo — tài khoản này tự động được gán vai trò **Super Admin**.
3. Sau khi đăng nhập, **Bảng điều khiển RE:GLASS** ở đầu trang sẽ hiển thị số liệu thực từ cơ sở dữ liệu cùng lối tắt:
   - **Vận hành → Đăng ký workshop:** xem danh sách, tìm theo mã/tên/SĐT, lọc theo ngày/gói/trạng thái/thanh toán, xác nhận hoặc hủy đơn, và bấm **Xuất CSV (theo bộ lọc hiện tại)** (dành cho `manager` / `super-admin`).
   - **Vận hành → Phiếu đổi chai:** nhập số chai hợp lệ sau kiểm tra → chuyển `Đã xác minh` → bấm nút **Cấp voucher** ở thanh bên phải.
   - **Workshop → Gói workshop & Buổi workshop:** mở buổi mới với thời gian, sức chứa và trạng thái `Mở đăng ký` để khách đặt chỗ ngay trên `/workshop` và `/dang-ky`.
   - **Cửa hàng → Sản phẩm & Nội dung → Trang / Thư viện ảnh / Cấu hình (`site-settings`):** cập nhật thông tin liên hệ thật (tích chọn `Đã xác minh với chủ dự án` để hiển thị công khai trên `/lien-he` và Footer) hoặc mở bán sản phẩm mới.
