# Google Drive Ảnh Hosting — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển toàn bộ ảnh chụp từ local host sang Google Drive thumbnail API, giảm dung lượng tải trang từ ~239MB xuống ~50-100KB/ảnh.

**Architecture:** Một helper function `driveUrl(fileId, size)` sinh URL Google Drive thumbnail theo kích thước mong muốn. Render.js dùng `w400` cho hiển thị trang và `w1600` cho ảnh nền bìa. App.js dùng `w2000` cho lightbox zoom. CSS xóa background-image cứng, JS set inline style cho bìa. QR code giữ local.

**Tech Stack:** JavaScript ES modules, YAML config, Google Drive thumbnail API

**Prerequisites:** User cần upload ảnh lên Google Drive, set quyền "Anyone with the link can view", và ghi lại file ID cho từng ảnh trước khi thực hiện Task 5.

---

### Task 1: Tạo `driveUrl()` helper + test

**Files:**
- Create: `assets/js/lib/drive.js`
- Create: `tests/drive.test.js`

- [ ] **Step 1: Viết test cho `driveUrl`**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { driveUrl } from '../assets/js/lib/drive.js';

test('driveUrl tao URL thumbnail dung dinh dang', () => {
  assert.equal(
    driveUrl('186JFLMXgOvPInI0VLk4q7IUeEy7xYabc', 400),
    'https://drive.google.com/thumbnail?id=186JFLMXgOvPInI0VLk4q7IUeEy7xYabc&sz=w400'
  );
});

test('driveUrl voi size khac', () => {
  assert.equal(
    driveUrl('abc123', 2000),
    'https://drive.google.com/thumbnail?id=abc123&sz=w2000'
  );
});
```

- [ ] **Step 2: Chạy test để xác nhận fail**

Chạy: `node --experimental-test-modules tests/drive.test.js`
Expected: FAIL — `driveUrl` chưa tồn tại

- [ ] **Step 3: Viết `drive.js`**

```js
/**
 * Sinh Google Drive thumbnail URL từ file ID.
 * @param {string} fileId - Google Drive file ID
 * @param {number} size - chiều rộng mong muốn (px)
 * @return {string} URL thumbnail
 */
