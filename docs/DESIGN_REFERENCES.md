# Design references & Creative Direction — RE:GLASS

## 1. Nghiên cứu tham chiếu chính: IWAS (`https://iwasproducts.com/en-us`)

> **Chỉ trích xuất nguyên tắc thiết kế.** Không sao chép mã nguồn, logo, nhận diện thương hiệu, hình ảnh, văn bản hay bố cục nguyên bản từ IWAS. Không lưu ảnh chụp màn hình IWAS vào kho mã nguồn.

### Những điểm quan sát trực tiếp (Desktop 1440×900 & Mobile 390×844)

1. **Nhịp điệu khối màu đậm – sáng (Bold Color Blocking):**
   - Mở đầu bằng dải hero nền xanh rừng đậm có độ tương phản cao, kết hợp chữ kem lớn và ảnh vật liệu thủy tinh cỡ lớn bên phải.
   - Xen kẽ dứt khoát giữa các băng nền kem ấm (`warm off-white`) cho sản phẩm/câu chuyện và băng nền xanh đậm cho thông điệp cốt lõi, câu chuyện chất liệu và footer.
   - Không lạm dụng đổ bóng nặng, không dùng nền gradient sặc sỡ, không đóng khung mọi section thành thẻ bo góc kiểu SaaS.

2. **Kiến trúc Typography dẫn dắt bố cục (Typography-Led Editorial):**
   - Tỷ lệ chữ Display cực lớn (~100–116px trên desktop) đối lập rõ rệt với eyebrow tracking rộng và đoạn dẫn ngắn gọn (~16–18px).
   - Dùng nhấn nghiêng serif tinh tế cho các cụm từ giàu cảm xúc ngay trong tiêu đề sans-serif mạnh mẽ.
   - Chữ nền watermark độ mờ rất thấp ở các khối tối tạo chiều sâu thị giác tạp chí mà không gây nhiễu độ tương phản.

3. **Bố cục bất đối xứng & Đường dẫn kể chuyện đánh số (`01 · 02 · 03`):**
   - Hero desktop chia tỷ lệ bất đối xứng (~50/50 hoặc 55/45): trái là câu chuyện & CTA rõ ràng, phải là hình ảnh vật liệu có khung rộng, thở.
   - Khối giá trị cốt lõi xếp theo trục dọc có đường kẻ mảnh và số thứ tự lớn (`01`, `02`, `03`), mỗi điểm chỉ giữ một thông điệp ngắn và một nhãn chứng thực vật liệu.

4. **Trình bày sản phẩm & Ảnh thủ công trung thực:**
   - Khung ảnh dọc tỷ lệ nhất quán, nền ấm, viền mảnh, tên sản phẩm + giá rõ ràng, nút hành động căng đều đáy thẻ.
   - Ưu tiên ảnh ánh sáng tự nhiên tập trung vào chất liệu thủy tinh, độ dày, khúc xạ ánh sáng và bàn tay thủ công.

5. **Điểm cần làm tốt hơn IWAS cho RE:GLASS:**
   - Trên mobile của IWAS, tab nổi ("Reviews") bên cạnh trái có thể chạm vào nút CTA chính; **RE:GLASS tuyệt đối không dùng widget nổi che nút hoặc nội dung** (đạt WCAG 2.2 Focus Not Obscured).
   - IWAS hiển thị số liệu tác động lớn và đánh giá khách hàng sẵn có; **RE:GLASS tuyệt đối trung thực**, không bịa số chai đã cứu, không tạo đánh giá sao hay testimonial giả (tuân thủ `BUSINESS_RULES.md` và `IMAGE_STYLE_GUIDE.md`).

---

## 2. Định hướng sáng tạo gốc của RE:GLASS

**Chủ đề nghệ thuật:** *Bold Sustainable Editorial · Contemporary Vietnamese Craft Studio · Organic Modernism*

### Moodboard bằng ngôn từ
- **Cảm giác:** Một xưởng sáng tạo thủ công đương đại tại Việt Nam tràn ngập ánh nắng sớm qua ô cửa kính. Mặt bàn gỗ sáng mộc mạc, vải linen màu kem lì, chai thủy tinh trong/xanh rêu/hổ phách nguyên vẹn được sơn tay tông trầm ấm, cắm hoa cúc họa mi, cúc tana, lá dương xỉ và cỏ lau khô.
- **Nhịp màu (khóa cứng 5 mã HEX):**
  - `Forest #203D2B`: Nền các băng editorial trọng tâm (Hero trang chủ, Câu chuyện chất liệu, CTA chốt, Footer), tiêu đề chính trên nền sáng, nút CTA chính.
  - `Cream #F5F1E8`: Nền chủ đạo xuyên suốt website, khoảng trắng ấm, chữ trên nền Forest.
  - `Olive #CBD5A5`: Nền phụ cho các băng chương trình Đổi chai, gói Workshop, khối lưu ý và bề mặt chuyển nhịp.
  - `Amber #C18B4D`: Điểm nhấn có chọn lọc cho chỉ số bước (`01–05`), huy hiệu gói chủ lực, viền nhấn, chi tiết thủy tinh hổ phách (dùng chữ `Ink #20201E` khi làm nền; không dùng chữ nhỏ Amber trên nền Cream).
  - `Ink #20201E`: Toàn bộ văn bản nội dung chính (14.48:1 trên Cream) và viền tương phản.
