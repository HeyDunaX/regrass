# Testing

| Layer | Tool | Command | Database |
|---|---|---|---|
| Unit | Vitest (`unit` project) | `npm run test:unit` | none |
| Integration | Vitest (`integration` project) + real Payload | `npm run test:int` | `data/test.db` — deleted, `payload migrate`d and seeded every run (guarded: URL must contain "test") |
| E2E & Responsive | Playwright (Chromium / local Chrome fallback) | `npm run test:e2e` | `data/e2e.db` — reset/migrated/seeded by `scripts/e2e-prepare.mjs`; dev server on :3100 |
| Static | ESLint 9 (flat, next/core-web-vitals + TS), `tsc --noEmit`, Prettier | `npm run lint`, `npm run typecheck`, `npm run format:check` | — |
| DB compatibility | `scripts/db-poc.ts` | `npm run db:poc` | disposable POC DB only |

Playwright projects: `api` + `booking-flow` + 4 core viewports (`320`, `390`, `768`, `1440`). Đặt `E2E_ALL_VIEWPORTS=1` để chạy toàn bộ ma trận 15 viewport từ `REGLASS_DESIGN_SYSTEM.md` §6 (`320`, `360`, `375`, `390`, `414`, `480`, `844×390`, `640`, `768`, `820`, `1024`, `1280`, `1366`, `1440`, `1920`).

---

## Kết quả chạy thực tế — 2026-12-02 (Windows 11, Node 24.18.0, sau giai đoạn Antigravity)

| Hạng mục kiểm tra | Kết quả | Chi tiết |
|---|---|---|
| `npm run format:check` | ✅ | 0 file lệch chuẩn Prettier |
| `npm run lint` | ✅ | 0 lỗi, 0 cảnh báo (ESLint 9 + Next Core Web Vitals + React Hooks) |
| `npm run typecheck` | ✅ | `tsc --noEmit` đạt chuẩn strict |
| Unit tests (`npm run test:unit`) | ✅ 76 / 76 | `pricing` (41), `security-utils` (24), `env` (6), `frontend-helpers` (5 — date GMT+7 & media manifest) |
| Integration tests (`npm run test:int`) | ✅ 61 / 61 | `vouchers` (19), `access` (22), `bookings` (13), `schema` (7) |
| Playwright E2E đầy đủ (`npm run test:e2e`) | ✅ 55 / 55 | `api` (18), `booking-flow` end-to-end thật (1), 4 viewport lõi × (`frontend` 8 ca + `admin` 1 ca) = 36 |
| Ma trận Responsive 15 viewport (`E2E_ALL_VIEWPORTS=1`) | ✅ 30 / 30 | 15/15 viewport đạt 0px tràn ngang trên toàn bộ 8 trang công khai + điều hướng accessible (phát hiện & sửa tràn 30px tại mốc `1024px` trên `/gioi-thieu`) |
| Browser Visual QA trên bản production (`next start`) | ✅ 32 / 32 | 8 trang × 4 viewport (`1440`, `768`, `390`, `320`): 0 tràn ngang, 0 ảnh hỏng, 0 thiếu alt, 0 input thiếu nhãn, 0 lỗi console, 0 lỗi trang |
| Production build (`npm run build`) | ✅ | Next.js 16.4.6 Turbopack; toàn bộ 13 trang/route tĩnh prerender sạch, không lỗi |
| DB POC (local libSQL file) | ✅ 8 / 8 | Đã xác minh ở giai đoạn nền tảng |
| DB POC (remote Turso) | ⛔ BLOCKED | Chưa có thông tin đăng nhập Turso |

