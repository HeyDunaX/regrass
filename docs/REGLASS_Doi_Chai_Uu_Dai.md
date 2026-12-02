# RE:GLASS — Brief thiết kế website: Đổi chai nhận ưu đãi

> Tài liệu bàn giao cho Codex / Antigravity. Ngôn ngữ giao diện: tiếng Việt. Đây là đặc tả dự án mẫu, chưa phải chính sách kinh doanh đã được xác nhận. Các đề xuất mới được ghi rõ để không nhầm với nội dung đã trao đổi.

## 1. Lịch sử trao đổi và bối cảnh dự án

1. Người dùng yêu cầu làm website workshop cắm hoa bằng chai thủy tinh tái chế. Trợ lý đề xuất thương hiệu RE:GLASS, thông điệp “Tái chế thủy tinh – Kiến tạo giá trị xanh”, slogan “RECYCLE • RECREATE • RECONNECT”, phong cách tối giản, thiên nhiên, xanh olive – trắng kem – nâu be. Website gồm giới thiệu, workshop, quy trình, bộ sưu tập, bảng giá, đăng ký, thông điệp xanh và liên hệ.
2. Người dùng bổ sung ý tưởng khách mang chai thủy tinh đến đổi và tự làm bình. Trợ lý đề xuất hai hình thức: (a) đổi chai nhận ưu đãi và sử dụng chai do RE:GLASS cung cấp; (b) dùng chính chai khách mang đến nếu đạt tiêu chuẩn. Quy trình: mang chai → kiểm tra → nhận ưu đãi → trang trí và cắm hoa → mang thành phẩm về. Bảng ưu đãi ban đầu là 1–2 chai giảm 10.000đ, 3–4 chai giảm 20.000đ, từ 5 chai giảm 30.000đ; bảng này đã được thay thế ở lượt sau.
3. Người dùng yêu cầu giá cụ thể. Trợ lý đưa ra ba gói Basic 79.000đ, Flower 119.000đ, Premium 159.000đ và bảng ưu đãi mới: 1 chai giảm 5.000đ, 2 chai giảm 10.000đ, 3 chai giảm 15.000đ, 4 chai giảm 20.000đ, từ 5 chai giảm 30.000đ. Flower được đề xuất là gói chủ lực. Giá sản phẩm làm sẵn: 49.000đ, 79.000đ, 109.000đ, 139.000đ. Chi phí trực tiếp giả định cho Flower: chai 5.000đ, hoa 25.000đ, sơn/phụ kiện 12.000đ, vật tư tiêu hao 5.000đ, bao bì 5.000đ, tổng 52.000đ; chênh lệch trước chi phí vận hành là 67.000đ. Mốc vốn dưới 20 triệu là giả định của trợ lý, chưa được người dùng xác nhận trong cuộc chat này.
4. Người dùng yêu cầu làm lại website. Phiên bản mới gồm Trang chủ, Về RE:GLASS, Dịch vụ (thu gom, trang trí, cắm hoa, sản phẩm làm sẵn), Đổi chai nhận ưu đãi, Workshop và bảng giá, Bộ sưu tập, Quy trình, Đăng ký, Thông điệp và Liên hệ. Bản đăng ký minh họa có họ tên, điện thoại, gói, số người, lựa chọn mang chai, số chai, ngày và ghi chú; chỉ sao chép thông tin, chưa gửi đơn thật. Bản cũ có điểm chưa nhất quán về giảm giá theo người và theo lượt, cũng như không nhân số người khi tính tổng. Đặc tả bên dưới đề xuất sửa các điểm này.
5. Yêu cầu hiện tại: thiết kế chi tiết riêng trang “Đổi chai nhận ưu đãi”, bao gồm các bước thực hiện, tiêu chuẩn chai, bảng ưu đãi, hướng dẫn dùng mã giảm giá; bàn giao bằng Markdown cho công cụ lập trình.

## 2. Mục tiêu và phạm vi

