# RE:GLASS — Design System & Responsive Specification

> Tài liệu yêu cầu triển khai cho Claude Code và Antigravity. Áp dụng cho toàn bộ website RE:GLASS, ưu tiên trải nghiệm khách hàng và đồng bộ nhận diện trong CMS. Ngôn ngữ giao diện mặc định: tiếng Việt.

## 1. Art direction

- Website tham khảo chính: https://iwasproducts.com/en-us
- Phong cách: **Bold Sustainable Editorial + Artisan E-commerce**. Tập trung vào typography mạnh, hình ảnh thủ công lớn, bố cục editorial, khoảng trắng và câu chuyện vòng đời mới của chai thủy tinh.
- Chỉ lấy cảm hứng từ IWAS; không sao chép logo, mã nguồn, ảnh hay bố cục nguyên bản.
- Sử dụng ảnh AI được tạo riêng cho RE:GLASS qua công cụ sinh ảnh khả dụng của Antigravity; không dùng ảnh stock hoặc hotlink. Ghi nguồn tạo ảnh, alt text và vị trí sử dụng vào image manifest; ảnh minh họa không được trình bày như ảnh sự kiện thực tế.
- Không biến trang khách hàng thành dashboard SaaS: hạn chế card bo góc quá lớn, gradient, glassmorphism, hiệu ứng trang trí dư thừa.
- Giữ nguyên kiến trúc Next.js, Tailwind CSS, shadcn/ui, Payload CMS và Turso đã chọn; không thay đổi business logic chỉ để phục vụ UI.

## 2. Color palette — màu thương hiệu đã chốt

| Token | Tên | HEX | Vai trò |
|---|---|---|---|
| `brand-forest` | Forest | `#203D2B` | Màu chủ đạo, CTA chính, footer, tiêu đề |
| `brand-olive` | Olive | `#CBD5A5` | Nền phụ, nhãn, khối storytelling |
| `brand-cream` | Cream | `#F5F1E8` | Nền website chính, khoảng trắng ấm |
| `brand-amber` | Amber | `#C18B4D` | Điểm nhấn, icon, chi tiết thủy tinh |
| `brand-ink` | Ink | `#20201E` | Văn bản, tiêu đề và viền tương phản |

### Nguyên tắc phối màu

- Cream là nền mặc định; Ink là chữ nội dung; Forest cho tiêu đề, liên kết và CTA.
- CTA chính: Forest nền, Cream chữ. CTA phụ: nền trong suốt hoặc Cream, chữ và viền Forest.
- Olive dùng làm nền với chữ Forest hoặc Ink; Amber dùng làm nền điểm nhấn với chữ Ink hoặc Forest (ưu tiên Ink).
- Không dùng Amber làm chữ nhỏ trên Cream, hoặc Cream làm chữ trên Amber: độ tương phản không đạt yêu cầu chữ thường. Không dùng Olive làm chữ trên Cream.
- Không đổi 5 mã HEX thương hiệu. Có thể bổ sung màu ngữ nghĩa cho lỗi/cảnh báo/thành công trong CMS và biểu mẫu, nhưng phải khai báo token riêng, không thay thế palette.
- Trạng thái hover, focus, disabled không chỉ phân biệt bằng màu. Focus ring rõ ràng, có offset; trạng thái lỗi có icon và thông báo văn bản.
- Kiểm tra WCAG 2.2 AA: chữ thường tối thiểu 4.5:1; chữ lớn tối thiểu 3:1; thành phần giao diện và focus indicator phù hợp yêu cầu tương phản. Kiểm tra cả chữ trên ảnh và các trạng thái tương tác.

### CSS tokens đề xuất

