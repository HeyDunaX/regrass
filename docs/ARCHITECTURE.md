# Architecture

## Overview

```
Browser ──► Next.js 16 App Router (one deployable, Vercel-compatible)
            ├─ src/app/(frontend)/   customer site (Server Components first, Vietnamese)
            ├─ src/app/(payload)/    Payload Admin (/admin) + REST (/api/*) — generated, do not edit
            └─ Payload CMS 3.94.2 (in-process)
                 ├─ collections/ globals/   schema + access control + hooks (source of truth)
                 ├─ endpoints/             custom business endpoints under /api/public/* and /api/staff/*
                 ├─ services/              booking, voucher, exchange, session, export logic
                 └─ @payloadcms/db-sqlite ─► libSQL client ─► Turso (prod) | SQLite file (dev/test)
            Media binaries ─► local ./media (dev) | S3-compatible / Cloudflare R2 (prod, @payloadcms/storage-s3)
```

## Key decisions

| # | Decision | Why |
|---|---|---|
| 1 | Payload 3.94.2 (latest **stable**; 4.0 is beta) pinned to its template's tested matrix (Next 16.4.6, React 19.2.9, TS 5.7.3) | Compatibility over novelty |
| 2 | `@payloadcms/db-sqlite` with `client.url/authToken` → Turso | Official adapter; same code for local file and Turso |
| 3 | Migrations are the schema source of truth; `push` disabled unless `PAYLOAD_DB_PUSH=true` (forbidden in prod) | Reproducible schema across envs, no drift |
| 4 | **No transactions** (Payload's SQLite recommendation). Concurrency-critical writes = single conditional `UPDATE … RETURNING` + compensation | Atomic on SQLite and Turso without long-held locks; proven by concurrency tests |
| 5 | Business rules in `src/lib/pricing.ts` (pure) and `src/services/*` (I/O); collections only validate/guard | Testable, reusable by API and admin |
| 6 | Public operations via custom Payload endpoints; staff operations via admin + endpoints; access checked in both | Payload auth, CSRF and `req.user` for free |
| 7 | Payload Auth only (users = staff). Customers are records, not accounts | MVP scope; no redundant auth framework |
| 8 | GraphQL disabled | Not used; smaller attack surface |
| 9 | Fonts via `next/font/google` (self-hosted at build, Vietnamese subset) | No runtime CDN, no CLS |
| 10 | shadcn/ui primitives vendored from the official v4 registry (no CLI run) | Reviewable code, Tailwind 4 tokens |
| 11 | CSV export as a custom endpoint, not the Import/Export plugin | Plugin (evaluated) exports raw collection fields via a jobs queue; we need joined columns, Vietnamese labels, formula-injection protection and per-export audit |
| 12 | Rate limiting in-memory per instance | Zero-infra baseline; documented upgrade path (WAF / Redis) |

## Folder map

```
src/
  access/roles.ts            RBAC helpers (super-admin, manager, staff, content-editor)
  app/(frontend)/            layout, globals.css (tokens), placeholder home, /foundation style guide
  app/(payload)/             Payload admin + REST (generated)
  collections/               14 collections (see DATABASE.md)
  components/admin/          ExportBookingsButton, IssueVoucherButton (admin UI)
  components/layout/         Header, MobileNav (drawer), Footer, primitives (Container, Section, Grid, Price…)
  components/motion/Reveal   reduced-motion-safe reveal
  components/ui/             vendored shadcn/ui
  endpoints/                 custom API (API.md)
  fields/                    shared fields (slug, SEO, VND price)
  globals/                   site-settings, header, footer, homepage
  hooks/audit.ts             sanitized audit logging
  lib/                       env validation, pricing, status machines, csv, money, references, rate-limit, fonts
  migrations/                Payload migrations (commit them)
  seed/                      idempotent seed
  services/                  bookings, vouchers, exchanges, sessions, exports, sql (atomic helpers)
  validators/                Zod schemas for public/staff APIs
scripts/                     db-poc.ts, e2e-prepare.mjs, optimize-image.mjs, import-media.ts
tests/unit · tests/int · tests/e2e
```

## Environments

| | Development | Test | Production |
|---|---|---|---|
| DB | `file:./data/reglass.db` | `file:./data/test.db` / `data/e2e.db` (reset per run) | Turso `libsql://…` + token |
| Schema | `npm run migrate` | migrated automatically | `npm run migrate` as an explicit deploy step (never automatic, never destructive without review) |
| Media | `./media` | — | R2 via `S3_*` (required on Vercel: read-only FS) |
| Rate limit | on | off (int) / on (e2e) | on + WAF recommended |

## Deployment (Vercel-compatible, not yet deployed)

1. Create Turso DB (prod + a separate staging/POC DB), R2 bucket + API token.
2. Set env vars from `.env.example` in Vercel (no `NEXT_PUBLIC_` secrets).
3. Run `npm run db:poc` against the **POC** Turso DB; then `npm run migrate` against prod from a
   trusted machine/CI job with approval.
4. Deploy. `next build` needs DB read access only for prerendered pages (they degrade gracefully).