- Khuyến khích khách tái sử dụng chai thủy tinh thay vì bỏ đi.
- Giải thích rõ khách mang chai nào, được giảm bao nhiêu, làm gì khi đến workshop.
- Cho khách ước tính giá và chuyển sang đăng ký workshop.
- Không tuyên bố giảm phát thải bằng con số khi chưa có dữ liệu.
- Trang này không phải trang mua bán chai lấy tiền mặt.
- Đối tượng hướng tới: học sinh, sinh viên, người trẻ, nhóm bạn và người yêu hoạt động thủ công.

## 3. Thông tin giá và quy định nền tảng

### Bảng workshop (giá dự kiến/người)

| Gói | Giá | Nội dung |
|---|---:|---|
| Basic | 79.000đ | Chai, sơn màu, phụ kiện cơ bản, hướng dẫn trang trí; không mặc định có hoa |
| Flower | 119.000đ | Chai, dụng cụ, phụ kiện, hoa tươi/hoa theo mùa, hướng dẫn cắm hoa |
| Premium | 159.000đ | Chai thiết kế riêng, hoa tươi hoặc khô, phụ kiện cao cấp, hộp thành phẩm, hướng dẫn |

### Bảng đổi chai mới nhất — dùng thống nhất toàn website

| Chai hợp lệ | Giảm | Basic (1 người) | Flower (1 người) | Premium (1 người) |
|---:|---:|---:|---:|---:|
| 0 | 0đ | 79.000đ | 119.000đ | 159.000đ |
| 1 | 5.000đ | 74.000đ | 114.000đ | 154.000đ |
| 2 | 10.000đ | 69.000đ | 109.000đ | 149.000đ |
| 3 | 15.000đ | 64.000đ | 104.000đ | 144.000đ |
| 4 | 20.000đ | 59.000đ | 99.000đ | 139.000đ |
| Từ 5 | 30.000đ | 49.000đ | 89.000đ | 129.000đ |

Đã nêu trong chat: mỗi lượt đăng ký chỉ áp dụng một mức, không cộng dồn; chai cần được kiểm tra; có thể dùng chai cá nhân nếu phù hợp. Đề xuất triển khai nhất quán: giảm một lần trên tổng đơn đăng ký, không nhân theo số người; chai khách dùng trực tiếp vẫn được tính vào số chai hợp lệ nhưng chỉ một lần. Chai dư được tiếp nhận nếu khách đồng ý; không tự động cấp thêm mã hoặc tiền mặt. Các quy định bổ sung này cần chủ dự án duyệt trước khi mở bán.

## 4. Bố cục trang và nội dung giao diện

Route đề xuất: `/doi-chai` hoặc `/doi-chai-nhan-uu-dai`; chọn theo cấu trúc repo hiện có.

### 4.1 Header

Logo chữ RE:GLASS, điều hướng Trang chủ | Giới thiệu | Workshop | Đổi chai nhận ưu đãi | Sản phẩm | Liên hệ. Đánh dấu trang đang mở. CTA “Đăng ký workshop”. Mobile dùng menu thu gọn, có nhãn truy cập.

### 4.2 Hero

- Eyebrow: CHƯƠNG TRÌNH SỐNG XANH
- H1: Đổi chai cũ – Nhận ưu đãi mới
- Mô tả: “Đừng vội bỏ đi những chiếc chai thủy tinh cũ. Mang chai đến RE:GLASS, nhận ưu đãi đến 30.000đ và tự tay biến chúng thành bình hoa mang dấu ấn của bạn.”
- CTA chính: “Tính ưu đãi của bạn” → cuộn tới máy tính giá.
- CTA phụ: “Xem cách đổi chai” → cuộn tới quy trình.
- Hình: chai nguyên vẹn, bình hoa từ chai tái sử dụng, ánh sáng tự nhiên. Không dùng ảnh chai vỡ mang tính trang trí.
- Microcopy: “Ưu đãi được xác nhận sau khi kiểm tra chai thực tế.”

