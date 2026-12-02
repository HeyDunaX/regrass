# AGENTS.md — RE:GLASS shared agent rules

Applies to every AI agent (Claude Code, Google Antigravity, others) and every human contributor.
Read this file fully before changing anything. Project docs live in `docs/`.

## 1. What this project is

RE:GLASS — sustainable creative workshop + artisan e-commerce (used glass bottles → decorated flower
vases). Vietnamese UI (`lang="vi"`), currency **VND as integers**, timezone **Asia/Ho_Chi_Minh**.

Stack (pinned, see `package.json`): Next.js 16 App Router · React 19 · TypeScript strict · Payload CMS
3.94.2 (admin at `/admin`, Local API, REST) · `@payloadcms/db-sqlite` (libSQL) → **Turso** in
production · Tailwind CSS 4 + shadcn/ui (vendored in `src/components/ui`) · Lucide · Motion ·
Zod 4 · Sharp · Vitest · Playwright · npm (only package manager; commit `package-lock.json`).

## 2. Read before working

| Task | Read |
|---|---|
| Anything | `docs/HANDOFF_ANTIGRAVITY.md`, `docs/TASKS.md` |
| UI / styling | `docs/REGLASS_DESIGN_SYSTEM.md`, `src/app/(frontend)/globals.css` |
| Images | `docs/IMAGE_STYLE_GUIDE.md`, `docs/IMAGE_MANIFEST.md`, skill `reglass-visual-director` |
| Prices, bottles, vouchers, bookings | `docs/BUSINESS_RULES.md`, `docs/REGLASS_Doi_Chai_Uu_Dai.md` |
| API calls from the UI | `docs/API.md` |
| Collections / schema | `docs/DATABASE.md`, `docs/CMS_REQUIREMENTS.md`, skill `payload` |
| Security-sensitive code | `docs/SECURITY.md` |

## 3. Hard rules (do NOT)

- Do **not** re-initialize the project, run `create-next-app`/`create-payload-app`, or add a second app.
- Do **not** add another CMS, database, ORM schema, or auth framework (no Better Auth, Supabase,
  Firebase, Prisma, Postgres, a standalone Drizzle schema…). Payload collections + migrations are
  the only schema source of truth.
- Do **not** change business rules (prices, discount table, max 30.000đ/booking, once-per-booking,
  staff-only verification) or mark a proposed policy as confirmed. Changes need the owner's approval
  and an update to `docs/BUSINESS_RULES.md`.
- Do **not** compute authoritative prices/discounts in the browser or trust client totals. The
  frontend may show estimates (`estimateQuote` / `POST /api/public/quote`) labelled “tạm tính”.
- Do **not** weaken access control, remove auth, call the Local API on behalf of a visitor/user
  without `overrideAccess: false`, or expose customer data publicly.
- Do **not** put secrets in code, logs, screenshots, docs, or `NEXT_PUBLIC_*` variables.
- Do **not** change the five brand colours: Forest `#203D2B`, Olive `#CBD5A5`, Cream `#F5F1E8`,
  Amber `#C18B4D`, Ink `#20201E`. Use the tokens; never hardcode scattered hex values.
- Do **not** use stock photos, Unsplash/Pexels/Google images, IWAS assets or hotlinked images.
  Do not claim an image was generated when it was not.
- Do **not** ship mock data to production pages or replace real APIs with fixtures.
- Do **not** run destructive migrations, `PAYLOAD_DROP_DATABASE`, or seeds against production; do not
  push, deploy or pay for services without explicit owner approval.
- Do **not** overwrite or delete existing work without stating why in your report.

## 4. How to work

- **Schema change** = edit the collection in `src/collections/*` → `npm run generate:types` →
  `npm run migrate:create <name>` → review the SQL → `npm run migrate` → update `docs/DATABASE.md`.
  If a column used by raw SQL in `src/services/*` changes, update `tests/int/schema.int.spec.ts`.
- **Business logic** lives in `src/lib/pricing.ts` (pure) and `src/services/*` (I/O). UI components
  only call APIs / server functions; no business rules in components.
- **Server Components by default.** `'use client'` only for interaction. Never import `@/lib/env`,
  `@/lib/payload`, `@/services/*` or `@payload-config` from Client Components.
- **Admin components** registered by path need `npm run generate:importmap`.
- Before reporting done: `npm run lint && npm run typecheck && npm test` (and `npm run build`,
  `npm run test:e2e` for UI work). Report real results only — never claim a test passed if it did not run.
- Update `docs/TASKS.md` when you finish or block a task.

## 5. Agent skills in this repo

| Skill | Claude Code | Antigravity | Use for |
|---|---|---|---|
| `payload` (payloadcms/skills @832d5bc) | `.claude/skills/payload` | `.agents/skills/payload` | Payload collections, hooks, access, queries |
| `ui-ux-pro-max` (v2.15.0 @ec59711) | `.claude/skills/ui-ux-pro-max` | `.agents/skills/ui-ux-pro-max` | Layout/UX guidelines, a11y checks. **Ignore its palette/font suggestions — RE:GLASS tokens win.** Search: `python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain ux` |
| `reglass-visual-director` (project) | `.claude/skills/reglass-visual-director` | `.agents/skills/reglass-visual-director` | All image generation, naming, alt text, media import |

Keep the two copies in sync (the `.agents/` copy is canonical for the project skill).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