```css
:root {
  --brand-forest: #203D2B;
  --brand-olive: #CBD5A5;
  --brand-cream: #F5F1E8;
  --brand-amber: #C18B4D;
  --brand-ink: #20201E;
  --site-bg: var(--brand-cream);
  --site-fg: var(--brand-ink);
  --site-primary: var(--brand-forest);
  --site-primary-fg: var(--brand-cream);
  --site-secondary: var(--brand-olive);
  --site-secondary-fg: var(--brand-forest);
  --site-accent: var(--brand-amber);
  --site-accent-fg: var(--brand-ink);
  --radius-control: 0.375rem;
  --radius-card: 0.5rem;
  --space-gutter: clamp(1rem, 3vw, 4rem);
  --space-section: clamp(3rem, 7vw, 7rem);
}
```

Map các token vào Tailwind và shadcn/ui theo phiên bản hiện có; tránh hardcode màu rải rác. Scope theme frontend để không phá CSS nội bộ của Payload Admin.

## 3. Typography — đề xuất chốt để triển khai

Định hướng font mới phù hợp vibe IWAS mạnh mẽ hơn phương án Playfair Display trước đó. Đây là đề xuất riêng của RE:GLASS, không khẳng định là font IWAS đang sử dụng.

| Vai trò | Font | Weight | Ghi chú |
|---|---|---|---|
| Display / Hero / H1–H3 | **Be Vietnam Pro** | 700–900 | Sans-serif đậm, rõ dấu tiếng Việt |
| Body / UI / CMS | **Be Vietnam Pro** | 400–600 | Đọc tốt, đồng bộ với tiêu đề |
| Editorial accent (tùy chọn) | **Playfair Display** | 500–600 | Chỉ dùng cho câu trích dẫn hoặc tagline ngắn; không bắt buộc |

Ưu tiên một font chính để giảm tải. Nếu dùng font phụ, phải kiểm tra đầy đủ glyph tiếng Việt, dấu trên chữ hoa và license. Dùng `next/font` hoặc WOFF2 tự lưu hợp lệ; tránh tải font từ CDN tại runtime nếu có thể. Fallback: `Arial, system-ui, sans-serif`. Không sử dụng font giả đậm hoặc giả nghiêng nếu có file font tương ứng.

### Fluid type scale

| Token | Kích thước CSS | Line-height | Weight |
|---|---|---|---|
| Display | `clamp(2.5rem, 1.3rem + 5vw, 6rem)` | 1.12 | 800–900 |
| H1 | `clamp(2rem, 1.35rem + 3vw, 4.5rem)` | 1.18 | 800 |
| H2 | `clamp(1.75rem, 1.2rem + 2vw, 3rem)` | 1.22 | 700–800 |
| H3 | `clamp(1.25rem, 1rem + 1vw, 1.75rem)` | 1.35 | 700 |
| Lead | `clamp(1.125rem, 1rem + .5vw, 1.375rem)` | 1.6 | 400–500 |
| Body | `1rem` | 1.65 | 400 |
| Small / Caption | `.875rem` | 1.5 | 400–500 |
| Label / Button | `.875rem–1rem` | 1.4 | 600–700 |

- Giữ root font-size mặc định trình duyệt; không khóa zoom. Không dùng font-size nhỏ hơn 16px cho input trên mobile để tránh iOS tự zoom khi focus.
- Display có thể dùng letter-spacing khoảng -0.025em; body giữ normal; nhãn uppercase chỉ dùng ngắn, tracking khoảng 0.04em. Không ép chữ quá sát làm khó đọc dấu tiếng Việt.
- Đoạn văn dài giới hạn khoảng 60–70 ký tự mỗi dòng; trên mobile để tự xuống dòng. Không cắt dấu, không khóa chiều cao tiêu đề và không ép nowrap cho nội dung tiếng Việt.
- Chỉ một H1 mô tả chủ đề mỗi trang, H2/H3 theo đúng cấp nội dung. Giá tiền dùng số tabular nếu font hỗ trợ; hiển thị nhất quán dạng `119.000đ`.

## 4. Responsive — yêu cầu bắt buộc, mobile-first