### 4.3 Hai hình thức tham gia

Card 1 — Đổi chai lấy ưu đãi: “Mang chai cũ đến RE:GLASS. Sau khi kiểm tra, bạn nhận ưu đãi workshop và chọn chai phù hợp từ bộ sưu tập của chúng tôi.”

Card 2 — Mang chai của bạn đến sáng tạo: “Giữ lại câu chuyện của chiếc chai yêu thích. Nếu chai đạt yêu cầu, bạn có thể dùng chính chai đó để trang trí và cắm hoa (tùy gói).”

CTA chung: “Chọn gói trải nghiệm”.

### 4.4 Quy trình (timeline 5 bước)

1. **Chuẩn bị chai:** chọn chai nguyên vẹn, đổ hết chất lỏng, rửa sạch và để khô; vận chuyển cẩn thận, không tự cắt hoặc xử lý chai nứt/vỡ.
2. **Mang chai đến:** đăng ký trước hoặc trao đổi với điểm tổ chức về lịch tiếp nhận; khai báo số chai dự kiến và hình thức tham gia.
3. **Kiểm tra và phân loại:** nhân viên xác nhận số chai hợp lệ, kiểm tra vệ sinh và độ nguyên vẹn. Chai không đạt không tính ưu đãi.
4. **Nhận và áp dụng mã:** nhân viên cấp mã theo số chai hợp lệ; khách nhập tại trang đăng ký/thanh toán hoặc đưa mã cho nhân viên. Nếu đã đăng ký trước, nhân viên cập nhật đơn chưa thanh toán hoặc xử lý theo chính sách đã được duyệt.
5. **Trải nghiệm và mang thành phẩm về:** chọn chai, trang trí, cắm hoa nếu gói bao gồm hoa, hoàn thiện và mang về.

### 4.5 Tiêu chuẩn chai thủy tinh

| Tiếp nhận | Không tiếp nhận |
|---|---|
| Chai thủy tinh nguyên vẹn, không nứt, không mẻ | Chai nứt, vỡ, sứt mẻ hoặc có cạnh sắc |
| Chai nước giải khát, chai thực phẩm bằng thủy tinh đã làm sạch (ví dụ đề xuất) | Chai từng chứa hóa chất độc hại, dung môi hoặc chất không rõ nguồn gốc |
| Chai đã đổ hết chất lỏng, sạch, không có mùi bất thường | Chai còn chất lỏng, bẩn hoặc có dấu hiệu nhiễm bẩn không thể làm sạch an toàn |
| Chai có hình dáng, kích thước phù hợp để trang trí/cắm hoa | Vật liệu không phải thủy tinh hoặc chai không phù hợp với khả năng tiếp nhận |

Quy định nguyên vẹn/không nứt vỡ đã có trong lịch sử. Các tiêu chí vệ sinh, nguồn gốc, hình dáng là đề xuất an toàn bổ sung. Không tự đặt giới hạn dung tích, kích cỡ, màu sắc hay yêu cầu bóc nhãn khi chủ dự án chưa xác nhận. Hiển thị “Nhân viên xác nhận khả năng tiếp nhận tại workshop”. Không khuyến khích tự sửa chai hư hỏng.

### 4.6 Bảng ưu đãi

Dùng bảng ở mục 3. Làm nổi bật mức tối đa 30.000đ nhưng không che các điều kiện. Trên điện thoại có thể chuyển bảng thành danh sách mức ưu đãi hoặc cho cuộn ngang có nhãn. Giải thích từ 5 chai trở lên đều giảm 30.000đ (không phải 30.000đ/chai).

### 4.7 Máy tính ưu đãi tương tác

Trường nhập: gói workshop (mặc định Flower), số người (mặc định 1), số chai dự kiến (mặc định 0), hình thức mang chai (tùy chọn). Hiển thị giá gốc, mức giảm dự kiến, tổng tiền tạm tính. Không thu thông tin cá nhân ở máy tính. CTA “Đăng ký với lựa chọn này” truyền gói, số người, số chai sang form đăng ký; không truyền dữ liệu cá nhân qua URL.

