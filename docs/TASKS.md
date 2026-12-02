# Tasks

Legend: ✅ done · ⛔ blocked · ⏳ todo · 👤 owner decision

## Foundation (Claude Code) — 2026-12-02

| Phase | Status | Notes |
|---|---|---|
| 1. Inspection, requirements, plan | ✅ | Briefs read; app created in `reglass-app/` (reference clones kept outside the app) |
| 2. Framework & compatibility | ✅ | Payload 3.94.2 stable matrix; npm lockfile |
| 3. Payload ⇄ libSQL POC | ✅ local · ⛔ remote | 8/8 on local libSQL file; Turso needs credentials |
| 4. Collections, relations, migrations, seed | ✅ | 14 collections, 4 globals, initial migration, idempotent seed |
| 5. Auth, RBAC, security | ✅ | See SECURITY.md (CSP, WAF rate limits, email adapter = TODO) |
| 6. Booking & voucher services | ✅ | Atomic SQL + compensation, concurrency tests pass |
| 7. Admin ops & CSV export | ✅ | Export button + endpoint; Issue-voucher button |
| 8. Tokens, skills, image workflow | ✅ | globals.css, /foundation, 3 skills × 2 agents, style guide, manifest |
| 9. Tests, build, docs | ✅ | lint/typecheck/132 tests/38 e2e/build all green |
| 10. Antigravity handoff | ✅ | HANDOFF_ANTIGRAVITY.md |

## Frontend, Creative Direction, Imagery & End-to-End Integration (Google Antigravity) — 2026-12-02

| Phase | Status | Notes |
|---|---|---|
| Phase 1 — Project audit & implementation plan | ✅ | Toàn bộ mã nguồn, tài liệu, collection, service, migration và 3 Agent Skills đã được kiểm tra |
| Phase 2 — IWAS reference research & creative direction | ✅ | Trích xuất nguyên tắc thiết kế từ IWAS (Desktop 1440 & Mobile 390), ghi vào `docs/DESIGN_REFERENCES.md` (không sao chép tài sản) |
| Phase 3 — Design system verification & wireframes | ✅ | Kiểm chứng 5 mã HEX khóa cứng, bổ sung `scroll-padding-top` (WCAG 2.4.11) và chuẩn hóa `@layer base` cho nền tối |
| Phase 4 — Original AI image generation & asset prep | ✅ (11 gốc + 10 crop) · ⛔ quota 429 cho 9 ảnh phụ độc lập | Sinh 11 ảnh AI gốc chuẩn studio (0 stock, 0 hotlink), nhập 5 ảnh trọng tâm vào Payload Media Library, trích xuất 10 ảnh chi tiết/OG WebP/AVIF từ ảnh gốc RE:GLASS; ghi nhận rõ hạn mức `429 RESOURCE_EXHAUSTED` trong `docs/IMAGE_MANIFEST.md` |
| Phase 5 — Shared components, header, navigation & footer | ✅ | Announcement bar, Sticky Header có `aria-current="page"`, MobileNav Drawer accessible, Editorial Forest Footer, `EditorialImage`, `RichText`, `CtaBanner`, `FaqSection`, `icon.svg` |
| Phase 6 — Homepage implementation (`/`) | ✅ | Bố cục *Bold Sustainable Editorial*: Hero nền Forest (dual desktop/mobile AI hero), vòng đời chai 3 bước, gói workshop từ CMS, khối Đổi chai, sản phẩm thủ công, quy trình 4 bước, FAQ, CTA |
| Phase 7 — Workshop pages & booking flow | ✅ | `/workshop`, `/workshop/[slug]`, `/dang-ky`, `/dang-ky/xac-nhan` kết nối API thật (`/sessions`, `/vouchers/validate` 7 trạng thái, `/bookings` với `idempotencyKey` + honeypot) |
| Phase 8 — Bottle exchange page & discount calculator | ✅ | `/doi-chai` (+ redirect `/doi-chai-nhan-uu-dai`): đủ §4–§8 `REGLASS_Doi_Chai_Uu_Dai.md`, bảng semantic desktop / danh sách nhãn mobile, máy tính `aria-live` đạt 100% tiêu chí §8 |
| Phase 9 — Product catalog, About & Contact | ✅ | `/san-pham` (lọc toolbar desktop / drawer mobile), `/san-pham/[slug]`, `/gioi-thieu` (hỗ trợ Payload `pages`), `/lien-he` (trung thực “Đang cập nhật” khi `verified: false`), `not-found.tsx` |
| Phase 10 — CMS integration & Admin KPI customization | ✅ | Logo/Icon RE:GLASS, `AdminKpiDashboard` tính số liệu trực tiếp từ DB có phân quyền RBAC (`overrideAccess: false`), `custom.scss` responsive, `importMap.js` đã sinh lại |
| Phase 11 — Responsive refinement | ✅ | Kiểm chứng toàn bộ 15 viewport (320px → 1920px + mobile landscape 844×390), 0 lỗi tràn ngang |
| Phase 12 — Browser-driven Visual QA | ✅ | Chụp và kiểm tra trực tiếp 32 tổ hợp trang × viewport; phát hiện và khắc phục lỗi contrast nút CTA nền tối, `Reveal` opacity, căn thẳng nút card workshop và 404 favicon |
| Phase 13 — Functional & E2E integration testing | ✅ | Unit 76/76 ✅ · Integration 61/61 ✅ · Playwright E2E 55/55 ✅ (gồm luồng đặt lịch thật + voucher + CSV + Admin KPI) · Ma trận 15 viewport ✅ |
| Phase 14 — Accessibility, SEO & performance | ✅ | WCAG 2.2 AA (contrast, focus visible, skip link, keyboard FAQ/drawer, label/error aria), `sitemap.ts`, `robots.ts`, metadata + OG 1200×630, AVIF/WebP dưới ngân sách |
| Phase 15 — Final regression & production build | ✅ | `format` ✅ · `lint` ✅ · `typecheck` ✅ · `test` ✅ · `test:e2e` ✅ · `build` ✅ · Hoàn thiện toàn bộ tài liệu & `FINAL_IMPLEMENTATION_REPORT.md` |

