# Thiết kế: Thiệp cưới online (2 thiệp — nhà trai & nhà gái)

**Ngày:** 2026-06-04
**Trạng thái:** Đã duyệt thiết kế, chờ viết kế hoạch triển khai

---

## 1. Mục tiêu

Xây dựng một website thiệp cưới online cho cặp đôi **Hoài Thanh × Bá Thám**, gồm **hai thiệp riêng biệt** dùng chung mã nguồn:

- **Thiệp nhà trai** (`/nha-trai/`): chỉ đề cập **Lễ Thành Hôn**. Tên chú rể đứng trước.
- **Thiệp nhà gái** (`/nha-gai/`): làm **nổi bật Lễ Vu Quy** (sự kiện chính của bên nhà gái), còn Lễ Thành Hôn chỉ là thông tin phụ "chung vui". Tên cô dâu đứng trước.

Yêu cầu cốt lõi: khách nhà gái phải **ngầm hiểu mình cần dự Lễ Vu Quy một cách tinh tế**, đạt được qua: (a) Lễ Vu Quy là card sự kiện nổi bật trên cùng; (b) đồng hồ **đếm ngược tới đúng Lễ Vu Quy**; (c) màn mở thiệp & bìa nhấn vào Lễ Vu Quy.

Người dùng (chủ thiệp) phải **chỉnh sửa nội dung & hình ảnh cực kỳ dễ dàng** thông qua file cấu hình YAML, không cần kiến thức lập trình hay chạy lệnh build.

### Tham chiếu thiết kế
- Template gốc: `https://thiepcuoi.cloud/invitation/thiepmoicuoiphuquy-lanhuong` (bám cấu trúc & bộ font, **không sao chép câu chữ/nội dung**).
- Hai ảnh thiệp giấy thật do chủ thiệp cung cấp (xác định phong cách: nền kem-hồng, đỏ son cho tên, hoa đào màu nước, khung hoa văn Á Đông).

---

## 2. Phong cách thẩm mỹ

- **Tông màu (phong cách "C" — hồng pastel):**
  - Nền: kem ngả hồng (`#fff8f4` → `#fdeee7` → `#f8ddd2`).
  - Màu nhấn (tên, tiêu đề lễ, viền): đỏ hồng phấn `#cf4257` / `#bf3a4f`.
  - Chữ thân: nâu trầm `#6a4a48` / `#4a3331`.
  - Phụ trợ: hồng cánh hoa `#f3b6c4`.
  - **Toàn bộ mã màu khai báo trong YAML** (CSS variables) để đổi dễ.
- **Font (đúng bộ font template, đều miễn phí trên Google Fonts, đã kiểm chứng hiển thị tốt dấu tiếng Việt):**
  - Tên cô dâu/chú rể, chữ thư pháp: **Pinyon Script**.
  - Tiêu đề, tên lễ, ngày tháng lớn: **Playfair Display** (italic) + **Prata**.
  - Phần thân, nhãn, form: **Be Vietnam Pro**.
- **Hoạ tiết:** dùng **ảnh PNG nền trong suốt** (hoa đào màu nước, khung viền góc Á Đông) đặt trong `assets/decor/`. **Tuyệt đối không dùng emoji/icon ký tự** (tránh cảm giác "AI"). Nguồn ảnh: thư viện CC0/public-domain (rawpixel, Pixabay) hoặc chủ thiệp tự cung cấp; repo kèm sẵn vài ảnh mẫu CC0.
- **Bỏ monogram chữ lồng "TT"** (theo yêu cầu — khó tái hiện đẹp).
- **Hiệu ứng:** các phần mờ dần hiện lên khi cuộn (IntersectionObserver, nhẹ nhàng); tuỳ chọn cánh hoa đào rơi nhẹ ở bìa (bật/tắt trong config).

---

## 3. Kiến trúc kỹ thuật

**Nguyên tắc: "sửa là chạy", không cần bước build.**

- **HTML + CSS + JavaScript thuần** (không framework).
- Nội dung lưu trong **file YAML**, được JavaScript đọc & dựng giao diện **ngay lúc tải trang** qua thư viện **`js-yaml`** (bundle sẵn, không CDN ngoài để tránh phụ thuộc mạng).
- **Host: GitHub Pages** (tĩnh, miễn phí). Quy trình của chủ thiệp: sửa YAML / thay ảnh → commit & push → trang tự cập nhật. Không cài Node, không chạy lệnh.
- Cá nhân hoá tên khách & các tương tác (RSVP, lưu bút, đếm ngược, nhạc) xử lý phía client bằng JavaScript.