```ts
const prices = { basic: 79000, flower: 119000, premium: 159000 };
function getDiscount(validBottles: number): number {
  if (!Number.isSafeInteger(validBottles) || validBottles < 0) {
    throw new Error('Số chai phải là số nguyên không âm');
  }
  return validBottles >= 5 ? 30000 : validBottles * 5000;
}
// people phải là số nguyên dương; package phải thuộc prices.
const subtotal = prices[packageId] * people;
const discount = Math.min(subtotal, getDiscount(bottleCount));
const total = subtotal - discount;
```

Đây là logic đề xuất giảm theo đơn. Nếu người dùng chọn không mang chai, đặt số chai hiệu lực về 0. Không coi giá dự kiến là giá đã xác nhận. Dùng `Intl.NumberFormat('vi-VN')` hoặc định dạng VND nhất quán. Không chấp nhận số âm, số lẻ, NaN hay giá trị ngoài khả năng xử lý.

### 4.8 Hướng dẫn sử dụng mã giảm giá

Tiêu đề: “Dùng mã ưu đãi như thế nào?”

- Sau khi mang chai đến và được kiểm tra, nhân viên thông báo số chai hợp lệ và cấp mã.
- Mở trang đăng ký/đơn hàng, chọn gói và số người.
- Nhập mã tại ô “Mã ưu đãi”, bấm “Áp dụng”. Nếu đăng ký trực tiếp, đưa mã cho nhân viên.
- Kiểm tra dòng giảm giá và tổng tiền trước khi xác nhận.
- Nếu chưa có mã, khách vẫn có thể xem giá dự kiến, nhưng hệ thống chưa xác nhận giảm giá.

Ví dụ: 3 chai hợp lệ, 1 người gói Flower: 119.000đ − 15.000đ = 104.000đ.

Mã minh họa: `RG-DEMO-3` (chỉ để trình bày, không phải mã thật). Đề xuất khi triển khai thật: mã ngẫu nhiên duy nhất do máy chủ cấp sau khi nhân viên xác nhận, dùng một lần trên một đơn; không tạo mã hợp lệ ở trình duyệt chỉ dựa vào số chai tự khai. Thời hạn mã, khả năng chuyển nhượng, hủy/hoàn tiền và xử lý đơn đã thanh toán chưa được thống nhất; không tự công bố là chính sách chính thức.

Trạng thái giao diện: chưa nhập mã; đang kiểm tra; áp dụng thành công (hiện số tiền); mã không hợp lệ; mã đã dùng; mã hết hạn (chỉ nếu có chính sách); lỗi kết nối (cho thử lại). Không hiện thành công giả khi không có backend.

### 4.9 FAQ (accordion)

- **Không có chai thì tham gia được không?** Có, trả giá gốc và sử dụng chai được cung cấp trong gói.
- **Có thể dùng chính chai của mình không?** Có, nếu nhân viên kiểm tra và xác nhận phù hợp.
- **Mang 6 chai được giảm bao nhiêu?** Tối đa 30.000đ cho một lượt đăng ký.
- **Chai bị nứt hoặc mẻ có được nhận không?** Không.
- **Có được đổi chai lấy tiền mặt không?** Mô hình đề xuất chỉ đổi ưu đãi workshop, không đổi tiền mặt.
- **Có thể cộng nhiều mã không?** Không cộng dồn trong một lượt đăng ký; việc kết hợp các chương trình khác cần xác nhận riêng.
- **Ưu đãi trên máy tính đã chắc chắn chưa?** Chưa, số chai hợp lệ phải được nhân viên xác nhận.
- **Có thể gửi chai trước không?** Liên hệ đơn vị tổ chức để biết lịch và địa điểm tiếp nhận; chưa có địa chỉ/lịch thật.

### 4.10 CTA cuối và Footer