export function driveUrl(fileId, size) {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`;
}
```

- [ ] **Step 4: Chạy test để xác nhận pass**

Chạy: `node --experimental-test-modules tests/drive.test.js`
Expected: PASS — 2/2 tests pass

- [ ] **Step 5: Chạy toàn bộ test suite để xác nhận không regression**

Chạy: `npm test`
Expected: Tất cả test pass (bao gồm config.test.js, sanitize.test.js, datetime.test.js)

- [ ] **Step 6: Commit**

```bash
git add assets/js/lib/drive.js tests/drive.test.js
git commit -m "feat: add driveUrl helper for Google Drive thumbnail URLs"
```

---

### Task 2: Xóa `background-image` cứng khỏi `.bia` trong CSS

**Files:**
- Modify: `assets/css/style.css:75-77`

- [ ] **Step 1: Sửa selector `.bia` — giữ các thuộc tính khác, xóa `background-image`**

```css
/* ====== BIA ====== */
.bia{min-height:100vh;display:flex;align-items:center;justify-content:center;
     background-size:cover;background-position:center}
```

Cụ thể: xóa dòng `background-image:linear-gradient(rgba(255,248,244,.55),rgba(248,221,210,.55)),url('../images/bia.jpg');` khỏi selector `.bia` (dòng 76), giữ lại `background-size:cover;background-position:center`.

- [ ] **Step 2: Commit**

```bash
git add assets/css/style.css
git commit -m "refactor: remove hardcoded bia background-image from CSS"
```

---

### Task 3: Cập nhật `render.js` — dùng `driveUrl` cho tất cả ảnh

**Files:**
- Modify: `assets/js/render.js`

- [ ] **Step 1: Thêm import `driveUrl`**

Thêm vào đầu file (sau các import hiện có):

```js
import { driveUrl } from './lib/drive.js';
```

- [ ] **Step 2: Sửa `khoiNguoi()` — ảnh chân dung cô dâu / chú rể**

Thay đổi dòng 59:
```js
// Cũ:
<div class="nguoi__anh"><img src="../assets/${e(p.anh)}" alt="${e(p.ten_hien_thi)}" loading="lazy"></div>
// Mới:
<div class="nguoi__anh"><img src="${driveUrl(p.anh, 400)}" alt="${e(p.ten_hien_thi)}" loading="lazy"></div>
```

- [ ] **Step 3: Sửa `sectionChuyen()` — ảnh chuyện chúng mình**

Thay đổi dòng 83:
```js
// Cũ:
<div class="chuyen__anh"><img src="../assets/${e(c.anh)}" alt="Chuyện chúng mình" loading="lazy"></div>
// Mới:
<div class="chuyen__anh"><img src="${driveUrl(c.anh, 400)}" alt="Chuyện chúng mình" loading="lazy"></div>
```

- [ ] **Step 4: Sửa `sectionAlbum()` — ảnh thumbnail album**

Thay đổi dòng 93:
```js
// Cũ:
<img src="../assets/${e(src)}" alt="Ảnh cưới ${i + 1}" loading="lazy">
// Mới:
<img src="${driveUrl(src, 400)}" alt="Ảnh cưới ${i + 1}" loading="lazy">
```

- [ ] **Step 5: Sửa `sectionBia()` — thêm inline style background-image**

Thay đổi dòng 34, thêm `style` attribute vào thẻ `<section>`:

```js
// Cũ:
<section id="bia" class="section section--full bia reveal">
// Mới:
<section id="bia" class="section section--full bia reveal"
  style="background-image:linear-gradient(rgba(255,248,244,.55),rgba(248,221,210,.55)),url('${driveUrl(cfg.bia_anh, 1600)}')">
```

Lưu ý: `sectionBia(cfg)` đã nhận `cfg` làm tham số nên `cfg.bia_anh` có sẵn.

- [ ] **Step 6: Commit**

```bash
git add assets/js/render.js
git commit -m "refactor: use driveUrl for all image rendering, bia inline style"
```

---

### Task 4: Cập nhật `app.js` — dùng `driveUrl` cho lightbox

**Files:**
- Modify: `assets/js/app.js`

- [ ] **Step 1: Thêm import `driveUrl`**

Thêm vào đầu file (sau các import hiện có):

```js
import { driveUrl } from './lib/drive.js';
```

- [ ] **Step 2: Sửa `khoiTaoLightbox()` — ảnh lightbox dùng `w2000`**

Thay đổi dòng 137 trong hàm `show()`:
```js
// Cũ:
img.src = '../assets/' + anhs[idx];
// Mới:
img.src = driveUrl(anhs[idx], 2000);
```

- [ ] **Step 3: Commit**

```bash
git add assets/js/app.js
git commit -m "refactor: use driveUrl w2000 for lightbox images"
```

---

### Task 5: Cập nhật `config/common.yaml` — thêm `bia_anh`, chuyển path sang Drive ID

**Files:**
- Modify: `config/common.yaml`

**Lưu ý:** Bạn cần upload ảnh lên Google Drive trước, set quyền "Anyone with the link can view", rồi thay các placeholder `<...>` bên dưới bằng file ID thật.

- [ ] **Step 1: Thêm `bia_anh` và đổi tất cả trường `anh` sang Google Drive file ID**

```yaml
# ============================================================
#  THONG TIN DUNG CHUNG CHO CA 2 THIEP
#  (Sua noi dung o duoi, giu nguyen cac ten truong nhu "chu_re:", "co_dau:")
# ============================================================

bia_anh: "<BIA_FILE_ID>"             # anh nen bia (khuyen nghi anh ngang >= 1600px)

chu_re:
  ten_day_du: "Thái Bá Thám"
  ten_hien_thi: "Bá Thám"          # ten to o bia (chu thu phap)
  bo: "Ông Thái Hồng Thanh"
  me: "Bà Võ Thị Hương"
  anh: "<CHU_RE_FILE_ID>"

co_dau:
  ten_day_du: "Nguyễn Hoài Thanh"
  ten_hien_thi: "Hoài Thanh"
  bo: "Ông Nguyễn Lâm Trạch"
  me: "Bà Lê Thị Thanh Thuỷ"
  anh: "<CO_DAU_FILE_ID>"

# Loi ngo (1 cau mo dau, ban tu viet lai)
loi_ngo: "Chúng tôi sắp về chung một nhà — trân trọng mời bạn đến chung vui."

# Chuyen chung minh: 1 cau + 1 anh
chuyen_chung_minh:
  cau_noi: "Từ một lần gặp gỡ tình cờ, chúng mình đã chọn nhau cho cả chặng đường còn lại."
  anh: "<CHUYEN_FILE_ID>"

# Album anh cuoi (them bao nhieu tuy thich)
album:
  - "<ALBUM_01_FILE_ID>"
  - "<ALBUM_02_FILE_ID>"
  - "<ALBUM_03_FILE_ID>"
  - "<ALBUM_04_FILE_ID>"
  - "<ALBUM_05_FILE_ID>"
  - "<ALBUM_06_FILE_ID>"
  - "<ALBUM_07_FILE_ID>"
  - "<ALBUM_08_FILE_ID>"
  - "<ALBUM_09_FILE_ID>"
  - "<ALBUM_10_FILE_ID>"

# Mung cuoi (QR + so tai khoan) — QR giu local, khong doi
mung_cuoi:
  - nguoi: "Chú rể"
    ngan_hang: "Vietcombank"
    so_tk: "0123456789"
    chu_tk: "THAI BA THAM"
    anh_qr: "images/qr-chu-re.png"
  - nguoi: "Cô dâu"
    ngan_hang: "Techcombank"
    so_tk: "9876543210"
    chu_tk: "NGUYEN HOAI THANH"
    anh_qr: "images/qr-co-dau.png"

# Nhac nen
nhac:
  file: "audio/nhac-nen.mp3"
  tu_phat: true

# Mau sac (doi tuy thich)
mau:
  nen_1: "#fff8f4"
  nen_2: "#fdeee7"
  nen_3: "#f8ddd2"
  nhan: "#cf4257"
  nhan_dam: "#bf3a4f"
  chu_than: "#6a4a48"
  chu_dam: "#4a3331"
  hong_canh_hoa: "#f3b6c4"

# Hieu ung
hieu_ung:
  hoa_roi: true                    # canh hoa dao roi o bia

# URL Google Apps Script (dien sau khi deploy - xem README)
api_url: ""

# Loi cam on (footer)
loi_cam_on: "Sự hiện diện của Quý vị là niềm vinh hạnh cho gia đình chúng tôi."
```

Các thay đổi so với bản cũ:
- Thêm `bia_anh:` ở đầu file
- `chu_re.anh`: `"images/chu-re.jpg"` → `"<CHU_RE_FILE_ID>"`
- `co_dau.anh`: `"images/co-dau.jpg"` → `"<CO_DAU_FILE_ID>"`
- `chuyen_chung_minh.anh`: `"images/cau-chuyen.jpg"` → `"<CHUYEN_FILE_ID>"`
- `album[]`: tất cả `"images/album-XX.jpg"` → `"<ALBUM_XX_FILE_ID>"`
- `mung_cuoi[].anh_qr`: **giữ nguyên** `images/qr-chu-re.png` và `images/qr-co-dau.png`

- [ ] **Step 2: Điền Google Drive file ID thật**

Hướng dẫn lấy file ID từ Google Drive:
1. Upload ảnh lên Google Drive
2. Chuột phải → Share → General access → "Anyone with the link" → "Viewer"
3. Copy link: `https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing`
4. Lấy phần `<FILE_ID>` và thay vào placeholder tương ứng trong `config/common.yaml`

- [ ] **Step 3: Commit**

```bash
git add config/common.yaml
git commit -m "config: switch images to Google Drive file IDs, add bia_anh"
```

---

### Task 6: Kiểm tra thủ công

- [ ] **Step 1: Chạy HTTP server**

```bash
python -m http.server 5050
```

- [ ] **Step 2: Kiểm tra thiệp nhà trai**

Mở: `http://localhost:5050/nha-trai/`

Verify:
- Bìa hiển thị ảnh nền (qua Google Drive thumbnail w1600)
- Ảnh chân dung cô dâu chú rể hiển thị
- Ảnh chuyện chúng mình hiển thị
- Album thumbnails hiển thị đủ 10 ảnh
- QR code vẫn hiển thị (từ local)

- [ ] **Step 3: Kiểm tra lightbox**

Bấm vào một ảnh album → lightbox mở, ảnh nét (w2000).
Dùng phím mũi tên trái/phải để chuyển ảnh.
Bấm Escape hoặc nút × để đóng.

- [ ] **Step 4: Kiểm tra thiệp nhà gái**

Mở: `http://localhost:5050/nha-gai/`
Verify tương tự các bước trên.

- [ ] **Step 5: Kiểm tra responsive**

Mở DevTools → responsive mode:
- 375px (mobile): bố cục gọn, ảnh không bị tràn
- 1280px (desktop): bố cục đẹp

- [ ] **Step 6: Kiểm tra Network tab**

Mở DevTools → Network, tải lại trang.
Xác nhận mỗi ảnh thumbnail từ Google Drive có dung lượng < 100KB.

- [ ] **Step 7: Chạy test suite lần cuối**

```bash
npm test
```

Expected: Tất cả test pass.