- **Typography:**
  - `Be Vietnam Pro` (400–900): Font chính cho toàn bộ Display, H1–H3, body và UI. Dấu tiếng Việt sắc nét, không bị cắt dấu, dùng `tabular-nums` cho giá VND (`79.000đ`, `119.000đ`, `159.000đ`).
  - `Playfair Display` (italic 500–600): Chỉ dùng điểm xuyết có chủ đích cho cụm từ giàu chất thơ trong tiêu đề hoặc trích dẫn ngắn (ví dụ *"nở hoa"*, *"vòng đời mới"*).

---

## 3. Kiến trúc thông tin & Wireframe các trang chính

### Thanh điều hướng & Footer dùng chung
- **Announcement bar (mảnh, nền Forest, chữ Cream):** Giới thiệu nhanh chương trình Đổi chai ưu đãi đến 30.000đ kèm liên kết `/doi-chai`.
- **Sticky Header (nền Cream, viền hairline):** Logo chữ `RE:GLASS` trái · Menu 6 mục giữa (`Trang chủ`, `Giới thiệu`, `Workshop`, `Đổi chai nhận ưu đãi`, `Sản phẩm`, `Liên hệ`) có chỉ báo trang hiện tại `aria-current="page"` · CTA `Đăng ký workshop` (`/dang-ky`) phải · Drawer di động (Radix Dialog) dưới `1024px`.
- **Footer (nền Forest, chữ Cream):** Khẳng định thương hiệu & slogan `RECYCLE • RECREATE • RECONNECT`, 2 cột liên kết điều hướng nhanh (Khám phá / Hỗ trợ), cột liên hệ trung thực (chỉ hiển thị thông tin đã `verified`, còn lại hiển thị `"Đang cập nhật"`), dòng ghi chú minh họa ảnh AI & bản quyền.

### Trang chủ (`/`)
1. **Editorial Hero (nền Forest, split 55/45 desktop, stack ưu tiên CTA mobile):** Eyebrow + Display H1 *"Chai cũ nở hoa. Sáng tạo điều mới."* + mô tả giá trị thực của RE:GLASS + 2 CTA (`Khám phá workshop`, `Đổi chai nhận ưu đãi`) + ảnh AI `home-hero-bottles-bouquet` (desktop 16:9) / `home-hero-bottles-bouquet-m` (mobile 4:5) với `priority`.
2. **Giới thiệu ngắn thương hiệu & Vòng đời chai (nền Cream):** Bố cục editorial bất đối xứng giới thiệu tinh thần tái sử dụng chai thủy tinh + trục kể chuyện đánh số `01 Thu gom & làm sạch` → `02 Trang trí thủ công` → `03 Cắm hoa & mang về` kèm 3 ảnh `home-story-*`.
3. **Các gói Workshop (nền Olive):** Dữ liệu thật từ Payload CMS (`Basic 79.000đ`, `Flower 119.000đ — Gói chủ lực`, `Premium 159.000đ`), lưới 1/2/3 cột, ảnh 4:5 đồng nhất ánh sáng, danh sách vật liệu bao gồm, nút đi tới chi tiết gói và đăng ký.
4. **Điểm nhấn Đổi chai nhận ưu đãi (nền Forest, split editorial):** Tóm tắt trực quan mốc giảm 5.000đ – 30.000đ, 2 hình thức tham gia, nhấn mạnh kiểm tra thực tế tại xưởng, CTA dẫn tới `/doi-chai` và máy tính ước tính.
5. **Bộ sưu tập sản phẩm thủ công (nền Cream):** Kết nối thật collection `products` từ Payload CMS (hiển thị bộ sưu tập nếu có sản phẩm đang mở bán; nếu chưa mở bán, hiển thị lời giới thiệu dòng sản phẩm thủ công sắp ra mắt với ảnh concept ghi chú rõ là ảnh minh họa, không giả lập tồn kho/thanh toán).
6. **Quy trình tham gia & Thông điệp sống xanh (nền Cream / Olive nhạt):** 4 bước từ chọn gói → mang chai (nếu có) → sáng tạo tại workshop → mang thành phẩm về; thông điệp bền vững không khẩu hiệu rỗng, không số liệu bịa.
7. **FAQ ngắn gọn (Accordion accessible):** Giải đáp 5 câu hỏi phổ biến nhất về workshop và đổi chai.
8. **CTA chốt trang (nền Forest):** *"Một chiếc chai cũ – Một vòng đời mới."* + CTA `Đăng ký workshop` & `Tính ưu đãi đổi chai`.