Headline: “Một chiếc chai cũ – Một vòng đời mới.”
Mô tả: “Mang chai của bạn đến RE:GLASS và bắt đầu hành trình sáng tạo.”
CTA: “Đăng ký workshop” và “Liên hệ RE:GLASS”.
Footer: logo, điều hướng, liên hệ. Facebook RE:GLASS Workshop, Instagram @reglass.workshop, email reglass.workshop@gmail.com chỉ là thông tin minh họa từ chat; không trình bày như tài khoản đã xác minh. Địa chỉ, hotline, giờ mở cửa để trạng thái “Đang cập nhật” hoặc ẩn khi chưa có dữ liệu.

## 5. Wireframe đề xuất

```text
HEADER / NAV / CTA
HERO: nội dung + ảnh chai và hoa
HAI HÌNH THỨC: 2 card
QUY TRÌNH: 5 bước
TIÊU CHUẨN: tiếp nhận / không tiếp nhận
BẢNG ƯU ĐÃI
MÁY TÍNH: thông số | kết quả tạm tính
HƯỚNG DẪN MÃ: 4 bước + ví dụ
FAQ
CTA CUỐI
FOOTER
```

Desktop: hero 2 cột, nội dung rộng tối đa khoảng 1200px, khoảng trắng thoáng. Mobile: 1 cột, CTA dễ chạm, timeline dọc, không tràn ngang. Có thể dùng thanh CTA cố định dưới màn hình nếu không che nội dung hoặc focus bàn phím.

## 6. Hệ thống thiết kế đề xuất

- Màu: olive đậm `#354A35`, olive `#657A52`, kem `#FAF7EF`, be `#E8DDC8`, chữ `#25352A`, trắng `#FFFFFF`. Kiểm tra độ tương phản thực tế; không dùng màu làm dấu hiệu duy nhất.
- Font: Be Vietnam Pro hoặc Montserrat có hỗ trợ dấu tiếng Việt, fallback sans-serif.
- H1 khoảng 44–56px desktop / 30–36px mobile; body 16–18px; bo góc 12–20px; bóng nhẹ.
- Ảnh đời thường: chai sạch, hoa theo mùa, bàn gỗ, phụ kiện, sản phẩm hoàn thiện. Dùng ảnh có quyền sử dụng; nếu chưa có ảnh, tạo placeholder đúng tỷ lệ và alt text.
- Icon nét mảnh cho chai, hoa, lịch, thẻ ưu đãi, kiểm tra; chuyển động nhẹ, tôn trọng prefers-reduced-motion.
- Semantic HTML, một H1, heading theo cấp, label cho input, focus rõ, aria-live cho kết quả tính giá, thao tác được bằng bàn phím.

## 7. Dữ liệu và tích hợp (đề xuất, không bắt buộc cho bản demo)

Nếu repo đã có stack, giữ nguyên; nếu chưa có, có thể dùng React/TypeScript hoặc HTML/CSS/JS tùy yêu cầu. Tách dữ liệu giá và mức giảm thành nguồn cấu hình duy nhất. Tách component Hero, ParticipationOptions, ExchangeSteps, BottleCriteria, DiscountTable, DiscountCalculator, CouponGuide, FAQ, Footer.

Bản demo: tính giá tại client, hiển thị rõ chế độ minh họa, không gửi dữ liệu cá nhân, không cấp mã thật. Có thể chuyển lựa chọn sang form mẫu hoặc sao chép thông tin đăng ký.

Bản thật: backend kiểm tra số chai, phân quyền nhân viên, tạo mã, xác thực và dùng mã một cách nguyên tử để tránh dùng hai lần. Gợi ý dữ liệu: couponId, code, verifiedBottleCount, discountAmount, status, issuedAt, redeemedAt, bookingId, expiresAt (nullable nếu chưa có hạn dùng). Máy chủ tự tính lại giá và mức giảm, không tin tổng tiền do client gửi. Không lưu thông tin cá nhân không cần thiết; bổ sung thông báo quyền riêng tư và bảo vệ dữ liệu nếu nhận đăng ký thật.

