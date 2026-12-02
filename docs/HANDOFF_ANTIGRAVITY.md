# Handoff → Google Antigravity

Prepared by Claude Code on 2026-12-02 at the end of the foundation phase. Open **`reglass-app/`**
as your workspace (so `AGENTS.md` and `.agents/skills/` are discovered). Do not reinitialize anything.

## 1. Project overview

RE:GLASS — sustainable creative workshop + artisan e-commerce: used glass bottles → hand-decorated
flower vases. Workshops (Basic 79k / Flower 119k / Premium 159k per person), a **bottle-exchange
discount program** (0–30.000đ per booking, staff-verified), vouchers, handmade products, CMS content.
Vietnamese UI, VND integers, Asia/Ho_Chi_Minh.

## 2. Completed architecture

Single Next.js 16 app with Payload 3.94.2 embedded (admin `/admin`, REST `/api`), libSQL/Turso DB,
business services with atomic concurrency guards, RBAC, audit log, CSV export, design tokens,
layout primitives, test infrastructure. Details: `ARCHITECTURE.md`.

## 3. Installed technologies & versions (pinned)

next 16.4.6 · react / react-dom 19.2.9 · typescript 5.7.3 (strict) · payload, @payloadcms/{next,ui,
db-sqlite,richtext-lexical,storage-s3,translations} 3.94.2 · tailwindcss / @tailwindcss/postcss 4.3.5 ·
radix-ui 1.8.1 · class-variance-authority 0.7.1 · tailwind-merge 3.7.3 · tw-animate-css 1.4.0 ·
lucide-react 1.86.0 · motion 14.14.0 · zod 4.6.7 · sharp 0.35.6 · vitest 4.1.12 ·
@playwright/test 1.63.0 · eslint 9.39.5 + eslint-config-next 16.4.6 · prettier 3.10.1 · tsx 4.23.15.
Package manager: **npm** (`package-lock.json`). Node ≥ 24.22.3 recommended (24.18 works with a warning).

## 4. Database schema overview

14 collections: users, customers, workshops, workshop-sessions, bookings, bottle-exchanges,
discount-rules, vouchers, voucher-redemptions, products, orders, media, pages (drafts), audit-logs.
Globals: site-settings, header, footer, homepage. Types: `src/payload-types.ts`. See `DATABASE.md`.

## 5. Migration instructions

Never edit tables by hand and never enable `PAYLOAD_DB_PUSH` outside quick local experiments.
`edit collection → npm run generate:types → npm run migrate:create <name> → review → npm run migrate`.
Do not change collections just to suit UI; ask first if a schema change seems necessary.

## 6. Environment setup

```bash
cd reglass-app
npm ci
# .env already exists locally (file DB + generated secret). Otherwise: cp .env.example .env and set PAYLOAD_SECRET.
npm run migrate && npm run seed
npm run dev
```
Variables: `.env.example` (DATABASE_URL, DATABASE_AUTH_TOKEN, PAYLOAD_SECRET, NEXT_PUBLIC_SITE_URL,
PAYLOAD_DB_PUSH, S3_*, RATE_LIMIT_DISABLED, SEED_ADMIN_*). Never add `NEXT_PUBLIC_` secrets.

## 7. Development commands

`npm run dev` · `lint` · `typecheck` · `test` · `test:e2e` (`E2E_ALL_VIEWPORTS=1`, `E2E_CROSS_BROWSER=1`)
· `build` · `migrate` · `seed` · `generate:types` · `generate:importmap` ·
`node scripts/optimize-image.mjs <file> <asset-id>` · `npx payload run scripts/import-media.ts -- <file> <id> "<alt>"`.

## 8. API contracts

`API.md`. For the UI you need: `GET /api/public/workshops`, `GET /api/public/workshops/:id/sessions`,
`POST /api/public/quote` (estimate), `POST /api/public/bookings`, `POST /api/public/vouchers/validate`.
Server Components may instead use the Local API through `getPayloadClient()` (`src/lib/payload.ts`)
**with `overrideAccess: false`** (see `src/app/(frontend)/page.tsx`).

## 9. Authentication rules

Only staff log in (Payload Auth). Customers do not have accounts. Roles: super-admin, manager,
staff, content-editor (matrix in `CMS_REQUIREMENTS.md`). The first account created at `/admin`
becomes Super Admin.