Không chỉ thu nhỏ desktop. Mỗi breakpoint phải có bố cục, thứ tự thông tin, điều hướng và thao tác phù hợp. Các mốc sau dùng theo CSS pixel, không dựa trên tên thiết bị.

| Viewport | Grid tham chiếu | Gutter | Bố cục |
|---|---|---|---|
| 320–479px | 4 cột | 16px | 1 cột chính, navigation dạng drawer, CTA đầy chiều rộng |
| 480–639px | 4 cột | 20px | 1 cột chính; 2 cột sản phẩm nếu nội dung đủ rộng |
| 640–767px | 8 cột | 24px | 2 cột card phù hợp; form dài vẫn 1 cột |
| 768–1023px | 8 cột | 24–32px | Tablet; 2 cột; hero split khi đủ chỗ |
| 1024–1279px | 12 cột | 32–40px | Desktop nhỏ; 3 cột workshop, form + summary |
| 1280–1535px | 12 cột | 40–48px | Desktop; editorial split, 3–4 cột sản phẩm |
| >=1536px | 12 cột | 48–64px | Container nội dung tối đa 1440px, căn giữa |

Dùng breakpoint Tailwind hiện có nếu phù hợp (`sm:640`, `md:768`, `lg:1024`, `xl:1280`, `2xl:1536`); bổ sung mốc 480 khi thực sự cần. Mốc chuyển layout phụ thuộc độ rộng nội dung, không bắt buộc mọi component đổi cùng lúc. Grid dùng `minmax(0, 1fr)`, flex children có `min-width: 0`, ảnh `max-width:100%`; không dùng `overflow-x:hidden` để che lỗi layout.

### 4.1 Header, navigation, footer

- Desktop: logo, menu, CTA đặt lịch; chỉ hiển thị menu đầy đủ khi mọi mục vừa hàng. Tablet/mobile: logo + nút menu và CTA nếu đủ chỗ; drawer có nút đóng, Escape, focus trap, trả focus, khóa scroll nền phù hợp.
- Vùng chạm mục tiêu tối thiểu 44×44 CSS px cho điều khiển chính; khoảng cách đủ để tránh bấm nhầm.
- Header sticky không che anchor, focus hoặc nội dung. Tính `scroll-margin-top`; cân nhắc safe-area trên thiết bị có notch.
- Footer desktop nhiều cột, mobile xếp dọc theo nhóm; email và đường dẫn dài tự xuống dòng.

### 4.2 Hero, editorial, storytelling

- Desktop: ảnh lớn full-bleed hoặc split 55/45; title đậm và CTA rõ. Tablet: split chỉ khi cả hai phần đủ rộng; nếu không xếp dọc.
- Mobile: ưu tiên headline, mô tả, CTA chính, rồi ảnh (hoặc ảnh trước nếu không làm CTA biến mất khỏi vùng nhìn đầu). Không nhúng chữ vào ảnh. Không khóa hero theo `100vh`; tránh cắt nội dung khi màn hình thấp.
- Tạo crop mobile riêng nếu ảnh desktop không giữ được chủ thể; hero 16:9 desktop, 4:5 hoặc 3:4 mobile tùy ảnh.
- Storytelling bất đối xứng desktop nhưng giữ thứ tự DOM và thứ tự đọc hợp lý khi chuyển về một cột. Không để hiệu ứng scroll khiến nội dung biến mất khi JavaScript lỗi.

### 4.3 Workshop và sản phẩm

- Workshop: 1 cột mobile, 2 cột tablet, 3 cột desktop; không ép ba gói trên màn hình hẹp.
- Sản phẩm: 1–2 cột mobile tùy chiều rộng card, 2–3 tablet, 3–4 desktop. Ảnh 4:5, giữ tỷ lệ và điểm crop nhất quán.
- Giá, tên gói, quyền lợi, CTA phải đọc được đầy đủ, không truncate thông tin thiết yếu. Dùng grid/flex để căn CTA giữa các card, không khóa chiều cao văn bản.
- Bộ lọc mobile mở drawer hoặc sheet; desktop có sidebar/toolbar. Trạng thái lọc rõ ràng, có nút xóa bộ lọc.

