# Security

## Implemented controls

| Area | Control | Where |
|---|---|---|
| Authentication | Payload Auth for staff only; 8h tokens, sessions table, 5 failed logins → 15 min lock; disabled accounts blocked in `beforeLogin` (generic message) | `collections/Users.ts` |
| Cookies | HttpOnly `payload-token`, `SameSite=Lax`, `Secure` in production | `Users.ts` auth.cookies |
| CSRF | Payload `csrf` allow-list = `NEXT_PUBLIC_SITE_URL`; cookie auth ignored for other origins. Public endpoints are cookie-less and idempotency-keyed | `payload.config.ts` |
| CORS | allow-list = site origin | `payload.config.ts` |
| Authorization | RBAC (super-admin, manager, staff, content-editor), collection + field level, least privilege; inactive users have no roles | `access/roles.ts`, collections |
| Role escalation | `roles`/`status` writable by Super Admin only; first user auto-promoted only when zero users exist | `Users.ts` |
| Local API | Calls on behalf of users/visitors use `overrideAccess: false`; trusted system writes are commented | `services/*`, `endpoints/*` |
| Price integrity | Strict Zod schema (unknown fields rejected), server pricing from CMS, read-only snapshot fields | `validators`, `services/bookings.ts`, `Bookings.ts` |
| Concurrency | Atomic conditional SQL for seats, voucher claim, voucher issuance, cancellation; unique indexes as backstop | `services/*`, DATABASE.md |
| Voucher secrecy | ~49-bit random codes, server-generated, bound to customer, rate-limited validation, codes redacted in audit logs | `lib/references.ts`, `services/vouchers.ts` |
| Enumeration | Booking references random; customer-bound vouchers look "not found" to others; no public listing of private collections | — |
| Rate limiting | Booking 5/10min/IP, voucher validate 10/10min/IP, public reads 120/min, staff actions 60/min/user, exports 10/10min/user | `lib/rate-limit.ts` |
| Spam | Honeypot `website` field on booking | `validators` |
| SQL injection | Payload query builder + parameterized raw SQL only (`?` args, constant table names) | `services/sql.ts` |
| XSS | React escaping; no `dangerouslySetInnerHTML`; rich text rendered via Payload Lexical converters (Antigravity: keep it that way) | — |
| Uploads | Raster images only (JPEG/PNG/WebP/AVIF — **no SVG**), 8 MB limit, re-encoded to WebP by Sharp | `Media.ts`, `payload.config.ts` |
| Errors | Uniform envelope, Vietnamese safe messages, internal errors logged server-side only | `endpoints/index.ts` |
| Secrets | Validated at startup (names only in errors); no `NEXT_PUBLIC_` secrets; `.env` git-ignored | `lib/env.ts` |
| Headers | nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy, Permissions-Policy, HSTS (prod), no `X-Powered-By` | `next.config.ts` |
| Audit | Create/update/delete on users, customers, bookings, exchanges, vouchers, rules, workshops, sessions, products, orders, pages; voucher issuance; CSV exports. Sensitive keys redacted (passwords, hashes, tokens, phone, email, names, notes, voucher codes) | `hooks/audit.ts` |
| CSV export | Manager+ only, re-applies access control, formula-injection neutralized, UTF-8 BOM, row cap 10 000, audit-logged | `services/exports.ts`, `lib/csv.ts` |
| Attack surface | GraphQL disabled; sample routes removed | `payload.config.ts` |

## Known limitations / TODO

1. **Rate limiting is per instance (in-memory).** On Vercel serverless it is best-effort. Before
   launch add Vercel Firewall rate-limit rules for `/api/public/*` and `/api/users/login`, or a shared
   store (Upstash Redis).
2. **Content-Security-Policy not set** — needs the final list of script/style/image sources from
   Antigravity (Next inline runtime requires nonces or `'unsafe-inline'` for styles). Add before launch.
3. **No email adapter** — password reset emails are printed to the server console. Configure an email
   adapter (e.g. Resend/SMTP) before production.
4. **Remote Turso not verified** (see DATABASE.md).
5. **npm audit (2026-12-02): 8 advisories (5 moderate, 3 high), 0 critical** after upgrading sharp
   0.35.6 and vitest 4.1.12. Remaining are upstream and not directly fixable without breaking Payload:
   `happy-dom` via `@lexical/headless` ← `@payloadcms/richtext-lexical` (server-side HTML conversion;
   we never feed untrusted HTML to it), and `esbuild`/`drizzle-kit` (dev-time migration tooling,
   dev-server only issue). Track Payload patch releases and re-run `npm audit`.
6. Privacy notice / consent text for the booking form is a content task (Antigravity + owner).
7. Customer data retention period is undefined — needs an owner decision.

## Rules for future changes

- New endpoint: validate with Zod (`.strict()`), authorize explicitly, rate-limit, use the `handle()`
  wrapper, document in API.md, add tests for unauthorized access.
- Never return Payload errors verbatim to the public; never log request bodies containing PII.
- Never weaken an access function to "make the UI work" — add a dedicated server endpoint instead.