## 8. Kiểm thử và tiêu chí nghiệm thu

| Trường hợp | Kết quả mong đợi |
|---|---|
| Flower, 1 người, 0 chai | 119.000đ |
| Flower, 1 người, 1 chai | 114.000đ |
| Flower, 1 người, 3 chai | 104.000đ |
| Flower, 1 người, 4 chai | 99.000đ |
| Flower, 1 người, 5 hoặc 10 chai | 89.000đ |
| Basic, 1 người, 5 chai | 49.000đ |
| Premium, 1 người, 5 chai | 129.000đ |
| Flower, 2 người, 3 chai | 223.000đ (238.000đ − 15.000đ, giảm một lần/đơn) |
| Chọn không mang chai sau khi nhập 5 chai | Giảm 0đ |
| Số chai âm, lẻ hoặc không hợp lệ | Báo lỗi, không tính giá sai |
| Khai 5 chai, chỉ 3 chai được duyệt | Giá chính thức giảm 15.000đ |
| Mã đã dùng hoặc không hợp lệ | Không giảm giá, thông báo rõ |
| Demo không có backend | Không giả lập xác nhận thật |

Kiểm tra hiển thị tại 360px, 768px, 1440px; điều hướng và CTA hoạt động, không link chết; không có lỗi console; nội dung tiếng Việt đúng dấu; giá thống nhất ở mọi trang; form có label và thông báo lỗi; ảnh có alt text.

## 9. Prompt triển khai cho Codex / Antigravity

Hãy đọc toàn bộ tài liệu này và kiểm tra repo trước khi chỉnh sửa. Xây dựng trang “Đổi chai nhận ưu đãi” cho RE:GLASS bằng stack, routing và component hiện có. Nếu repo trống, chọn một stack đơn giản, dễ chạy và ghi rõ cách chạy. Giữ nhận diện thương hiệu, ưu tiên thiết kế responsive, nội dung tiếng Việt hoàn chỉnh và trải nghiệm tương tác thật cho máy tính ưu đãi. Dùng bảng giá mới nhất, không dùng bảng ưu đãi cũ. Áp dụng giảm một lần trên tổng đơn theo giả định được nêu, tách rõ giá dự kiến và giá đã xác nhận. Xây dựng các section theo wireframe, CTA nối đúng trang đăng ký, FAQ truy cập được. Không bịa thông tin liên hệ, không phát hành mã thật từ client, không giả vờ đã kết nối hệ thống đặt lịch. Nếu backend chưa tồn tại, dùng chế độ demo có nhãn rõ. Thêm kiểm thử cho logic tính giá và trạng thái mã nếu có backend. Sau khi hoàn thành, báo cáo các file thay đổi, cách chạy, kết quả kiểm thử và những điểm cần chủ dự án xác nhận. Không sửa các phần website không liên quan nếu không cần thiết.

## 10. Các quyết định cần chủ dự án xác nhận

- Giá và mức ưu đãi là số liệu dự kiến, chưa kiểm chứng chi phí thị trường và khả năng sinh lời.
- Giảm một lần mỗi đơn hay mỗi người: tài liệu chọn mỗi đơn để khớp quy định “một lượt đăng ký”.
- Chai dùng trực tiếp có tính ưu đãi không: tài liệu đề xuất có, chỉ tính một lần.
- Tiếp nhận chai dư, giới hạn số chai, kích thước và lịch tiếp nhận.
- Thời hạn mã, điều kiện dùng chung với khuyến mãi khác, xử lý hủy/hoàn tiền, đơn thanh toán trước.
- Địa chỉ, thông tin liên hệ thật, ảnh thương hiệu và phương thức đăng ký/thanh toán.
- Chưa có repo hoặc stack thực tế được cung cấp trong cuộc chat này; tài liệu là brief triển khai, không phải website đã lập trình.
