# Business rules

Source documents: `REGLASS_Doi_Chai_Uu_Dai.md` (latest discount table, §3), `REGLASS_DESIGN_SYSTEM.md`.
Code: `src/lib/pricing.ts`, `src/lib/status.ts`, `src/services/*`. All money = **integer VND**.

## 1. Workshop packages (seeded; editable by managers in CMS)

| Tier | Price / person | Includes |
|---|---:|---|
| Basic | 79.000đ | Glass bottle, paint & basic accessories, decoration guidance (no flowers by default) |
| Flower (main package) | 119.000đ | Bottle & tools, accessories, fresh/seasonal flowers, arrangement guidance |
| Premium | 159.000đ | Premium decoration materials, fresh or dried flowers, premium accessories, gift box, extra creative options |

No session dates, locations, addresses or customer data are seeded (none are confirmed).
Ready-made product prices mentioned in the brief (49.000 / 79.000 / 109.000 / 139.000đ) are **not**
seeded — product names/specs are unconfirmed.

## 2. Bottle discount table (version 1 — proposed)

| Accepted bottles | Discount |
|---:|---:|
| 0 | 0đ |
| 1 | 5.000đ |
| 2 | 10.000đ |
| 3 | 15.000đ |
| 4 | 20.000đ |
| 5 or more | 30.000đ (flat, not per bottle) |

- **Maximum 30.000đ per booking**, enforced in code (`MAX_BOTTLE_DISCOUNT_PER_BOOKING`) even if a CMS rule is misconfigured.
- Discount is applied **once per booking**, not per participant (`223.000đ` = Flower × 2 − 15.000đ).
- Discount never exceeds the subtotal (total ≥ 0).
- Table lives in `discount-rules` (versioned). The highest active version with `effectiveFrom ≤ now`
  is used at voucher issuance; the voucher stores the amount **snapshot** and `ruleVersion`.

## 3. Bottle acceptance (staff inspection)

Accepted: intact glass, no cracks/chips/sharp edges, emptied, clean, no hazardous residue, suitable
for cleaning and safe reuse. Rejected reasons recorded: damaged, dirty, hazardous, not-glass,
unsuitable, other. **Only staff** record `acceptedQuantity`; the customer-declared
`requestedQuantity` is informational and never used for vouchers.

## 4. Exchange methods

1. `exchange-for-discount` — hand in bottles, get a voucher, use a RE:GLASS bottle in the workshop.
2. `bring-own-bottle` — use your own verified bottle in the workshop.

## 5. Voucher lifecycle

```
exchange: requested ──staff verifies (accepted ≥ 1)──► verified ──"Cấp voucher"──► voucher-issued
              └──── staff rejects (accepted = 0) ─► rejected        └── cancelled
voucher:  active ──redeemed by a booking (atomic)──► redeemed
          active ──manager──► void            (expired = expiresAt passed; checked at use time)
```
- Code format `RG-XXXXX-XXXXX` (31-symbol alphabet, ~49 bits), generated server-side only.
- Usage limit 1 (default). Bound to the exchange's customer: another phone number cannot use it.
- Non-stacking: one voucher per booking (unique index).
- `RG-DEMO-3` in the brief is illustrative only and is rejected by the server.

## 6. Booking lifecycle

```
status:   pending ──► confirmed ──► completed
             │            ├──────► no-show
             └──► cancelled ◄─────┘
payment:  unpaid ──► paid ──► refund-pending ──► refunded
                       └──────────────────────► refunded
```
- Created only by the server: price from CMS, seats reserved atomically, voucher claimed atomically,
  snapshots stored (unit price, subtotal, discount, total, tier, session start, accepted bottles).
- Retry-safe with client `idempotencyKey` (UUID).
- Cancellation releases seats exactly once. Voucher redemption is flagged `booking-cancelled` for
  review — **not** automatically reinstated (policy unconfirmed).
- Staff: status transitions + internal note. Managers: also payment status. Financial fields are read-only for everyone.

## 7. Frontend estimate vs backend authority

- The public calculator may use `estimateQuote()` or `POST /api/public/quote` — label as **tạm tính**.
- If the customer chooses not to bring bottles, the effective bottle count is 0.
- Only `POST /api/public/bookings` produces an authoritative price; it ignores/rejects any client price.

## 8. UNCONFIRMED policies — need the owner's decision (do not present as official)

| # | Topic | Current implementation (safe default) |
|---|---|---|
| 1 | Prices & discount amounts | Seeded as proposed values; marked "chờ xác nhận" in rule notes |
| 2 | Discount per booking vs per person | Per booking |
| 3 | Does a personally reused bottle count toward the discount? | Staff decide by including it (or not) in `acceptedQuantity`; proposal says "yes, once" |
| 4 | Voucher expiry | None by default; optional `expiresAt` per voucher |
| 5 | Voucher transferability | Bound to the issuing customer |
| 6 | Cancellation / refund rules, voucher reinstatement on cancel | No automatic reinstatement; refunds tracked manually via payment status |
| 7 | Extra bottles beyond 5 | Accepted at staff discretion, no extra voucher/cash |
| 8 | Combining with other promotions | Not supported (one voucher per booking) |
| 9 | Bottle size/colour/label limits, intake schedule | Not enforced |
| 10 | Online payment method | Not implemented (paymentStatus managed manually) |
| 11 | Real address, hotline, opening hours, social accounts | Not seeded; UI shows "Đang cập nhật" |
| 12 | Session capacity per package, duration | Not seeded |