### Cấu trúc thư mục
```
/
├── nha-trai/
│   └── index.html          # vỏ HTML, <body data-side="nha-trai">
├── nha-gai/
│   └── index.html          # vỏ HTML, <body data-side="nha-gai">
├── config/
│   ├── common.yaml         # thông tin dùng chung
│   ├── nha-trai.yaml       # riêng nhà trai (Lễ Thành Hôn)
│   └── nha-gai.yaml        # riêng nhà gái (Lễ Vu Quy + Thành Hôn phụ)
├── assets/
│   ├── css/style.css
│   ├── js/
│   │   ├── js-yaml.min.js  # thư viện parse YAML
│   │   └── app.js          # logic dựng trang + tương tác
│   ├── decor/              # ảnh PNG hoa đào, khung hoa văn (CC0 mẫu)
│   ├── images/             # ảnh cưới, ảnh QR mừng cưới (chủ thiệp thay)
│   └── audio/              # nhạc nền .mp3 (chủ thiệp thay)
├── google-apps-script/
│   └── Code.gs             # backend RSVP + lưu bút (dán vào Apps Script)
├── README.md               # hướng dẫn chỉnh sửa & deploy bằng tiếng Việt
└── .gitignore
```

Hai `index.html` gần như giống hệt nhau, chỉ khác thuộc tính `data-side`. `app.js` đọc `data-side` để biết nạp `config/nha-trai.yaml` hay `config/nha-gai.yaml`, rồi **gộp với `config/common.yaml`**.

### Luồng dựng trang (runtime)
1. Trình duyệt tải `index.html` (vỏ rỗng + các vùng `<section>` định danh).
2. `app.js` đọc `data-side`, `fetch` hai file YAML (common + theo bên), parse bằng `js-yaml`, gộp thành một object cấu hình.
3. Đọc `URLSearchParams` lấy `name` (tên khách mời).
4. Dựng nội dung từng section từ object cấu hình; gắn màu/CSS variables; khởi tạo đếm ngược, nhạc, hiệu ứng cuộn, Google Maps, các form.

---

## 4. Mô hình dữ liệu cấu hình (YAML)

### `config/common.yaml` (dùng chung 2 thiệp)
```yaml
# === CÔ DÂU & CHÚ RỂ ===
chu_re:
  ten_day_du: "Thái Bá Thám"
  ten_hien_thi: "Bá Thám"        # tên to ở bìa (chữ thư pháp)
  bo: "Ông Thái Hồng Thanh"
  me: "Bà Võ Thị Hương"
  anh: "images/chu-re.jpg"
co_dau:
  ten_day_du: "Nguyễn Hoài Thanh"
  ten_hien_thi: "Hoài Thanh"
  bo: "Ông Nguyễn Lâm Trạch"
  me: "Bà Lê Thị Thanh Thuỷ"
  anh: "images/co-dau.jpg"

# === LỜI NGỎ ===
loi_ngo: "Câu mời mở đầu (chủ thiệp tự viết)."

# === CHUYỆN CHÚNG MÌNH (1 câu + ảnh) ===
chuyen_chung_minh:
  cau_noi: "Một câu kể về chuyện hai đứa (chủ thiệp tự viết)."
  anh: "images/cau-chuyen.jpg"

# === ALBUM ẢNH CƯỚI ===
album:
  - "images/album-01.jpg"
  - "images/album-02.jpg"
  # ... thêm bao nhiêu tuỳ thích

# === MỪNG CƯỚI ===
mung_cuoi:
  - nguoi: "Chú rể"
    ngan_hang: "Vietcombank"
    so_tk: "0123456789"
    chu_tk: "THAI BA THAM"
    anh_qr: "images/qr-chu-re.png"
  - nguoi: "Cô dâu"
    # ...

# === NHẠC NỀN ===
nhac:
  file: "audio/nhac-nen.mp3"
  tu_phat: true

# === MÀU SẮC & HIỆU ỨNG ===
mau:
  nen_1: "#fff8f4"
  nhan: "#cf4257"
  chu_than: "#6a4a48"
  # ...
hieu_ung:
  hoa_roi: true        # cánh hoa đào rơi ở bìa

# === RSVP / LƯU BÚT (URL Apps Script sau khi deploy) ===
api_url: "https://script.google.com/macros/s/XXXX/exec"

# === LỜI CẢM ƠN ===
loi_cam_on: "Sự hiện diện của Quý vị là niềm vinh hạnh cho gia đình chúng tôi."
```

