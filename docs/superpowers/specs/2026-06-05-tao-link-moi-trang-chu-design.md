# Thiết kế: Công cụ tạo link mời cá nhân hóa trên trang chủ

**Ngày:** 2026-06-05
**Phạm vi:** Chỉ sửa `index.html`. Không đụng tới thiệp con (`nha-trai/`, `nha-gai/`), config YAML, hay JS render.

## 1. Mục đích

Trang chủ (`index.html`) hiện chỉ có 2 nút mở thiệp trống. Đổi thành công cụ riêng cho gia chủ:
nhập tên khách → chọn nhà trai/nhà gái → nhận link thiệp đã gắn sẵn tên để copy gửi đi.

Trang con đã sẵn sàng đọc tên khách qua query string `?name=` (hàm `getGuestName` trong
`assets/js/lib/sanitize.js`, gọi tại `assets/js/app.js`). Vì vậy không cần sửa gì ở thiệp.

## 2. Giao diện

Giữ nguyên tông màu hồng hiện có (`#fdeee7` nền, `#cf4257` nhấn, chữ `#6a4a48`).

Bố cục dọc, căn giữa:

1. Tiêu đề: **"Tạo link mời"**
2. Ô nhập **Tên người nhận** (`<input type="text">`, không bắt buộc).
   Placeholder ví dụ: `Anh Tuấn / Gia đình Bác Hùng`
3. Chọn **bên**: 2 nút radio (hoặc 2 nút bấm chọn) — "Nhà trai" / "Nhà gái". Mặc định chưa chọn.
4. Khu vực **kết quả**, chỉ hiện khi đã chọn bên:
   - Ô link đã tạo (`<input readonly>` hoặc vùng text chỉ đọc).
   - Nút **Sao chép link**.
   - Nút/Link **Mở thử** (mở thiệp trong tab mới — `target="_blank"`).

## 3. Cách hoạt động

- Link tương đối tới thiệp:
  - Nhà trai → `nha-trai/`
  - Nhà gái → `nha-gai/`
- Nếu có nhập tên (sau khi `.trim()` còn ký tự): nối `?name=<encodeURIComponent(tên)>`.
  - Ví dụ tên `Anh Tuấn`, nhà trai → `nha-trai/?name=Anh%20Tu%E1%BA%A5n`
- Nếu để trống tên → link không có `?name=` (thiệp hiển thị lời mời chung).
- Encode bằng `encodeURIComponent` để an toàn với dấu tiếng Việt và khoảng trắng.

### Cập nhật kết quả
- Khu vực kết quả cập nhật ngay (reactive) khi: gõ vào ô tên, hoặc đổi lựa chọn bên.
- Trước khi chọn bên: ẩn khu vực kết quả (chưa đủ thông tin để tạo link).

### Nút "Sao chép link"
- Copy **link đầy đủ** = `new URL(linkTuongDoi, window.location.href).href`
  (kèm origin hiện tại) để dán gửi qua Zalo/Messenger là bấm vào được ngay.
- Dùng `navigator.clipboard.writeText`. Sau khi copy đổi nhãn nút thành "Đã chép"
  trong ~1.5s rồi trả lại "Sao chép link" (giống mẫu `khoiTaoCopy` trong `app.js`).
- Nếu clipboard lỗi/không hỗ trợ: đổi nhãn "Lỗi" tạm thời.

### Nút "Mở thử"
- `href` = link tương đối (đầy đủ query), `target="_blank"`, `rel="noopener"`.
- Cập nhật `href` mỗi khi link thay đổi.

## 4. Hiện thực

- Toàn bộ nằm trong `index.html`: HTML + `<style>` + `<script>` inline thuần (không thư viện).
- Không thêm file mới, không sửa file khác.
- Hàm dựng link là logic thuần (input: tên, bên → output: chuỗi link tương đối), dễ kiểm tra bằng mắt.

## 5. Xử lý lỗi / biên

- Tên chỉ gồm khoảng trắng → coi như trống (dùng `.trim()`), link không kèm `?name=`.
- Chưa chọn bên → ẩn kết quả, không tạo link.
- `navigator.clipboard` không khả dụng (http không bảo mật) → hiện nhãn "Lỗi", người dùng vẫn copy tay từ ô link được.

## 6. Ngoài phạm vi (YAGNI)

- Không tạo nhiều link hàng loạt / danh sách khách.
- Không lưu lịch sử link đã tạo.
- Không sửa cách thiệp con hiển thị tên (đã hoạt động sẵn).
- Không thêm tiền tố kính ngữ tự động — gia chủ tự gõ vào ô tên (vd "Anh Tuấn").

## 7. Tiêu chí hoàn thành

- Mở `index.html`: thấy ô tên + lựa chọn nhà trai/nhà gái.
- Chọn 1 bên → hiện link đúng định dạng; gõ tên → link cập nhật kèm `?name=` đã encode.
- Bỏ trống tên → link không có `?name=`.
- "Sao chép link" copy được link đầy đủ kèm domain.
- "Mở thử" mở đúng thiệp với tên hiển thị trên thiệp.
