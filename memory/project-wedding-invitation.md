---
name: project-wedding-invitation
description: Wedding invitation website project — goals, reference, style, tech decisions
metadata:
  type: project
---

Dự án thiệp cưới online (bắt đầu 2026-06-04). Cô dâu Hoài Thanh × chú rể Bá Thám (tên trên mẫu mẫu giấy; dữ liệu thật sẽ điền sau qua config). Quê Nghệ An.

**Mục tiêu:** 2 thiệp web riêng (2 link riêng):
- Nhà trai: chỉ Lễ Thành Hôn (05.07.2026, Diamond Palace, P. Thành Vinh). Tên chú rể đứng trước.
- Nhà gái: nổi bật Lễ Vu Quy (04.07.2026, TT sự kiện Ngân Trình 2, Vạn An) là sự kiện chính; Lễ Thành Hôn chỉ là dòng "save the date" phụ. Tên cô dâu đứng trước. Mục đích: khách ngầm hiểu cần dự Lễ Vu Quy một cách tinh tế (cả qua đếm ngược tới đúng lễ của bên đó).

**Tham chiếu:** template https://thiepcuoi.cloud/invitation/thiepmoicuoiphuquy-lanhuong (bị 403, không fetch được) + 2 ảnh thiệp giấy user gửi. Phong cách: nền kem/ngà, đỏ son cánh sen cho tên (chữ thư pháp), hoa đào hồng màu nước, khung viền hoa văn Á Đông ở góc, serif cổ điển cho body.

**Quyết định kỹ thuật (chốt trong brainstorm):**
- Host: GitHub Pages (tĩnh, miễn phí). RSVP + lưu bút lưu qua Google Sheets.
- Tính năng: RSVP, sổ lưu bút, mừng cưới (QR/STK), nhạc nền, đếm ngược, Google Maps embed.
- Config: file YAML có chú thích tiếng Việt (user tự sửa thông tin/ảnh).
- Ảnh: đặt trong thư mục dự án (không dùng Drive link).
- Style: user thích option B (đỏ + vàng kim) — đang chốt lại sắc độ theo mẫu giấy.

**Font:** thư pháp hỗ trợ tiếng Việt (vd Dancing Script) + serif cổ điển hỗ trợ tiếng Việt (vd Cormorant Garamond).