### `config/nha-gai.yaml` (riêng nhà gái)
```yaml
ben: "nha-gai"
ten_dung_truoc: "co_dau"          # nhà gái: tên cô dâu đứng trước
loi_moi_man_mo: "Trân trọng kính mời"

le_chinh:                          # ← Lễ Vu Quy: NỔI BẬT
  ten_le: "Lễ Vu Quy"
  thu: "Thứ Bảy"
  ngay: "2026-07-04"
  gio: "10:30"
  am_lich: "Tức ngày 20 tháng 05 năm Bính Ngọ"
  dia_diem: "Trung tâm sự kiện Ngân Trình 2"
  dia_chi: "Cầu Đòn, Xóm Quy Chính, Xã Vạn An, Nghệ An"
  google_map_embed: "https://www.google.com/maps/embed?..."   # link nhúng
  google_map_chi_duong: "https://maps.app.goo.gl/..."          # link chỉ đường

dem_nguoc_toi: "le_chinh"          # đếm ngược tới Lễ Vu Quy

le_phu:                            # ← Lễ Thành Hôn: card phụ "chung vui"
  hien_thi: true
  ten_le: "Lễ Thành Hôn"
  thu: "Chủ Nhật"
  ngay: "2026-07-05"
  gio: "11:15"
  am_lich: "Tức ngày 21 tháng 05 năm Bính Ngọ"
  dia_diem: "Khách sạn Giao Tế — Diamond Palace"
  dia_chi: "Số 9, Hồ Tùng Mậu, Phường Thành Vinh, Nghệ An"
  google_map_embed: "..."
  google_map_chi_duong: "..."
```

### `config/nha-trai.yaml` (riêng nhà trai)
```yaml
ben: "nha-trai"
ten_dung_truoc: "chu_re"          # nhà trai: tên chú rể đứng trước
loi_moi_man_mo: "Trân trọng kính mời"

le_chinh:                          # ← chỉ Lễ Thành Hôn
  ten_le: "Lễ Thành Hôn"
  thu: "Chủ Nhật"
  ngay: "2026-07-05"
  gio: "11:15"
  am_lich: "Tức ngày 21 tháng 05 năm Bính Ngọ"
  dia_diem: "Khách sạn Giao Tế — Diamond Palace"
  dia_chi: "Số 9, Hồ Tùng Mậu, Phường Thành Vinh, Nghệ An"
  google_map_embed: "..."
  google_map_chi_duong: "..."

dem_nguoc_toi: "le_chinh"

le_phu:
  hien_thi: false                  # nhà trai không có lễ phụ
```

> Tên trường dùng **tiếng Việt không dấu** (theo yêu cầu của chủ thiệp) cho dễ đọc.

---

## 5. Cá nhân hoá tên khách mời (`?name=`)

- `app.js` đọc `URLSearchParams` từ URL.
- Có `name`: hiển thị ở màn mở thiệp, ví dụ `.../nha-gai/?name=Nguyễn%20Văn%20A` → **"Thân mời: Nguyễn Văn A"**.
- Không có `name`: **ẩn** dòng tên người nhận, dùng câu chung (ví dụ "Thân mời Quý khách") — phục vụ gửi nhóm.
- Cần `decodeURIComponent` + escape an toàn để tránh lỗi hiển thị/XSS với ký tự đặc biệt.

---

## 6. Danh sách section (xếp dọc)

