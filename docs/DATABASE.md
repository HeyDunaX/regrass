# Database

Primary database: **Turso (libSQL)** via the official `@payloadcms/db-sqlite` 3.94.2 adapter
(`@libsql/client` 0.14). Local dev/test use a libSQL **file**. Schema source of truth: Payload
collections → migrations in `src/migrations/` (initial: `20261202_143639_initial`).

## Compatibility proof of concept (`npm run db:poc`)

Run 2026-12-02 against a **fresh local libSQL file** (`data/poc.db`, SQLite 3.45.1) — **8/8 passed**:

| Check | Result |
|---|---|
| Connectivity | PASS |
| Migrations generated + executed (`payload migrate`) | PASS |
| CRUD + relationship population (workshop → session) | PASS |
| Unique constraint (`customers.phone`) rejects duplicates | PASS |
| Indexes present on critical tables (26) | PASS |
| Transaction semantics: libSQL `batch(…, 'write')` rolls back on failure | PASS |
| Concurrent writes: 20 parallel seat reservations on capacity 5 → exactly 5 | PASS |
| Auth DB operations (create user, login, wrong password rejected, sessions) | PASS |

**Remote Turso: BLOCKED — not verified.** No Turso credentials or CLI were available. Local-file
success does not prove remote compatibility. To verify:

```bash
turso db create reglass-poc && turso db tokens create reglass-poc
DATABASE_URL=libsql://reglass-poc-<org>.turso.io DATABASE_AUTH_TOKEN=<token> POC_ALLOW=true npm run migrate
DATABASE_URL=libsql://reglass-poc-<org>.turso.io DATABASE_AUTH_TOKEN=<token> POC_ALLOW=true npm run db:poc
```
Report is written to `data/db-poc-report.json`. Known considerations for remote: higher latency per
statement (prefer the region nearest Vercel, e.g. `aws-ap-southeast-1` Singapore); WAL/busy_timeout
options are applied only to local files; each atomic `UPDATE … RETURNING` is one round trip.

## Transactions & concurrency

Payload's SQLite adapter ships with `transactionOptions: false` and the docs recommend keeping it
off (locking issues). Consequence: a multi-step Local API sequence is **not** atomic. RE:GLASS
therefore protects every invariant with **single-statement conditional updates** (atomic in SQLite
and Turso) plus **compensating actions**:

| Invariant | Statement (simplified) |
|---|---|
| No overbooking | `UPDATE workshop_sessions SET booked_seats = booked_seats + n WHERE id=? AND status='open' AND starts_at > now AND booked_seats + n <= capacity RETURNING …` |
| Voucher used ≤ usage_limit | `UPDATE vouchers SET redemption_count = redemption_count+1, status = CASE … WHERE code=? AND status='active' AND redemption_count < usage_limit AND (expires_at IS NULL OR expires_at > now) AND (customer_id IS NULL OR customer_id=?) RETURNING …` |
| One voucher per exchange | `UPDATE bottle_exchanges SET status='voucher-issued' WHERE id=? AND status='verified' AND accepted_quantity>0 RETURNING …` + unique index `vouchers.bottle_exchange_id` |
| Seats released once on cancel | `UPDATE bookings SET seats_released=1 WHERE id=? AND seats_released=0 RETURNING …` |
| Retry-safe booking | unique `bookings.idempotency_key` |
| One voucher per booking | unique `voucher_redemptions.booking_id` |

Raw SQL touches only Payload-owned tables; column names are guarded by `tests/int/schema.int.spec.ts`.

## Collections (14) + globals (4)

| Collection | Purpose | Key constraints / indexes |
|---|---|---|
| `users` | Staff auth (roles, status) | unique email; roles saved to JWT |
| `customers` | Name, phone, optional email, notes; joins to bookings/exchanges | unique `phone` (normalized `0xxxxxxxxx`), unique `customerCode` |
| `workshops` | Packages Basic/Flower/Premium | unique `slug`, unique `tier`; `isActive` index |
| `workshop-sessions` | Scheduled occurrences | `workshop`, `startsAt`, `status` indexes; `bookedSeats` service-only |
| `bookings` | Registrations with price snapshots | unique `reference`, unique `idempotencyKey`; indexes on status, paymentStatus, workshopTier, sessionStartsAt, customer, session |
| `bottle-exchanges` | Bottle intake & staff verification | unique `reference`; status index |
| `discount-rules` | Versioned discount table | version, isActive indexes |
| `vouchers` | Issued codes + snapshots | unique `code`, unique `bottleExchange`; status, expiresAt indexes |
| `voucher-redemptions` | Immutable usage ledger | unique `booking` |
| `products` | Handmade products | unique `slug`; category, isActive |
| `orders` | Product orders with line snapshots | unique `reference` |
| `media` | Images + provenance (source, aiGenerated, prompt, manifest id, approval) | — |
| `pages` | Block-based pages with drafts/versions | unique `slug` |
| `audit-logs` | Append-only sanitized audit trail | actor, action, targetCollection indexes |

Globals: `site-settings` (branding, contact, social), `header`, `footer`, `homepage`.

## Deletion policy

- Vouchers, voucher redemptions, audit logs: **never deletable** (denied for everyone).
- Bookings, customers, exchanges, orders, users, workshops, sessions, products, pages, media:
  delete = **Super Admin only**; prefer status changes (cancelled/void/inactive).
- Payload generates `ON DELETE SET NULL` FKs; with required relationships this effectively blocks
  hard-deleting referenced parents — intended.

## Migration workflow

1. Edit collection → `npm run generate:types` → `npm run migrate:create <name>`.
2. Review generated SQL (SQLite table rebuilds can drop data — check carefully).
3. `npm run migrate` locally; run tests.
4. Staging/POC Turso → then production with owner approval. Never `migrate:fresh`/`migrate:reset`
   or `PAYLOAD_DROP_DATABASE` against production.
