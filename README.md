# RE:GLASS — Web app (Next.js + Payload CMS + Turso)

Tái chế thủy tinh – Kiến tạo giá trị xanh. Workshop trang trí chai thủy tinh tái sử dụng, cắm hoa,
đổi chai nhận ưu đãi và cửa hàng sản phẩm thủ công.

> **Trạng thái:** Nền tảng backend/CMS (Claude Code) + toàn bộ giao diện công khai, bộ ảnh AI gốc,
> luồng đặt lịch, máy tính đổi chai, tùy biến Payload Admin KPI, kiểm thử Responsive/E2E/A11y và
> production build (Google Antigravity) đã hoàn thiện.

## Tính năng & trang công khai đã hoàn thiện

| Đường dẫn | Mô tả |
|---|---|
| `/` | Trang chủ phong cách *Bold Sustainable Editorial* (Hero ảnh AI gốc desktop/mobile, vòng đời chai 3 bước, gói workshop từ CMS, chương trình đổi chai, sản phẩm thủ công, quy trình, FAQ, CTA) |
| `/gioi-thieu` | Câu chuyện thương hiệu RE:GLASS (`RECYCLE • RECREATE • RECONNECT`), triết lý tái sử dụng minh bạch, hỗ trợ khối nội dung từ Payload `pages` |
| `/workshop` | Danh sách gói workshop từ CMS (`Basic 79.000đ`, `Flower 119.000đ`, `Premium 159.000đ`), bảng so sánh quyền lợi và lịch buổi sắp mở theo thời gian thực |
| `/workshop/[slug]` | Trang chi tiết từng gói, quyền lợi, ước tính ưu đãi đổi chai và danh sách buổi còn chỗ |
| `/doi-chai` (`/doi-chai-nhan-uu-dai`) | Trang chiến dịch Đổi chai nhận ưu đãi: 2 hình thức tham gia, quy trình 5 bước, tiêu chuẩn chai, bảng mức giảm 0–30.000đ, **máy tính ước tính tương tác**, hướng dẫn mã ưu đãi và FAQ |
| `/san-pham`, `/san-pham/[slug]` | Bộ sưu tập sản phẩm thủ công từ Payload CMS, bộ lọc danh mục (toolbar desktop / drawer mobile), trang chi tiết không giả lập thanh toán |
| `/dang-ky`, `/dang-ky/xac-nhan` | Luồng đặt lịch thật kết nối `/api/public/workshops/:id/sessions`, `/api/public/vouchers/validate` (7 trạng thái), `/api/public/bookings` (chống gửi trùng bằng `idempotencyKey`, honeypot) |
| `/lien-he` | Đọc từ `site-settings`; hiển thị `"Đang cập nhật"` cho các trường chưa xác minh (`verified: false`) |
| `/admin` | Payload CMS Admin tiếng Việt với nhận diện RE:GLASS, **Bảng điều khiển KPI từ dữ liệu thực** (phân quyền theo vai trò), xuất CSV đăng ký và cấp voucher đổi chai |

## Yêu cầu môi trường

- Node.js `^22.23.5 || ^24.22.3 || >=26.13.1` (Payload 3.94 engines; hoạt động trên Node 24.18.0 kèm cảnh báo engine).
- npm (trình quản lý gói duy nhất của kho mã nguồn).
- Python 3 (tùy chọn, dùng cho công cụ tra cứu skill `ui-ux-pro-max`).

## Khởi chạy cục bộ (Quick start)

```bash
cd reglass-app
npm ci
cp .env.example .env          # đặt PAYLOAD_SECRET (>= 32 ký tự ngẫu nhiên)
npm run migrate               # tạo bảng trong data/reglass.db
npm run seed                  # seed 3 gói workshop, bảng ưu đãi v1, điều hướng mặc định
npm run dev                   # Website: http://localhost:3000 · Admin: http://localhost:3000/admin
```

> Trên Windows PowerShell bị chặn thực thi script `.ps1`, sử dụng `npm.cmd` và `npx.cmd`.

Tài khoản đầu tiên đăng ký tại `/admin` tự động trở thành **Super Admin**. Có thể tạo sẵn qua biến
`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` trong `.env` và chạy `npm run seed`.

## Các lệnh chính

| Lệnh | Mục đích |
|---|---|
| `npm run dev` / `build` / `start` | Chạy phát triển / build production / chạy production Next.js |
| `npm run lint` / `typecheck` / `format` | Kiểm tra ESLint, TypeScript strict và định dạng Prettier |
| `npm test` (`test:unit` + `test:int`) | Vitest — integration test dùng DB tách biệt `data/test.db` |
| `npm run test:e2e` | Playwright E2E (DB tách biệt `data/e2e.db`, cổng 3100). Đặt `E2E_ALL_VIEWPORTS=1` cho toàn bộ 15 viewport |
| `npm run migrate`, `migrate:status`, `migrate:create <name>` | Quản lý migration Payload (nguồn chân lý schema) |
| `npm run generate:types`, `generate:importmap` | Sinh types và import map của Payload |
| `npm run seed` | Seed lũy đẳng (từ chối chạy lên DB remote trừ khi đặt `SEED_ALLOW_REMOTE=true`) |
| `npm run db:poc` | Kiểm chứng tương thích Payload ⇄ libSQL/Turso trên DB thử nghiệm |
| `node scripts/prepare-asset.mjs <file> <asset-id> <ratio>` | Tối ưu ảnh gốc sang WebP/AVIF đa kích thước vào `public/images/<asset-id>/` |

## Tài liệu dự án

- `docs/FINAL_IMPLEMENTATION_REPORT.md` — Báo cáo hoàn thiện tổng thể (tiếng Việt)
- `docs/ARCHITECTURE.md` · `docs/DATABASE.md` · `docs/API.md` · `docs/BUSINESS_RULES.md`
- `docs/SECURITY.md` · `docs/CMS_REQUIREMENTS.md` · `docs/TESTING.md` · `docs/TASKS.md`
- `docs/DESIGN_REFERENCES.md` · `docs/IMAGE_STYLE_GUIDE.md` · `docs/IMAGE_MANIFEST.md`
- Tài liệu brief gốc: `docs/REGLASS_DESIGN_SYSTEM.md` · `docs/REGLASS_Doi_Chai_Uu_Dai.md` · `AGENTS.md`