## 10. CMS administration guide

`CMS_REQUIREMENTS.md` — where to view/filter bookings, verify bottles, issue vouchers, export CSV,
edit content and globals.

## 11. Business rules

`BUSINESS_RULES.md` (authoritative). Highlights for UI copy: max 30.000đ per booking, applied once
per booking, “từ 5 chai trở lên đều giảm 30.000đ (không phải 30.000đ/chai)”, discount confirmed only
after staff inspection, calculator = “giá tạm tính”, codes issued only by staff, no cash for bottles.
Unconfirmed policies (§8) must not be shown as official.

## 12. Design system

`REGLASS_DESIGN_SYSTEM.md` + tokens in `src/app/(frontend)/globals.css`:
- Tailwind colours: `brand-forest|olive|cream|amber|ink`, shadcn semantic (`primary`, `secondary`,
  `accent`, `muted`, `destructive`, `border`, `ring`) mapped to the brand.
- Type: `text-display`, `text-h1..h3`, `text-lead`; `font-sans`/`font-display` = Be Vietnam Pro,
  `font-editorial` = Playfair Display (accent only).
- Utilities: `container-content` (1200), `container-wide` (1440), `section-y`, `eyebrow`; breakpoint `xs` = 480px.
- Components: `components/layout/primitives.tsx` (Container, Section with approved tone pairs, Grid,
  Eyebrow, Price, ResponsiveTable, SkipLink), Header + accessible drawer, Footer, `Reveal`, shadcn
  ui (button 44px+ targets, input 16px+, sheet, dialog, table, card, badge, alert, accordion,
  radio-group, checkbox, native-select, textarea, label, separator, skeleton).
- Live style guide: `/foundation`. Contrast table: `DESIGN_REFERENCES.md`.

## 13. IWAS design reference

`DESIGN_REFERENCES.md` — principles only; no copying. Record your research notes there.

## 14. Installed Agent Skills