### 4.4 Trang Đổi chai nhận ưu đãi

- Hero nêu rõ ưu đãi tối đa 30.000đ; CTA dẫn đến máy tính hoặc đăng ký.
- Quy trình 5 bước: timeline dọc trên mobile; grid/timeline ngang trên desktop nếu đủ chỗ. Số bước và nội dung luôn hiển thị.
- Tiêu chuẩn chai: nhóm hợp lệ/không hợp lệ xếp dọc mobile, song song desktop. Không chỉ phân biệt bằng màu.
- Bảng ưu đãi: dùng bảng semantic, 2–3 cột gọn; trên màn hình nhỏ có thể chuyển thành danh sách hàng có nhãn rõ ràng. Không ẩn mốc ưu đãi.
- Máy tính: mobile một cột, kết quả ngay sau trường nhập; desktop form + summary. Giá và ưu đãi cập nhật tức thời, thông báo kết quả phù hợp cho screen reader (`aria-live` khi cần).
- Giữ nguyên bảng ưu đãi 0/5.000/10.000/15.000/20.000/30.000đ theo số chai 0/1/2/3/4/5+; giảm một lần mỗi đơn theo đặc tả hiện tại. Mã thực tế chỉ cấp khi nhân viên xác nhận; tính toán frontend chỉ là dự kiến.

### 4.5 Đăng ký workshop, voucher, checkout

- Mobile: form một cột, label nằm trên input, CTA full width; desktop có summary bên cạnh. Sticky summary chỉ dùng khi không che nội dung; mobile đặt inline hoặc dùng thanh tổng tiền không che nút và lỗi.
- Form hỗ trợ bàn phím, autofill và `inputmode` phù hợp; không dùng placeholder thay label. Field lỗi hiển thị cạnh input và có liên kết accessibility.
- Date picker phải dùng được bằng chạm và bàn phím; trên màn hình nhỏ không tràn viewport. Cho nhập ngày bằng phương án phù hợp khi calendar khó thao tác.
- Khi submit: loading, chống gửi trùng, success, error và retry; giữ thông tin hợp lệ khi lỗi. Server xác nhận giá, voucher, số chỗ và quyền truy cập; không tin dữ liệu giá từ client.

### 4.6 Admin CMS (Payload)

- Giữ các chức năng admin native; tùy chỉnh nhận diện có kiểm soát, không làm mất accessibility của CMS.
- Sidebar desktop; trên mobile dùng drawer. Dashboard KPI 1–2 cột mobile, 2–4 desktop tùy độ rộng.
- Danh sách đăng ký: desktop data table có lọc/tìm kiếm/sắp xếp/phân trang; mobile ưu tiên mã đơn, tên khách, gói, trạng thái và nút xem chi tiết. Nếu cần bảng rộng, chỉ cuộn ngang trong vùng bảng có nhãn, không cuộn cả trang.
- Bộ lọc ngày, gói, trạng thái và thao tác xuất CSV (Excel nếu triển khai) phải dùng được trên mobile/tablet. Không giấu chức năng quản trị quan trọng ở breakpoint nhỏ.
- Dữ liệu cá nhân và export chỉ dành cho admin có quyền; không đưa vào frontend công khai. Dữ liệu thống kê phải lấy từ Turso, không dùng số liệu giả ở production.

## 5. Accessibility, motion và performance