### Ghi nhận sửa lỗi từ vòng Visual QA & Responsive 15 viewport
1. **Độ tương phản nút CTA nền Cream trong `<Section tone="forest">`:** Utility `[&_a]:text-brand-cream` ghi đè `text-brand-forest` do thứ tự cascade trong Tailwind v4 → đã chuyển mặc định nền tối sang `@layer base` trong `globals.css` và kiểm chứng lại qua ảnh chụp màn hình (đạt 10.56:1).
2. **Hiệu ứng `<Reveal>` trên trang chủ:** Chuyển từ `opacity: 0` sang chuyển động nhẹ không che khuất nội dung (`opacity: 0.92, y: 12` → `1, 0`) để bảo đảm nội dung không bao giờ bị ẩn khi cuộn nhanh hoặc chụp toàn trang.
3. **Căn thẳng nút CTA giữa 3 thẻ Workshop:** Thêm `mt-auto` cho khối lịch/CTA trong `WorkshopCard.tsx`.
4. **404 favicon trên trình duyệt:** Bổ sung `src/app/icon.svg` nhận diện RE:GLASS.
5. **Tràn ngang 30px tại `1024px` (`tablet-landscape-1024`):** Thêm `flex-wrap` cho cụm 2 nút CTA lớn ở `/gioi-thieu` và tối ưu padding menu desktop ở breakpoint `lg` (`px-2 xl:px-3`).

---

## Phạm vi kịch bản đã kiểm thử tự động

| Kịch bản | Tệp kiểm thử |
|---|---|
| Đủ 6 bậc ưu đãi đổi chai (0 / 5k / 10k / 15k / 20k / 30k), 0 chai, ≥ 5 chai | `unit/pricing.test.ts`, `e2e/frontend.e2e.spec.ts` |
| Nhập số chai âm, số lẻ, không hợp lệ; chọn “Không mang chai” đưa giảm về 0đ | `unit/pricing.test.ts`, `e2e/frontend.e2e.spec.ts` |
| Giới hạn giảm tối đa 30.000đ/đơn (mã nguồn + cấu hình CMS + cấp voucher) | `unit/pricing.test.ts`, `int/vouchers.int.spec.ts` |
| Giá giả mạo gửi từ client bị máy chủ từ chối (strict Zod schema) | `unit/pricing.test.ts`, `int/bookings.int.spec.ts`, `e2e/api.e2e.spec.ts` |
| Luồng đặt lịch thật từ UI: chọn buổi → từ chối `RG-DEMO-3` → áp dụng voucher thật → lưu đơn `RGB-...` (223.000đ) → trừ chỗ → chống dùng lại voucher → xuất CSV → đăng nhập Admin xem KPI thực | `e2e/booking-flow.e2e.spec.ts` |
| Phiếu đổi chai chưa xác minh không thể cấp voucher; phân quyền nhân viên | `int/vouchers.int.spec.ts`, `int/access.int.spec.ts` |
| Xung đột đồng thời đặt chỗ (12 → 4 chỗ) và dùng/cấp voucher (6 song song) | `int/bookings.int.spec.ts`, `int/vouchers.int.spec.ts` |
| Bảo vệ dữ liệu khách hàng (403/401 cho khách ẩn danh & content-editor), chống CSV formula injection, rate limiting | `int/access.int.spec.ts`, `unit/security-utils.test.ts`, `e2e/api.e2e.spec.ts` |
| 5 mã màu thương hiệu khóa cứng, font Be Vietnam Pro, skip link, mobile drawer focus return, FAQ bàn phím, SEO `robots.txt` & `sitemap.xml` | `e2e/frontend.e2e.spec.ts` |

## Chưa kiểm thử (ngoài phạm vi môi trường hiện tại)
- Trình duyệt chéo Firefox & WebKit (`npx playwright install firefox webkit` chưa cài nhị phân trên máy hiện tại).
- Thiết bị thật iOS Safari / Android Chrome và đo Lighthouse trên môi trường production (Vercel + Turso + R2).
- Kết nối Turso remote (`DATABASE_URL=libsql://...`) và tải tệp Cloudflare R2 (đang chờ thông tin cấu hình từ chủ dự án).