## Blocked / pending (owner & production infra)

| # | Item | Owner | Status |
|---|---|---|---|
| B1 | Turso remote verification (`npm run db:poc` on a POC Turso DB) | Owner provides credentials | ⛔ |
| B2 | Cloudflare R2 bucket + keys; verify media upload in staging | Owner | ⛔ |
| B3 | Email adapter for password reset (Resend/SMTP) | Owner choice | ⏳ |
| B4 | Strict nonce-based CSP header before public launch | Pre-launch infra | ⏳ |
| B5 | Edge rate limiting (Vercel Firewall / Upstash) | Before launch | ⏳ |
| B6 | Initialize Git repo / GitHub remote (`HeyDunaX/regrass`) | Done on owner request | ✅ |
| B7 | Upgrade Node to ≥ 24.22.3 (engine warning on 24.18) | Dev machine | ⏳ |
| B8 | Business decisions in `docs/BUSINESS_RULES.md` §8 (giá chính thức, địa chỉ/hotline thật, chính sách hạn voucher & hủy đơn, danh mục sản phẩm bán lẻ) | 👤 | ⏳ |
| B9 | Sinh ảnh AI độc lập cho 9 ô phụ trợ còn lại (tùy chọn sau khi hạn mức `gemini-3.1-flash-image` 429 khôi phục) | Optional post-quota | ⛔ |
| B10 | Kiểm thử chéo trình duyệt Firefox/WebKit (`npx playwright install firefox webkit`) & thiết bị thật iOS/Android | Optional pre-launch | ⏳ |
