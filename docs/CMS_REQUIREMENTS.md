# CMS (Payload Admin) — requirements & how-to

Admin URL: `/admin` (Vietnamese UI by default, English available). Groups in the sidebar:
**Vận hành** (Đăng ký workshop, Phiếu đổi chai, Khách hàng) · **Workshop** (Gói, Buổi) · **Ưu đãi**
(Voucher, Lượt dùng voucher, Bảng ưu đãi) · **Cửa hàng** (Sản phẩm, Đơn hàng) · **Nội dung**
(Trang, Thư viện ảnh) · **Cấu hình** (globals) · **Hệ thống** (Tài khoản, Nhật ký).

## Role matrix

| Capability | Super Admin | Manager | Staff | Content Editor |
|---|:-:|:-:|:-:|:-:|
| Users, roles, account status | ✔ | own profile | own profile | own profile |
| Workshops & sessions (create/edit) | ✔ | ✔ | view | view (public data) |
| Bookings: view/search/filter | ✔ | ✔ | ✔ | — |
| Bookings: confirm/cancel/complete | ✔ | ✔ | ✔ | — |
| Bookings: payment status | ✔ | ✔ | — | — |
| Customers: view/search/edit | ✔ | ✔ | ✔ | — |
| Bottle exchanges: create/verify | ✔ | ✔ | ✔ | — |
| Issue voucher | ✔ | ✔ | ✔ | — |
| Void voucher / set expiry | ✔ | ✔ | — | — |
| Discount rules | ✔ | ✔ | view | — |
| CSV export | ✔ | ✔ | — | — |
| Audit logs (read) | ✔ | ✔ | — | — |
| Products, pages, media, globals | ✔ | ✔ | — | ✔ |
| Orders | ✔ | ✔ | — | — |
| Hard delete | ✔ (not vouchers/redemptions/audit) | — | — | — |

## Required admin operations → where

| Requirement | How |
|---|---|
| View registrations | Vận hành → Đăng ký workshop (columns: mã, khách, gói, ngày, số người, thành tiền, trạng thái, thanh toán) |
| Search customers | Khách hàng — search by name, phone, code, email |
| Filter bookings by date / package / status / payment | List "Filters": `Ngày workshop` (sessionStartsAt), `Gói` (workshopTier), `Trạng thái`, `Thanh toán` |
| Participant quantities | `Số người` column; session `Đã đặt / Sức chứa` |
| Confirm / cancel bookings | Edit booking → change `Trạng thái` (invalid transitions are rejected; cancel releases seats) |
| Manage sessions | Workshop → Buổi workshop (capacity cannot go below booked seats) |
| Verify bottles | Phiếu đổi chai → enter accepted/rejected quantities + reasons → status `Đã xác minh` or `Từ chối` → Save |
| Issue voucher | On a verified exchange: sidebar button **Cấp voucher** |
| Manage vouchers | Ưu đãi → Voucher (void / expiry only) |
| Products & media | Cửa hàng → Sản phẩm; Nội dung → Thư viện ảnh |
| Website content | Nội dung → Trang (drafts + versions); Cấu hình → globals |
| Export | Bookings list → **Xuất CSV (theo bộ lọc hiện tại)** (managers) |

## Import/Export plugin evaluation

`@payloadcms/plugin-import-export` 3.94.2 was evaluated: it exports collection fields (CSV/JSON) via
the jobs queue from the list view. It was **not adopted** for bookings because we need joined
columns (customer name/phone, workshop name), Vietnamese labels, voucher-code visibility by role,
spreadsheet formula-injection protection, and per-export audit entries. It can still be added later
for content collections (products/pages) if editors need bulk import.

## Dashboard (Antigravity — đã triển khai)

- **Nhận diện thương hiệu (`src/components/admin/AdminBrand.tsx`):** `AdminLogo` (`RE:GLASS — Quản trị vận hành & nội dung`) tại màn hình đăng nhập và thanh tiêu đề; `AdminIcon` (`R:G` trên nền Forest `#203D2B`) trên thanh điều hướng.
- **Bảng điều khiển KPI từ dữ liệu thực (`src/components/admin/AdminKpiDashboard.tsx`):** Server Component gắn tại `admin.components.beforeDashboard`, truy vấn trực tiếp libSQL/Turso bằng `payload.count(..., { user, overrideAccess: false })`:
  - Nhóm vận hành (`super-admin`, `manager`, `staff`): Đăng ký chờ xác nhận · Đăng ký đã xác nhận · Buổi sắp mở đăng ký · Phiếu đổi chai chờ kiểm tra · Voucher đang hiệu lực + nút mở nhanh quản lý/xuất CSV (chỉ hiển thị cho `manager`/`super-admin`).
  - Nhóm biên tập (`content-editor`): chỉ hiển thị KPI nội dung (Gói workshop đang mở · Sản phẩm đang bán · Tệp Thư viện ảnh · Trang đã xuất bản) — **tuyệt đối không lộ số liệu khách hàng hay đơn đăng ký**.
- **Giao diện responsive (`src/app/(payload)/custom.scss`):** lưới KPI 1→2→4→5 cột, giữ nguyên khả năng truy cập native của Payload (cả sáng/tối) và khóa cuộn ngang bên trong `.table-wrap` trên màn hình nhỏ.