| Skill | Path (Antigravity) | Version | Purpose |
|---|---|---|---|
| `payload` | `.agents/skills/payload` | payloadcms/skills @832d5bc | Payload patterns |
| `ui-ux-pro-max` | `.agents/skills/ui-ux-pro-max` | 2.15.0 @ec59711 (scripts' tests removed) | UX/layout/a11y guidance; **ignore its colours/fonts** |
| `reglass-visual-director` | `.agents/skills/reglass-visual-director` | project | Image art direction & pipeline |

Mirrored in `.claude/skills/` for Claude Code. Installed by copying after source review (the
`npx skills add` / `uipro init` CLIs were not executed). `nano-banana-mcp` was **not** installed:
use Antigravity's native image generation.

## 15. AI image-generation workflow

Skill `reglass-visual-director` + `IMAGE_STYLE_GUIDE.md`: prompt template, lighting, ratios, naming,
alt text, `optimize-image.mjs` → `public/images/<id>/`, CMS import with provenance, QA checklist.
If image generation is unavailable, mark rows `blocked` — never fake.

## 16. Image asset manifest

`IMAGE_MANIFEST.md` — 17 planned assets (all `planned`, none generated). Add rows as needed.

## 17. Known limitations

Remote Turso unverified · R2 not configured (local `./media` only) · no email adapter · in-memory
rate limiting · no CSP yet · npm audit 8 upstream advisories (SECURITY.md) · admin `/admin` cold
compile in `next dev` takes ~1 min · Node engine warning on 24.18 · no Git repo initialized (by owner's request) ·
Windows Smart App Control may intermittently block native modules (sharp/libSQL) — just re-run (TESTING.md) ·
`next dev` appends a "nextjs-agent-rules" block to AGENTS.md automatically (harmless).

## 18. Outstanding decisions (owner)

`BUSINESS_RULES.md` §8 (prices final?, per-booking discount, own bottle counts?, voucher expiry,
transferability, cancellation/refund, extra bottles, promo stacking, bottle limits, payment method,
real contact info, capacity/duration).

## 19. Test results

`TESTING.md` — lint ✅, typecheck ✅, unit 71/71 ✅, integration 61/61 ✅, Playwright 38/38 ✅
(Chromium, 4 viewports + API), build ✅, DB POC local 8/8 ✅, Turso ⛔.

## 20. Remaining tasks for Antigravity — with acceptance criteria

General acceptance for every page: Vietnamese copy with correct diacritics; one H1; landmarks;
keyboard + touch usable; visible focus; no page-level horizontal overflow from 320px; tokens only
(no stray hex); images from the manifest with alt text; real data from Payload (no production mocks);
`npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e` green; new
Playwright tests for the page at all core viewports.

| Task | Acceptance criteria |
|---|---|
| **Creative direction** | Written direction in DESIGN_REFERENCES.md (IWAS-derived principles, RE:GLASS-specific moodboard in words); uses locked palette & Be Vietnam Pro; approved by owner |
| **Visual research** | Notes only (no copied assets committed); differences from IWAS explicit |
| **UI/UX design** | Wireframes/structure per page match the briefs (doi-chai wireframe §5); mobile-first order defined |
| **Original AI images** | Every used image has a manifest row with prompt, ratio, alt, path, status; passes QA checklist; optimized (AVIF/WebP, budgets met); mobile crops where listed; no stock/hotlinks |
| **Homepage** | Hero (headline/lead/CTA, LCP image priority only), lifecycle story, packages from CMS (`homepage` global / workshops), bottle-exchange teaser, CTA, footer; CLS ≤ 0.1 |
| **About page** | Mission & circular-economy story without unverified impact numbers; built from `pages` collection blocks or static content agreed with owner |
| **Workshop pages** | `/workshop` lists active packages (1/2/3 cols), prices from CMS, included items; session availability from `/sessions` endpoint with remaining seats; empty state when no sessions |
| **Bottle exchange page** (`/doi-chai`) | All sections of REGLASS_Doi_Chai_Uu_Dai.md §4; discount table (semantic table → labelled list on mobile); calculator with aria-live result labelled tạm tính, defaults Flower/1/0, rejects invalid input, “không mang chai” → 0; passes the §8 acceptance table; FAQ accordion keyboard-accessible; CTA passes package/people/bottles to booking without PII in URL |
| **Product catalog** | Active products from CMS, 4:5 images, price `formatVND`, 1–2/2–3/3–4 columns; filters in drawer on mobile; no checkout unless approved (orders are admin-only now) |
| **Booking flow** | Uses `POST /api/public/bookings` only; session picker shows remaining seats; voucher field with all states (empty, checking, applied amount, invalid, used, expired, network error + retry); one `idempotencyKey` per submission reused on retry; double-submit prevented; server totals displayed; success shows booking reference; errors keep form data; labels + inline errors linked with aria; honeypot hidden; privacy notice text present |
| **Contact page** | Uses `site-settings.contact`; shows “Đang cập nhật” when `verified` is false; no fabricated address/hotline |
| **Customer-facing interactions** | Loading/empty/error/success states; no fake success without backend |
| **CMS dashboard customization** | Logo/brand in admin via Payload theming; optional KPI widgets from real queries; native a11y preserved; usable on tablet/mobile |
| **Responsive implementation** | All 15 viewports (`E2E_ALL_VIEWPORTS=1`) without overflow, clipped text or hidden CTAs; zoom 200% / reflow 320px |
| **Animations** | Purposeful, transform/opacity, `prefers-reduced-motion` respected, content visible without JS (use `Reveal` pattern) |
| **Accessibility testing** | axe (e.g. `@axe-core/playwright`) zero serious/critical issues; manual keyboard pass; WCAG 2.2 AA contrast incl. text on images |
| **SEO** | Per-page metadata from CMS `seo` fields, OG images (1200×630), `sitemap.ts`, `robots.ts` (noindex `/foundation`, `/admin`), canonical URLs, `lang="vi"`, structured data where truthful |
| **Browser testing** | Chromium + Firefox + WebKit (`E2E_CROSS_BROWSER=1`), real iOS Safari / Android Chrome if available; results recorded in TESTING.md |
| **Performance** | Lighthouse lab (mobile) LCP ≤ 2.5 s, CLS ≤ 0.1, TBT low; `next/image` with `sizes`; fonts self-hosted; no layout shift from fonts/images |

Also add before launch (with owner): CSP header (SECURITY.md), edge rate limits, email adapter,
privacy notice, R2 + Turso verification.