### Trang Workshop (`/workshop`) & Chi tiết gói (`/workshop/[slug]`)
- Hero editorial giới thiệu trải nghiệm sáng tạo + ảnh không gian bàn học minh họa (`workshop-scene-table`).
- Danh sách gói từ Payload CMS (`Basic`, `Flower`, `Premium`) kèm trạng thái buổi mở đăng ký trực tiếp từ `workshop-sessions` (số chỗ còn lại thực tế hoặc empty state rõ ràng khi chưa có lịch mới).
- Trang chi tiết gói `/workshop/[slug]`: hình ảnh lớn 4:5, bảng quyền lợi chi tiết, danh sách buổi sắp tới và nút đăng ký gắn sẵn `goi=<slug>&buoi=<sessionId>`.

### Trang Đổi chai nhận ưu đãi (`/doi-chai`) — Ưu tiên cao
- Tuân thủ đầy đủ §4 & §5 của `REGLASS_Doi_Chai_Uu_Dai.md`:
  Hero (ảnh `doi-chai-hero` / `-m`) → 2 hình thức tham gia → Timeline 5 bước có ảnh minh họa các bước chính → Bảng tiêu chuẩn Tiếp nhận / Không tiếp nhận (icon + văn bản, không chỉ màu) → Bảng ưu đãi 0–5+ chai (bảng semantic trên desktop, danh sách có nhãn rõ trên mobile) → **Máy tính ưu đãi tương tác** (`aria-live="polite"`, gắn nhãn rõ **Giá tạm tính**, mặc định Flower / 1 người / 0 chai, nút "Không mang chai" đưa về 0, kiểm tra đầu vào chặt, CTA chuyển sang `/dang-ky?goi=...&soNguoi=...&soChai=...` không chứa PII) → Hướng dẫn dùng mã ưu đãi 4 bước + ví dụ (`RG-DEMO-3` ghi chú rõ chỉ minh họa) → FAQ Accordion → CTA cuối.

### Trang Đặt lịch (`/dang-ky`) & Xác nhận (`/dang-ky/xac-nhan`)
- Form 1 cột mobile / 2 cột (form + tóm tắt đơn) desktop, gọi trực tiếp `GET /api/public/workshops/:id/sessions`, `POST /api/public/vouchers/validate`, `POST /api/public/bookings`.
- Hỗ trợ đủ 7 trạng thái ô nhập mã ưu đãi, chống gửi trùng với `idempotencyKey` (UUID tái sử dụng khi retry), honeypot `website` ẩn, giữ dữ liệu khi lỗi, lưu kết quả xác nhận tạm thời vào `sessionStorage` để hiển thị trang xác nhận kèm mã đơn `RGB-...` và tổng tiền máy chủ xác nhận.

### Trang Sản phẩm (`/san-pham`, `/san-pham/[slug]`), Giới thiệu (`/gioi-thieu`), Liên hệ (`/lien-he`)
- **Sản phẩm:** Đọc thật từ Payload `products`, lọc danh mục (toolbar desktop / drawer mobile), ảnh 4:5, trạng thái rõ ràng; trang chi tiết không giả lập thanh toán online (nêu rõ đặt mua/liên hệ trực tiếp hoặc đặt lịch workshop tự làm).
- **Giới thiệu:** Đọc trang `gioi-thieu` từ Payload `pages` (nếu đã xuất bản) kết hợp bố cục editorial giới thiệu triết lý vòng đời chai thủy tinh, không số liệu tác động chưa xác minh.
- **Liên hệ:** Đọc thật từ global `site-settings`, hiển thị `"Đang cập nhật"` cho mọi trường chưa `verified`, kèm hướng dẫn đặt lịch workshop và kênh hỗ trợ.

---

## 4. Hệ thống Design System & Bảng tương phản WCAG 2.2 AA

Tài liệu gốc: `docs/REGLASS_DESIGN_SYSTEM.md`. Tokens đã triển khai tại `src/app/(frontend)/globals.css`, kiểm chứng trực tiếp tại `/foundation` (`noindex`).

| Cặp màu | Tỷ lệ tương phản | Phạm vi sử dụng |
|---|---:|---|
| Ink (`#20201E`) trên Cream (`#F5F1E8`) | 14.48:1 | Văn bản chính ✔ |
| Forest (`#203D2B`) trên Cream / Cream trên Forest | 10.56:1 | Tiêu đề, CTA chính, Footer ✔ |
| Ink (`#20201E`) trên Olive (`#CBD5A5`) | 10.57:1 | Nội dung trên khối Olive ✔ |
| Forest (`#203D2B`) trên Olive (`#CBD5A5`) | 7.71:1 | Tiêu đề trên khối Olive ✔ |
| Ink (`#20201E`) trên Amber (`#C18B4D`) | 5.49:1 | Nhãn, huy hiệu, chữ thường ✔ |
| Forest (`#203D2B`) trên Amber / Amber trên Forest | 4.01:1 | Chữ lớn (≥18pt / 14pt bold) hoặc icon/viền UI ✔ |
| Amber (`#C18B4D`) trên Cream (`#F5F1E8`) | 2.64:1 | ✘ Cấm dùng làm chữ thường (chỉ dùng đường kẻ/trang trí) |
| Olive (`#CBD5A5`) trên Cream (`#F5F1E8`) | 1.37:1 | ✘ Cấm dùng làm chữ |