- Mục tiêu WCAG 2.2 AA: semantic HTML, landmark, skip link, keyboard navigation, focus visible, alt text, tên nút/icon rõ ràng, trạng thái lỗi dễ hiểu. `lang="vi"` cho tài liệu tiếng Việt.
- Kiểm tra zoom 200% và reflow ở 320 CSS px (tương đương 400% trên viewport 1280px); ngoại lệ bảng hai chiều có vùng cuộn riêng. Không khóa pinch zoom.
- Animation ngắn, có mục đích, ưu tiên opacity/transform; hỗ trợ `prefers-reduced-motion`. Không bắt buộc smooth scroll, parallax hoặc marquee; nội dung chuyển động tự động cần có khả năng dừng khi áp dụng.
- Dùng Next Image với `sizes` đúng breakpoint, kích thước/aspect ratio chống CLS, ưu tiên tải ảnh LCP duy nhất theo API phiên bản đang dùng; lazy-load ảnh dưới fold. Tối ưu WebP/AVIF bằng Sharp hoặc pipeline hiện có.
- Mục tiêu Core Web Vitals production tại percentile 75: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1; đo thực tế khi có dữ liệu, dùng Lighthouse lab để phát hiện hồi quy, không coi điểm lab là bảo đảm.

## 6. Checklist kiểm thử và tiêu chí nghiệm thu

Kiểm thử bằng Playwright và trình duyệt thật nếu có, gồm các viewport (width × height):

- 320×568, 360×800, 375×667, 390×844, 414×896, 480×800.
- 640×960, 768×1024, 820×1180, 1024×768.
- 1280×720, 1366×768, 1440×900, 1920×1080.
- Mobile landscape (844×390), tablet landscape, màn hình thấp, zoom 200% và reflow 320px.
- Chromium, Firefox, WebKit; kiểm tra Safari iOS/Chrome Android thật nếu có điều kiện (emulation không thay thế hoàn toàn thiết bị thật).

### Acceptance checklist

- [ ] Không có horizontal overflow toàn trang, overlap, chữ bị cắt hoặc CTA bị che.
- [ ] Header/menu, drawer, modal, date picker và footer hoạt động bằng chạm và bàn phím.
- [ ] Tiếng Việt đầy đủ dấu; font fallback và text zoom không phá bố cục.
- [ ] Tất cả màu thương hiệu đúng HEX; contrast đạt yêu cầu trên mọi trạng thái.
- [ ] Ảnh AI đúng tỷ lệ, crop chủ thể hợp lý, alt text phù hợp, không hotlink.
- [ ] Bảng giá, quy trình đổi chai, tiêu chuẩn và máy tính ưu đãi đọc được trên 320px.
- [ ] Booking/voucher chạy đúng với 0–5+ chai, dữ liệu lỗi, hết chỗ, mã không hợp lệ và submit trùng.
- [ ] Admin lọc, xem chi tiết, cập nhật trạng thái và xuất dữ liệu theo quyền trên desktop/mobile.
- [ ] Loading, empty, error, success và nội dung dài từ CMS không phá layout.
- [ ] Kiểm tra axe hoặc công cụ accessibility tương đương; kiểm tra bàn phím thủ công.
- [ ] Chạy lint, typecheck, unit tests, Playwright và production build; lưu ảnh chụp các breakpoint chính, ghi lỗi còn tồn tại.

## 7. Bàn giao cho Claude Code và Antigravity

**Claude Code:** tạo design tokens, cấu hình font, theme frontend/shadcn, layout primitives, cấu hình CMS an toàn, quy tắc trong AGENTS.md/CLAUDE.md và khung kiểm thử. Không cần hoàn thiện tất cả trang.

**Antigravity:** đọc tài liệu này cùng PRD và tài liệu đổi chai; phân tích IWAS, tạo art direction và ảnh AI riêng, triển khai UI theo token, kết nối Payload/Turso, kiểm thử tất cả breakpoint và sửa lỗi trước khi bàn giao.

**Nguyên tắc:** không tự đổi palette, không khởi tạo lại dự án, không thay database hoặc logic ưu đãi, không tuyên bố test đã đạt nếu chưa chạy. Nếu cần thay font hoặc breakpoint, ghi lý do và tác động vào tài liệu. Font, type scale và breakpoint trong tài liệu này là lựa chọn thiết kế đề xuất; năm mã màu là yêu cầu đã được người dùng chốt.