| # | Section | Ghi chú theo bên |
|---|---------|------------------|
| 1 | **Màn mở thiệp** | "[loi_moi_man_mo] [tên khách]" + nút "Mở thiệp" (bật nhạc nền). Ẩn tên nếu không có `?name=`. |
| 2 | **Bìa** | Tên (Pinyon Script, theo `ten_dung_truoc`), tên `le_chinh`, ngày, ảnh lớn full-bleed, khung hoa đào, "Save the date". |
| 3 | **Lời ngỏ** | Câu thơ/lời mời mở đầu từ `loi_ngo`. |
| 4 | **Cô dâu & Chú rể** | 2 ảnh + tên hiển thị + tên bố mẹ. Thứ tự cột theo `ten_dung_truoc`. |
| 5 | **Chuyện chúng mình** | 1 câu (`chuyen_chung_minh.cau_noi`) + 1 ảnh. |
| 6 | **Album ảnh cưới** | Lưới ảnh (2–3 cột desktop, 1–2 cột mobile), bấm xem ảnh lớn (lightbox). |
| 7 | **Sự kiện** | `le_chinh` là card **nổi bật**; nếu `le_phu.hien_thi` thì thêm card phụ. Mỗi card: thứ/ngày/giờ/âm lịch/địa điểm/địa chỉ + **Google Maps nhúng** + nút **Chỉ đường**. |
| 8 | **Đếm ngược** | Đếm tới lễ chỉ định bởi `dem_nguoc_toi` (Trai→Thành Hôn, Gái→Vu Quy). |
| 9 | **Xác nhận tham dự (RSVP)** | Form: tên, có/không dự, số người, lời nhắn → gửi Apps Script → Google Sheet. |
| 10 | **Mừng cưới** | Hiện QR + STK từ `mung_cuoi[]`, nút copy STK. |
| 11 | **Sổ lưu bút** | Form gửi lời chúc → Google Sheet; hiển thị danh sách lời chúc đã duyệt. |
| 12 | **Lời cảm ơn** | Footer: `loi_cam_on` + tên cô dâu/chú rể. |

**Điểm tinh tế nhà gái:** Lễ Vu Quy xuất hiện ở section 2 (bìa), 7 (card nổi bật trên cùng), 8 (đếm ngược) → khách tự hiểu cần dự Lễ Vu Quy mà không cần nói thẳng.

---

## 7. Backend RSVP & Sổ lưu bút (Google Apps Script + Sheet)

- Một **Google Sheet** với 2 sheet con: `RSVP` và `LuuBut`.
- **Google Apps Script** (`google-apps-script/Code.gs`) deploy dạng Web App:
  - `doPost(e)`: nhận JSON (loại `rsvp` | `luubut` + dữ liệu), append vào sheet tương ứng, trả JSON kết quả.
  - `doGet(e)`: trả danh sách lời chúc (đã duyệt) cho section Sổ lưu bút hiển thị.
- Client gọi bằng `fetch` POST (`Content-Type: text/plain` để tránh CORS preflight, đúng chuẩn Apps Script).
- README hướng dẫn từng bước: tạo Sheet → mở Apps Script → dán `Code.gs` → Deploy → copy URL vào `common.yaml` (`api_url`).
- Xử lý lỗi: nếu `api_url` rỗng hoặc gọi lỗi → hiện thông báo nhẹ nhàng "Gửi không thành công, vui lòng thử lại", không vỡ trang.

---

## 8. Responsive

- **Máy tính:** cột nội dung căn giữa (rộng tối đa ~640–720px), hai lề phủ hoạ tiết hoa đào / nền hồng. Bìa & dải ngăn cách là ảnh full-bleed. Album 2–3 cột.
- **Điện thoại:** cột nội dung giãn full màn hình; album 1–2 cột; menu nhạc nổi góc.
- Mobile-first CSS; dùng `clamp()` cho cỡ chữ co giãn mượt.

---

## 9. Ngoài phạm vi (YAGNI)

- Không làm trang quản trị (admin) — quản lý khách qua chính Google Sheet.
- Không đa ngôn ngữ — chỉ tiếng Việt.
- Không tài khoản đăng nhập, không thanh toán online.
- Không tự build/CI phức tạp — chỉ GitHub Pages tĩnh.

---

## 10. Rủi ro & lưu ý

- **Ảnh hoạ tiết:** cần nguồn PNG hoa đào/khung CC0 hợp pháp; repo kèm vài ảnh mẫu, chủ thiệp có thể thay.
- **Font script & dấu tiếng Việt:** đã kiểm chứng Pinyon Script hiển thị tốt dấu — vẫn cần kiểm tra lại trên nhiều trình duyệt khi dựng thật.
- **Google Apps Script:** giới hạn quota miễn phí dư sức cho quy mô đám cưới; cần deploy đúng quyền "Anyone".
- **`?name=` an toàn:** phải escape nội dung để tránh XSS.
- **Không sao chép nội dung/CSS** từ template gốc — chỉ tham khảo cấu trúc & bộ font (vốn là font mở).
