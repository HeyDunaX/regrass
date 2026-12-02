# API

Base: same origin, `/api`. JSON in/out (`Content-Type: application/json` required for POST).
Custom endpoints are defined in `src/endpoints/index.ts`. Payload's generated REST API
(`/api/<collection>`) is also available and enforces the same collection access control.
GraphQL is disabled.

**Envelope**
- success: `{ "data": … }`
- error: `{ "error": { "code": "<CODE>", "message": "<Vietnamese, safe to show>", "details"?: … } }`
- All custom responses: `Cache-Control: no-store`. No stack traces or internal messages are returned.

**Error codes → HTTP:** `VALIDATION` 400 · `UNAUTHORIZED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 ·
`SESSION_UNAVAILABLE` 409 · `SESSION_FULL` 409 (`details.remaining`) · `EXCHANGE_NOT_VERIFIED` 409 ·
`EXCHANGE_ALREADY_ISSUED` 409 · `INVALID_TRANSITION` 409 · `VOUCHER_INVALID` / `VOUCHER_USED` /
`VOUCHER_EXPIRED` / `NO_DISCOUNT` 422 · `RATE_LIMITED` 429 (`Retry-After`) · `INTERNAL` 500.

## Public

### `GET /api/public/workshops`
Active packages, sorted. Rate limit 120/min/IP.
```json
{ "data": [ { "id": 2, "name": "Flower", "slug": "flower", "tier": "flower", "price": 119000,
  "summary": "…", "durationMinutes": null, "includedMaterials": [{ "id": "…", "item": "…" }],
  "featuredImage": null, "seo": {…} } ] }
```

### `GET /api/public/workshops/:id/sessions`
Upcoming sessions (status open/closed) with availability.
```json
{ "data": [ { "id": 7, "workshop": 2, "startsAt": "2027-01-10T02:00:00.000Z", "endsAt": "…",
  "capacity": 12, "bookedSeats": 5, "remainingSeats": 7, "status": "open", "location": null, "isBookable": true } ] }
```

### `POST /api/public/quote` — estimate only
Request `{ "workshopId": 2, "participants": 2, "declaredBottles": 3, "bringsBottles": true }`
Response `{ "data": { "unitPrice": 119000, "participants": 2, "subtotal": 238000, "discountAmount": 15000, "total": 223000, "currency": "VND", "isEstimate": true, "note": "Giá tạm tính…" } }`

### `POST /api/public/bookings` — authoritative booking
Rate limit 5 / 10 min / IP. Schema is **strict**: any extra field (e.g. `total`, `unitPrice`,
`discountAmount`) → 400.
```json
{
  "sessionId": 7,
  "participants": 2,
  "customer": { "fullName": "Nguyễn Văn A", "phone": "0912345678", "email": "" },
  "voucherCode": "RG-ABCDE-FGHJK",
  "customerNote": "…",
  "idempotencyKey": "uuid-v4 generated once per form submission",
  "website": ""
}
```
`201` (new) or `200` (replayed same `idempotencyKey`):
```json
{ "data": { "reference": "RGB-261202-7KX4QM", "status": "pending", "paymentStatus": "unpaid",
  "workshopName": "Flower", "sessionStartsAt": "…", "participants": 2, "unitPrice": 119000,
  "subtotal": 238000, "discountAmount": 15000, "total": 223000, "currency": "VND", "replayed": false } }
```
Errors: `VALIDATION`, `NOT_FOUND`, `SESSION_UNAVAILABLE`, `SESSION_FULL`, `VOUCHER_*`, `RATE_LIMITED`.
UI guidance: disable the submit button while pending; on network error retry with the **same**
`idempotencyKey`; keep form values on error; never show success without a `201/200`.
`website` is a honeypot — keep it hidden and empty.

### `POST /api/public/vouchers/validate`
Rate limit 10 / 10 min / IP. Request `{ "code": "RG-…", "phone"?: "09…" }`.
`{ "data": { "valid": true, "discountAmount": 15000, "expiresAt": null } }` or
`{ "data": { "valid": false, "reason": "not_found" | "used" | "expired" | "void" } }`.
A voucher bound to another customer reports `not_found`. Final check happens at booking time.

## Staff (authenticated)

Auth: Payload session cookie (`payload-token`, HttpOnly, SameSite=Lax, Secure in prod) — requests
from the admin/same origin; Payload validates `Origin` against the CSRF allow-list. Or
`Authorization: JWT <token>` from `POST /api/users/login`.

| Method & path | Roles | Body | Result |
|---|---|---|---|
| `POST /api/staff/bottle-exchanges/:id/verify` | staff, manager, super-admin | `{ acceptedQuantity, rejectedQuantity?, rejectionReason?[], inspectionNote? }` | `{ id, reference, status: verified\|rejected, acceptedQuantity }` |
| `POST /api/staff/bottle-exchanges/:id/issue-voucher` | staff, manager, super-admin | `{ expiresAt?: ISO }` | `201 { id, code, discountAmount, expiresAt }` |
| `POST /api/staff/bookings/:id/confirm` | staff, manager, super-admin | `{}` | `{ id, reference, status }` |
| `POST /api/staff/bookings/:id/cancel` | staff, manager, super-admin | `{ reason? }` | `{ id, reference, status }` |
| `GET /api/staff/exports/bookings.csv?where[...]` | manager, super-admin | — | `text/csv; charset=utf-8` (UTF-8 BOM), audit-logged |

The CSV `where` uses Payload's query syntax (same as the admin list URL), e.g.
`?where[status][equals]=confirmed&where[sessionStartsAt][greater_than_equal]=2027-01-01`.
Columns: Mã đăng ký, Tên khách, Số điện thoại, Gói workshop, Ngày workshop, Số người, Số chai hợp lệ,
Mã voucher (managers), Tạm tính, Giảm giá, Thành tiền, Trạng thái, Thanh toán, Ngày đăng ký.

## Payload REST (generated)

Public read: `workshops` (active), `workshop-sessions` (open/closed), `products` (active), `pages`
(published), `media`, globals. Everything else returns **403** to anonymous users. `create` on
`bookings`, `vouchers`, `voucher-redemptions`, `audit-logs` is denied for everyone (service-only).
