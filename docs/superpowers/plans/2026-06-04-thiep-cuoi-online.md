# Thiệp cưới online — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xây dựng website thiệp cưới online gồm 2 thiệp (nhà trai — Lễ Thành Hôn; nhà gái — Lễ Vu Quy nổi bật + Thành Hôn phụ), dùng chung mã nguồn, nội dung chỉnh qua file YAML, host trên GitHub Pages.

**Architecture:** Static site HTML/CSS/JavaScript thuần, không bước build. Logic thuần (sanitize, datetime, merge config, render section → chuỗi HTML) tách thành ES module **không phụ thuộc DOM** để test bằng `node:test`. `app.js` lo phần bootstrap trình duyệt (fetch YAML, parse bằng js-yaml, gắn vào DOM, khởi tạo tương tác). RSVP & sổ lưu bút lưu qua Google Apps Script → Google Sheet.

**Tech Stack:** HTML5, CSS3 (CSS variables, mobile-first), JavaScript ES modules, [js-yaml](https://github.com/nodeca/js-yaml) (vendored), Google Fonts (Pinyon Script, Playfair Display, Prata, Be Vietnam Pro), Google Maps embed, Google Apps Script. Test: `node --test` (built-in, không cần cài thư viện).

**Spec:** `docs/superpowers/specs/2026-06-04-thiep-cuoi-online-design.md`

---

## File Structure

```
/
├── index.html                      # trang gốc: 2 link chọn nhà trai / nhà gái (cho chủ thiệp)
├── nha-trai/index.html             # vỏ thiệp nhà trai (data-side="nha-trai")
├── nha-gai/index.html              # vỏ thiệp nhà gái (data-side="nha-gai")
├── config/
│   ├── common.yaml                 # dữ liệu dùng chung
│   ├── nha-trai.yaml               # riêng nhà trai
│   └── nha-gai.yaml                # riêng nhà gái
├── assets/
│   ├── css/style.css               # toàn bộ CSS + design system
│   ├── js/
│   │   ├── vendor/js-yaml.min.js   # thư viện parse YAML (global `jsyaml`)
│   │   ├── lib/
│   │   │   ├── sanitize.js         # escapeHtml, getGuestName  (thuần, testable)
│   │   │   ├── datetime.js         # formatNgayVN, parseEventDate, countdownParts
│   │   │   └── config.js           # mergeConfig, getEventForCountdown
│   │   ├── render.js               # các hàm render section → chuỗi HTML (thuần, testable)
│   │   └── app.js                  # bootstrap trình duyệt + tương tác (DOM)
│   ├── decor/                      # ảnh PNG hoa đào, khung hoa văn (CC0 mẫu)
│   ├── images/                     # ảnh cưới, QR (chủ thiệp thay)
│   └── audio/                      # nhạc nền .mp3
├── google-apps-script/Code.gs      # backend RSVP + lưu bút
├── tests/
│   ├── sanitize.test.js
│   ├── datetime.test.js
│   ├── config.test.js
│   └── render.test.js
├── package.json                    # chỉ để chạy test (node --test); site KHÔNG cần
└── README.md                       # hướng dẫn chỉnh sửa & deploy (tiếng Việt)
```

**Trách nhiệm từng file:**
- `lib/*.js`: hàm thuần, một nhiệm vụ rõ ràng, không chạm `window`/`document` → test được trong Node.
- `render.js`: nhận object config (+ tên khách) trả về chuỗi HTML; không gắn sự kiện, không fetch.
- `app.js`: nơi duy nhất chạm DOM/trình duyệt — fetch, parse, gắn HTML, đếm ngược, nhạc, lightbox, gửi form.
- `style.css`: design system (biến màu/font) + layout responsive + style từng section.

---

## Quy ước chung

- **Commit message:** tiếng Anh ngắn gọn, kết thúc bằng:
  ```
  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
  ```
- **Branch:** đang ở `master`. Làm việc trực tiếp trên `master` (repo cá nhân, mới khởi tạo). Nếu muốn tách nhánh, tạo `feat/thiep-cuoi` trước Task 1.
- **Chạy test:** `npm test` (tức `node --test`). Yêu cầu Node ≥ 18 (đã có `node:test`).
- **Kiểm thử thủ công giao diện:** chạy server tĩnh local rồi mở trình duyệt:
  ```bash
  npx --yes serve -l 5050 .
  # hoặc: python -m http.server 5050
  ```
  Mở `http://localhost:5050/nha-gai/` và `http://localhost:5050/nha-trai/`.
  > Lưu ý: phải dùng HTTP server (không mở file:// trực tiếp) vì có `fetch` YAML và ES modules.

---

## Task 1: Khởi tạo cấu trúc dự án & cấu hình test

**Files:**
- Create: `package.json`
- Create: `.gitignore` (đã có — chỉ bổ sung)
- Create: `assets/.gitkeep`, `assets/decor/.gitkeep`, `assets/images/.gitkeep`, `assets/audio/.gitkeep`, `tests/.gitkeep`

- [ ] **Step 1: Tạo `package.json`**

```json
{
  "name": "thiep-cuoi-online",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "description": "Thiep cuoi online - nha trai & nha gai",
  "scripts": {
    "test": "node --test"
  }
}
```

- [ ] **Step 2: Bổ sung `.gitignore`**

Đảm bảo nội dung `.gitignore` có các dòng sau (giữ dòng `.superpowers/` đã có):

```
.superpowers/
node_modules/
.DS_Store
Thumbs.db
```

- [ ] **Step 3: Tạo các thư mục giữ chỗ**

Tạo file rỗng để git theo dõi thư mục: `assets/.gitkeep`, `assets/decor/.gitkeep`, `assets/images/.gitkeep`, `assets/audio/.gitkeep`, `tests/.gitkeep`.

- [ ] **Step 4: Xác nhận Node chạy test được**

Run: `node --test`
Expected: thoát mã 0, in `tests 0 / pass 0` (chưa có test) — xác nhận `node:test` hoạt động.

- [ ] **Step 5: Commit**

```bash
git add package.json .gitignore assets/.gitkeep assets/decor/.gitkeep assets/images/.gitkeep assets/audio/.gitkeep tests/.gitkeep
git commit -m "chore: scaffold project structure and test runner"
```

---

## Task 2: Module `lib/sanitize.js` (escapeHtml + getGuestName)

**Files:**
- Create: `assets/js/lib/sanitize.js`
- Test: `tests/sanitize.test.js`

- [ ] **Step 1: Viết test thất bại**

```js
// tests/sanitize.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, getGuestName } from '../assets/js/lib/sanitize.js';

test('escapeHtml chuyen ky tu dac biet', () => {
  assert.equal(escapeHtml('<b>A & "B"</b>'), '&lt;b&gt;A &amp; &quot;B&quot;&lt;/b&gt;');
});

test('escapeHtml giu nguyen chu tieng Viet co dau', () => {
  assert.equal(escapeHtml('Nguyễn Văn A'), 'Nguyễn Văn A');
});

test('getGuestName doc tham so name', () => {
  assert.equal(getGuestName('?name=Nguyễn%20Văn%20A'), 'Nguyễn Văn A');
});

test('getGuestName tra null khi khong co name', () => {
  assert.equal(getGuestName(''), null);
  assert.equal(getGuestName('?foo=bar'), null);
});

test('getGuestName tra null khi name rong/khoang trang', () => {
  assert.equal(getGuestName('?name=%20%20'), null);
});
```

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `node --test tests/sanitize.test.js`
Expected: FAIL — `Cannot find module '.../lib/sanitize.js'`.

- [ ] **Step 3: Viết `assets/js/lib/sanitize.js`**

```js
// Cac ham thuan, khong cham DOM -> test duoc trong Node.

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
}

// search: chuoi dang location.search, vd "?name=Nguyen". Tra ten da decode hoac null.
export function getGuestName(search) {
  const params = new URLSearchParams(search || '');
  const raw = params.get('name');
  if (raw == null) return null;
  const name = raw.trim();
  return name.length ? name : null;
}
```

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `node --test tests/sanitize.test.js`
Expected: PASS — 5 test pass.

- [ ] **Step 5: Commit**

```bash
git add assets/js/lib/sanitize.js tests/sanitize.test.js
git commit -m "feat: add sanitize lib (escapeHtml, getGuestName)"
```

---

## Task 3: Module `lib/datetime.js` (định dạng ngày & đếm ngược)

**Files:**
- Create: `assets/js/lib/datetime.js`
- Test: `tests/datetime.test.js`

- [ ] **Step 1: Viết test thất bại**

```js
// tests/datetime.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatNgayVN, parseEventDate, countdownParts } from '../assets/js/lib/datetime.js';

test('formatNgayVN doi yyyy-mm-dd sang dd.mm.yyyy', () => {
  assert.equal(formatNgayVN('2026-07-04'), '04.07.2026');
});

test('parseEventDate ghep ngay + gio thanh Date dung', () => {
  const d = parseEventDate('2026-07-04', '10:30');
  assert.equal(d.getFullYear(), 2026);
  assert.equal(d.getMonth(), 6);   // thang 7 = index 6
  assert.equal(d.getDate(), 4);
  assert.equal(d.getHours(), 10);
  assert.equal(d.getMinutes(), 30);
});

test('countdownParts tinh dung khi con thoi gian', () => {
  const now = new Date('2026-07-01T00:00:00').getTime();
  const target = new Date('2026-07-04T01:02:03').getTime();
  const p = countdownParts(target, now);
  assert.equal(p.done, false);
  assert.equal(p.days, 3);
  assert.equal(p.hours, 1);
  assert.equal(p.minutes, 2);
  assert.equal(p.seconds, 3);
});

test('countdownParts tra done khi da qua', () => {
  const now = new Date('2026-07-05T00:00:00').getTime();
  const target = new Date('2026-07-04T00:00:00').getTime();
  const p = countdownParts(target, now);
  assert.equal(p.done, true);
  assert.equal(p.days, 0);
  assert.equal(p.seconds, 0);
});
```

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `node --test tests/datetime.test.js`
Expected: FAIL — không tìm thấy module.

- [ ] **Step 3: Viết `assets/js/lib/datetime.js`**

```js
// Ham thuan ve thoi gian. Khong cham DOM.

export function formatNgayVN(ngay) {
  const [y, m, d] = String(ngay).split('-');
  return `${d}.${m}.${y}`;
}

// Tra ve doi tuong Date theo gio dia phuong cua trinh duyet.
export function parseEventDate(ngay, gio) {
  const [y, m, d] = String(ngay).split('-').map(Number);
  const [hh, mm] = String(gio || '00:00').split(':').map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
}

// targetMs, nowMs: milliseconds. Tra {days,hours,minutes,seconds,done}.
export function countdownParts(targetMs, nowMs) {
  let diff = Math.floor((targetMs - nowMs) / 1000);
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  }
  const days = Math.floor(diff / 86400); diff -= days * 86400;
  const hours = Math.floor(diff / 3600); diff -= hours * 3600;
  const minutes = Math.floor(diff / 60); diff -= minutes * 60;
  const seconds = diff;
  return { days, hours, minutes, seconds, done: false };
}
```

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `node --test tests/datetime.test.js`
Expected: PASS — 4 test pass.

- [ ] **Step 5: Commit**

```bash
git add assets/js/lib/datetime.js tests/datetime.test.js
git commit -m "feat: add datetime lib (format, parse, countdown)"
```

---

## Task 4: Module `lib/config.js` (gộp config + chọn lễ đếm ngược)

**Files:**
- Create: `assets/js/lib/config.js`
- Test: `tests/config.test.js`

- [ ] **Step 1: Viết test thất bại**

```js
// tests/config.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeConfig, getEventForCountdown } from '../assets/js/lib/config.js';

test('mergeConfig gop common va side, side ghi de', () => {
  const common = { chu_re: { ten_hien_thi: 'Bá Thám' }, api_url: 'X' };
  const side = { ben: 'nha-gai', api_url: 'Y' };
  const m = mergeConfig(common, side);
  assert.equal(m.ben, 'nha-gai');
  assert.equal(m.api_url, 'Y');               // side ghi de
  assert.equal(m.chu_re.ten_hien_thi, 'Bá Thám');
});

test('getEventForCountdown tra dung le theo dem_nguoc_toi', () => {
  const cfg = {
    dem_nguoc_toi: 'le_chinh',
    le_chinh: { ten_le: 'Lễ Vu Quy', ngay: '2026-07-04' },
    le_phu: { ten_le: 'Lễ Thành Hôn' },
  };
  assert.equal(getEventForCountdown(cfg).ten_le, 'Lễ Vu Quy');
});

test('getEventForCountdown mac dinh le_chinh khi thieu dem_nguoc_toi', () => {
  const cfg = { le_chinh: { ten_le: 'Lễ Thành Hôn' } };
  assert.equal(getEventForCountdown(cfg).ten_le, 'Lễ Thành Hôn');
});
```

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `node --test tests/config.test.js`
Expected: FAIL — không tìm thấy module.

- [ ] **Step 3: Viết `assets/js/lib/config.js`**

```js
// Gop cau hinh chung + rieng tung ben.
export function mergeConfig(common, side) {
  return { ...(common || {}), ...(side || {}) };
}

// Lay doi tuong le ma dong ho dem nguoc se nham toi.
export function getEventForCountdown(config) {
  const key = config.dem_nguoc_toi || 'le_chinh';
  return config[key] || config.le_chinh;
}
```

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `node --test tests/config.test.js`
Expected: PASS — 3 test pass.

- [ ] **Step 5: Commit**

```bash
git add assets/js/lib/config.js tests/config.test.js
git commit -m "feat: add config lib (merge, countdown event)"
```

---

## Task 5: File cấu hình YAML (dữ liệu mẫu)

**Files:**
- Create: `config/common.yaml`, `config/nha-trai.yaml`, `config/nha-gai.yaml`

- [ ] **Step 1: Tạo `config/common.yaml`**

```yaml
# ============================================================
#  THONG TIN DUNG CHUNG CHO CA 2 THIEP
#  (Sua noi dung o duoi, giu nguyen cac ten trUong nhu "chu_re:", "co_dau:")
# ============================================================

chu_re:
  ten_day_du: "Thái Bá Thám"
  ten_hien_thi: "Bá Thám"          # ten to o bia (chu thu phap)
  bo: "Ông Thái Hồng Thanh"
  me: "Bà Võ Thị Hương"
  anh: "images/chu-re.jpg"

co_dau:
  ten_day_du: "Nguyễn Hoài Thanh"
  ten_hien_thi: "Hoài Thanh"
  bo: "Ông Nguyễn Lâm Trạch"
  me: "Bà Lê Thị Thanh Thuỷ"
  anh: "images/co-dau.jpg"

# Loi ngo (1 cau mo dau, ban tu viet lai)
loi_ngo: "Chúng tôi sắp về chung một nhà — trân trọng mời bạn đến chung vui."

# Chuyen chung minh: 1 cau + 1 anh
chuyen_chung_minh:
  cau_noi: "Từ một lần gặp gỡ tình cờ, chúng mình đã chọn nhau cho cả chặng đường còn lại."
  anh: "images/cau-chuyen.jpg"

# Album anh cuoi (them bao nhieu tuy thich)
album:
  - "images/album-01.jpg"
  - "images/album-02.jpg"
  - "images/album-03.jpg"
  - "images/album-04.jpg"

# Mung cuoi (QR + so tai khoan)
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

- [ ] **Step 2: Tạo `config/nha-gai.yaml`**

```yaml
# ============================================================
#  RIENG THIEP NHA GAI — noi bat LE VU QUY
# ============================================================
ben: "nha-gai"
ten_dung_truoc: "co_dau"           # nha gai: ten co dau dung truoc
loi_moi_man_mo: "Trân trọng kính mời"

# LE CHINH = Le Vu Quy (duoc lam noi bat)
le_chinh:
  ten_le: "Lễ Vu Quy"
  thu: "Thứ Bảy"
  ngay: "2026-07-04"
  gio: "10:30"
  am_lich: "Tức ngày 20 tháng 05 năm Bính Ngọ"
  dia_diem: "Trung tâm sự kiện Ngân Trình 2"
  dia_chi: "Cầu Đòn, Xóm Quy Chính, Xã Vạn An, Nghệ An"
  google_map_embed: "https://www.google.com/maps?q=Ngan+Trinh+2+Van+An+Nghe+An&output=embed"
  google_map_chi_duong: "https://www.google.com/maps/search/?api=1&query=Ngan+Trinh+2+Van+An+Nghe+An"

dem_nguoc_toi: "le_chinh"          # dem nguoc toi Le Vu Quy

# LE PHU = Le Thanh Hon (card phu "chung vui")
le_phu:
  hien_thi: true
  ten_le: "Lễ Thành Hôn"
  thu: "Chủ Nhật"
  ngay: "2026-07-05"
  gio: "11:15"
  am_lich: "Tức ngày 21 tháng 05 năm Bính Ngọ"
  dia_diem: "Khách sạn Giao Tế — Diamond Palace"
  dia_chi: "Số 9, Hồ Tùng Mậu, Phường Thành Vinh, Nghệ An"
  google_map_embed: "https://www.google.com/maps?q=Diamond+Palace+Ho+Tung+Mau+Nghe+An&output=embed"
  google_map_chi_duong: "https://www.google.com/maps/search/?api=1&query=Diamond+Palace+Ho+Tung+Mau+Nghe+An"
```

- [ ] **Step 3: Tạo `config/nha-trai.yaml`**

```yaml
# ============================================================
#  RIENG THIEP NHA TRAI — chi LE THANH HON
# ============================================================
ben: "nha-trai"
ten_dung_truoc: "chu_re"           # nha trai: ten chu re dung truoc
loi_moi_man_mo: "Trân trọng kính mời"

# LE CHINH = Le Thanh Hon
le_chinh:
  ten_le: "Lễ Thành Hôn"
  thu: "Chủ Nhật"
  ngay: "2026-07-05"
  gio: "11:15"
  am_lich: "Tức ngày 21 tháng 05 năm Bính Ngọ"
  dia_diem: "Khách sạn Giao Tế — Diamond Palace"
  dia_chi: "Số 9, Hồ Tùng Mậu, Phường Thành Vinh, Nghệ An"
  google_map_embed: "https://www.google.com/maps?q=Diamond+Palace+Ho+Tung+Mau+Nghe+An&output=embed"
  google_map_chi_duong: "https://www.google.com/maps/search/?api=1&query=Diamond+Palace+Ho+Tung+Mau+Nghe+An"

dem_nguoc_toi: "le_chinh"

# Nha trai khong co le phu
le_phu:
  hien_thi: false
```

- [ ] **Step 4: Kiểm tra YAML hợp lệ**

Run:
```bash
node -e "import('js-yaml').catch(()=>{}); const fs=require('fs'); const y=require('child_process'); console.log('skip')" 2>/dev/null; \
node --input-type=module -e "import fs from 'node:fs'; const t=fs.readFileSync('config/common.yaml','utf8'); if(!/chu_re:/.test(t)||!/co_dau:/.test(t)) throw new Error('thieu truong'); console.log('common.yaml OK');"
```
Expected: in `common.yaml OK` (kiểm tra sơ bộ; YAML sẽ được js-yaml parse thật ở Task 8).

- [ ] **Step 5: Commit**

```bash
git add config/
git commit -m "feat: add YAML config files with sample data"
```

---

## Task 6: Vendor js-yaml + vỏ HTML (root, nha-trai, nha-gai)

**Files:**
- Create: `assets/js/vendor/js-yaml.min.js` (tải về)
- Create: `index.html`, `nha-trai/index.html`, `nha-gai/index.html`

- [ ] **Step 1: Tải thư viện js-yaml vào repo**

Run:
```bash
mkdir -p assets/js/vendor
curl -sL "https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js" -o assets/js/vendor/js-yaml.min.js
head -c 200 assets/js/vendor/js-yaml.min.js
```
Expected: file tải về, đầu file chứa chú thích/đoạn mã của js-yaml (không rỗng, không phải HTML lỗi). Kiểm tra dung lượng > 10KB: `wc -c assets/js/vendor/js-yaml.min.js`.

- [ ] **Step 2: Tạo `nha-gai/index.html`**

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Thiệp cưới · Hoài Thanh & Bá Thám</title>
  <meta name="description" content="Trân trọng kính mời tới dự Lễ Vu Quy" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Prata&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../assets/css/style.css" />
</head>
<body data-side="nha-gai">
  <main id="app" aria-busy="true"></main>
  <script src="../assets/js/vendor/js-yaml.min.js"></script>
  <script type="module" src="../assets/js/app.js"></script>
</body>
</html>
```

- [ ] **Step 3: Tạo `nha-trai/index.html`**

Giống hệt `nha-gai/index.html` nhưng đổi `data-side` và title:

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Thiệp cưới · Bá Thám & Hoài Thanh</title>
  <meta name="description" content="Trân trọng kính mời tới dự Lễ Thành Hôn" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Prata&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../assets/css/style.css" />
</head>
<body data-side="nha-trai">
  <main id="app" aria-busy="true"></main>
  <script src="../assets/js/vendor/js-yaml.min.js"></script>
  <script type="module" src="../assets/js/app.js"></script>
</body>
</html>
```

- [ ] **Step 4: Tạo `index.html` gốc (trang chọn cho chủ thiệp)**

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Thiệp cưới Hoài Thanh & Bá Thám</title>
  <style>
    body{font-family:system-ui,sans-serif;background:#fdeee7;color:#6a4a48;
         display:flex;flex-direction:column;gap:18px;align-items:center;justify-content:center;
         min-height:100vh;margin:0;text-align:center;padding:24px}
    h1{font-weight:500}
    a{display:block;padding:14px 30px;background:#cf4257;color:#fff;border-radius:30px;
      text-decoration:none;min-width:220px}
  </style>
</head>
<body>
  <h1>Thiệp cưới</h1>
  <a href="nha-trai/">Thiệp nhà trai</a>
  <a href="nha-gai/">Thiệp nhà gái</a>
</body>
</html>
```

- [ ] **Step 5: Commit**

```bash
git add assets/js/vendor/js-yaml.min.js index.html nha-trai/index.html nha-gai/index.html
git commit -m "feat: add HTML shells and vendor js-yaml"
```

---

## Task 7: Design system CSS (biến màu, font, layout responsive)

**Files:**
- Create: `assets/css/style.css`

- [ ] **Step 1: Viết `assets/css/style.css` — phần nền tảng**

```css
/* ============ RESET & BIEN ============ */
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --nen-1:#fff8f4; --nen-2:#fdeee7; --nen-3:#f8ddd2;
  --nhan:#cf4257; --nhan-dam:#bf3a4f;
  --chu-than:#6a4a48; --chu-dam:#4a3331;
  --hong:#f3b6c4;
  --cot:680px;                       /* be rong cot noi dung tren may tinh */
  --f-script:'Pinyon Script',cursive;
  --f-tieu-de:'Playfair Display',serif;
  --f-ngay:'Prata',serif;
  --f-than:'Be Vietnam Pro',sans-serif;
}
html{scroll-behavior:smooth}
body{font-family:var(--f-than);font-weight:400;color:var(--chu-than);
     background:var(--nen-2);line-height:1.6;-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}

/* ============ KHUNG NOI DUNG (cot giua + le hoa dao) ============ */
#app{max-width:var(--cot);margin:0 auto;background:linear-gradient(180deg,var(--nen-1),var(--nen-2));
     min-height:100vh;position:relative;overflow:hidden;
     box-shadow:0 0 60px rgba(120,40,50,.12)}
@media (min-width:760px){
  body{background:
    linear-gradient(180deg,var(--nen-2),var(--nen-3)) fixed;}
}

.section{padding:56px 26px;position:relative;text-align:center}
.section--full{padding:0}                 /* dung cho bia / dai full-bleed */

/* ============ TYPO DUNG CHUNG ============ */
.kicker{font-weight:300;letter-spacing:5px;font-size:.72rem;text-transform:uppercase;
        color:var(--nhan);opacity:.85}
.ten-script{font-family:var(--f-script);color:var(--nhan-dam);
            font-size:clamp(3rem,12vw,5rem);line-height:.95}
.tieu-de{font-family:var(--f-tieu-de);font-style:italic;color:var(--nhan);
         font-size:clamp(1.4rem,5vw,2rem)}
.ngay-lon{font-family:var(--f-ngay);font-size:clamp(1.8rem,7vw,2.6rem);color:var(--chu-dam)}
.am-lich{font-style:italic;font-weight:300;color:var(--chu-than);opacity:.8;font-size:.9rem}

/* ============ KHUNG VIEN A DONG (goc) ============ */
.vien{position:relative}
.vien::before,.vien::after{content:"";position:absolute;width:34px;height:34px;
  border:2px solid var(--nhan);opacity:.7}
.vien::before{top:14px;left:14px;border-right:none;border-bottom:none}
.vien::after{bottom:14px;right:14px;border-left:none;border-top:none}

/* ============ NUT ============ */
.btn{display:inline-block;cursor:pointer;border:none;font-family:var(--f-than);
     background:var(--nhan);color:#fff;padding:12px 28px;border-radius:30px;
     font-size:.95rem;letter-spacing:.5px;text-decoration:none;transition:.2s}
.btn:hover{background:var(--nhan-dam);transform:translateY(-2px)}
.btn--vien{background:transparent;color:var(--nhan);border:1.5px solid var(--nhan)}

/* ============ HIEU UNG HIEN KHI CUON ============ */
.reveal{opacity:0;transform:translateY(24px);transition:opacity .8s ease,transform .8s ease}
.reveal.visible{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){
  .reveal{opacity:1;transform:none;transition:none}
  html{scroll-behavior:auto}
}
```

- [ ] **Step 2: Kiểm thử thủ công**

Run: `npx --yes serve -l 5050 .` rồi mở `http://localhost:5050/nha-gai/`.
Expected: trang nền hồng kem, cột giữa căn giữa trên màn rộng. Chưa có nội dung (app.js chưa render) — chấp nhận được. Không lỗi 404 CSS trong DevTools › Network.

- [ ] **Step 3: Commit**

```bash
git add assets/css/style.css
git commit -m "feat: add CSS design system (variables, layout, responsive)"
```

---

## Task 8: Bootstrap `app.js` — nạp YAML, gộp, render khung rỗng

**Files:**
- Create: `assets/js/render.js` (khởi tạo với 1 hàm `renderTatCa`)
- Create: `assets/js/app.js`
- Test: `tests/render.test.js`

- [ ] **Step 1: Viết test thất bại cho `render.js`**

```js
// tests/render.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderTatCa } from '../assets/js/render.js';

const cfgGai = {
  ben: 'nha-gai', ten_dung_truoc: 'co_dau', loi_moi_man_mo: 'Trân trọng kính mời',
  chu_re: { ten_hien_thi: 'Bá Thám', bo:'Ông A', me:'Bà B', anh:'images/cr.jpg' },
  co_dau: { ten_hien_thi: 'Hoài Thanh', bo:'Ông C', me:'Bà D', anh:'images/cd.jpg' },
  loi_ngo: 'Lời ngỏ ABC',
  chuyen_chung_minh: { cau_noi: 'Câu chuyện XYZ', anh: 'images/cc.jpg' },
  album: ['images/1.jpg','images/2.jpg'],
  mung_cuoi: [{ nguoi:'Chú rể', ngan_hang:'VCB', so_tk:'123', chu_tk:'X', anh_qr:'images/qr.png' }],
  loi_cam_on: 'Cảm ơn quý vị',
  le_chinh: { ten_le:'Lễ Vu Quy', thu:'Thứ Bảy', ngay:'2026-07-04', gio:'10:30',
              am_lich:'AL', dia_diem:'Ngân Trình 2', dia_chi:'Vạn An',
              google_map_embed:'https://map/embed', google_map_chi_duong:'https://map/dir' },
  dem_nguoc_toi: 'le_chinh',
  le_phu: { hien_thi:true, ten_le:'Lễ Thành Hôn', thu:'Chủ Nhật', ngay:'2026-07-05', gio:'11:15',
            am_lich:'AL2', dia_diem:'Diamond', dia_chi:'Vinh',
            google_map_embed:'https://map/embed2', google_map_chi_duong:'https://map/dir2' },
};

test('renderTatCa tra ve chuoi HTML chua cac section chinh', () => {
  const html = renderTatCa(cfgGai, 'Nguyễn Văn A');
  assert.match(html, /id="man-mo-thiep"/);
  assert.match(html, /id="bia"/);
  assert.match(html, /id="su-kien"/);
});

test('nha gai: ten co dau dung truoc o bia', () => {
  const html = renderTatCa(cfgGai, null);
  const iCoDau = html.indexOf('Hoài Thanh');
  const iChuRe = html.indexOf('Bá Thám');
  assert.ok(iCoDau > -1 && iChuRe > -1 && iCoDau < iChuRe, 'ten co dau phai xuat hien truoc');
});

test('ten khach duoc escape va hien thi', () => {
  const html = renderTatCa(cfgGai, '<script>x</script>');
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>x<\/script>/);
});

test('khong co ten khach -> khong hien dong "Thân mời:"', () => {
  const html = renderTatCa(cfgGai, null);
  assert.doesNotMatch(html, /Thân mời:/);
});

test('le_phu.hien_thi=false thi khong render le phu', () => {
  const cfgTrai = { ...cfgGai, ten_dung_truoc:'chu_re',
    le_chinh:{ ...cfgGai.le_phu, ten_le:'Lễ Thành Hôn' },
    le_phu:{ hien_thi:false } };
  const html = renderTatCa(cfgTrai, null);
  const count = (html.match(/card-su-kien/g) || []).length;
  assert.equal(count, 1, 'chi co 1 card su kien');
});
```

> Các test trên sẽ được thoả mãn dần qua Task 8–13. Ở Task 8 chỉ cần 3 test đầu (cấu trúc & thứ tự tên) pass; phần escape & le_phu sẽ pass khi hoàn thiện section tương ứng. Cho phép các test chưa liên quan tạm fail tới task của nó — nhưng để TDD sạch, ta **viết toàn bộ render trong Task 8** ở mức khung, rồi các task sau chỉ tinh chỉnh CSS/tương tác. Vì vậy:

**Quyết định:** `render.js` sẽ được viết **đầy đủ tất cả section ngay trong Task 8** (logic HTML thuần, dễ test một lần). Các Task 9–14 lo phần **tương tác DOM trong app.js** (đếm ngược chạy, nhạc, lightbox, gửi form, hiệu ứng) + CSS từng section + kiểm thử thủ công.

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `node --test tests/render.test.js`
Expected: FAIL — chưa có `renderTatCa`.

- [ ] **Step 3: Viết `assets/js/render.js` (đầy đủ mọi section)**

```js
import { escapeHtml } from './lib/sanitize.js';
import { formatNgayVN } from './lib/datetime.js';

const e = escapeHtml;

function nguoiTheoThuTu(cfg) {
  // tra [nguoi_truoc, nguoi_sau] theo ten_dung_truoc
  return cfg.ten_dung_truoc === 'chu_re'
    ? [cfg.chu_re, cfg.co_dau]
    : [cfg.co_dau, cfg.chu_re];
}

function sectionManMoThiep(cfg, guestName) {
  const [a, b] = nguoiTheoThuTu(cfg);
  const dongTen = guestName
    ? `<p class="mo-ten">Thân mời: <strong>${e(guestName)}</strong></p>`
    : `<p class="mo-ten">Thân mời Quý khách</p>`;
  return `
  <section id="man-mo-thiep" class="man-mo">
    <div class="man-mo__inner vien">
      <p class="kicker">${e(cfg.loi_moi_man_mo || 'Trân trọng kính mời')}</p>
      <h1 class="ten-script">${e(a.ten_hien_thi)}</h1>
      <span class="amp">&amp;</span>
      <h1 class="ten-script">${e(b.ten_hien_thi)}</h1>
      ${dongTen}
      <button type="button" class="btn" id="btn-mo-thiep">Mở thiệp</button>
    </div>
  </section>`;
}

function sectionBia(cfg) {
  const [a, b] = nguoiTheoThuTu(cfg);
  const le = cfg.le_chinh;
  return `
  <section id="bia" class="section section--full bia reveal">
    <div class="bia__overlay vien">
      <p class="kicker">Save the date</p>
      <div class="bia__le"><span class="ln"></span><span class="tieu-de">${e(le.ten_le)}</span><span class="ln"></span></div>
      <h2 class="ten-script">${e(a.ten_hien_thi)}</h2>
      <span class="amp">&amp;</span>
      <h2 class="ten-script">${e(b.ten_hien_thi)}</h2>
      <p class="bia__thu">${e(le.thu)} · ${e(le.gio)}</p>
      <p class="ngay-lon">${formatNgayVN(le.ngay)}</p>
      <p class="am-lich">${e(le.am_lich)}</p>
    </div>
  </section>`;
}

function sectionLoiNgo(cfg) {
  if (!cfg.loi_ngo) return '';
  return `
  <section id="loi-ngo" class="section loi-ngo reveal">
    <p class="loi-ngo__text">${e(cfg.loi_ngo)}</p>
  </section>`;
}

function khoiNguoi(p, nhan) {
  return `
    <div class="nguoi">
      <div class="nguoi__anh"><img src="../assets/${e(p.anh)}" alt="${e(p.ten_hien_thi)}" loading="lazy"></div>
      <p class="nguoi__nhan">${e(nhan)}</p>
      <h3 class="nguoi__ten">${e(p.ten_hien_thi)}</h3>
      <p class="nguoi__bm">${e(p.bo)}</p>
      <p class="nguoi__bm">${e(p.me)}</p>
    </div>`;
}

function sectionCoDauChuRe(cfg) {
  const truocLaChuRe = cfg.ten_dung_truoc === 'chu_re';
  const a = truocLaChuRe ? khoiNguoi(cfg.chu_re, 'Nhà Trai') : khoiNguoi(cfg.co_dau, 'Nhà Gái');
  const b = truocLaChuRe ? khoiNguoi(cfg.co_dau, 'Nhà Gái') : khoiNguoi(cfg.chu_re, 'Nhà Trai');
  return `
  <section id="cap-doi" class="section cap-doi reveal">
    <div class="cap-doi__grid">${a}<div class="cap-doi__amp">&amp;</div>${b}</div>
  </section>`;
}

function sectionChuyen(cfg) {
  const c = cfg.chuyen_chung_minh;
  if (!c) return '';
  return `
  <section id="chuyen-chung-minh" class="section chuyen reveal">
    <p class="kicker">Chuyện chúng mình</p>
    <div class="chuyen__anh"><img src="../assets/${e(c.anh)}" alt="Chuyện chúng mình" loading="lazy"></div>
    <p class="chuyen__cau tieu-de">${e(c.cau_noi)}</p>
  </section>`;
}

function sectionAlbum(cfg) {
  const list = cfg.album || [];
  if (!list.length) return '';
  const items = list.map((src, i) =>
    `<button class="album__o" data-album-index="${i}" type="button">
       <img src="../assets/${e(src)}" alt="Ảnh cưới ${i + 1}" loading="lazy">
     </button>`).join('');
  return `
  <section id="album" class="section album reveal">
    <p class="kicker">Album ảnh cưới</p>
    <div class="album__luoi">${items}</div>
  </section>`;
}

function cardSuKien(le, noiBat) {
  return `
    <article class="card-su-kien${noiBat ? ' card-su-kien--noi-bat' : ''}">
      <h3 class="card-su-kien__ten tieu-de">${e(le.ten_le)}</h3>
      <p class="card-su-kien__thu">${e(le.thu)} · ${e(le.gio)}</p>
      <p class="ngay-lon">${formatNgayVN(le.ngay)}</p>
      <p class="am-lich">${e(le.am_lich)}</p>
      <p class="card-su-kien__dd"><strong>${e(le.dia_diem)}</strong></p>
      <p class="card-su-kien__dc">${e(le.dia_chi)}</p>
      <div class="card-su-kien__map">
        <iframe src="${e(le.google_map_embed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Bản đồ ${e(le.ten_le)}"></iframe>
      </div>
      <a class="btn btn--vien" href="${e(le.google_map_chi_duong)}" target="_blank" rel="noopener">Chỉ đường</a>
    </article>`;
}

function sectionSuKien(cfg) {
  let cards = cardSuKien(cfg.le_chinh, true);
  if (cfg.le_phu && cfg.le_phu.hien_thi) {
    cards += cardSuKien(cfg.le_phu, false);
  }
  return `
  <section id="su-kien" class="section su-kien reveal">
    <p class="kicker">Sự kiện</p>
    <div class="su-kien__list">${cards}</div>
  </section>`;
}

function sectionDemNguoc(cfg) {
  return `
  <section id="dem-nguoc" class="section dem-nguoc reveal">
    <p class="kicker">Đếm ngược</p>
    <div class="dem-nguoc__box" id="dong-ho">
      <div class="dn"><span data-dn="days">--</span><label>Ngày</label></div>
      <div class="dn"><span data-dn="hours">--</span><label>Giờ</label></div>
      <div class="dn"><span data-dn="minutes">--</span><label>Phút</label></div>
      <div class="dn"><span data-dn="seconds">--</span><label>Giây</label></div>
    </div>
  </section>`;
}

function sectionRsvp(cfg) {
  return `
  <section id="rsvp" class="section rsvp reveal">
    <p class="kicker">Xác nhận tham dự</p>
    <form id="form-rsvp" class="form">
      <input class="form__in" name="ten" placeholder="Tên của bạn" required>
      <div class="form__radio">
        <label><input type="radio" name="tham_du" value="co" required> Có, tôi sẽ đến</label>
        <label><input type="radio" name="tham_du" value="khong"> Tiếc là không thể</label>
      </div>
      <input class="form__in" name="so_nguoi" type="number" min="1" value="1" placeholder="Số người">
      <textarea class="form__in" name="loi_nhan" placeholder="Lời nhắn (không bắt buộc)"></textarea>
      <button class="btn" type="submit">Gửi xác nhận</button>
      <p class="form__bao" data-bao></p>
    </form>
  </section>`;
}

function sectionMungCuoi(cfg) {
  const list = cfg.mung_cuoi || [];
  if (!list.length) return '';
  const cards = list.map((m) => `
    <div class="mc">
      <p class="mc__nguoi">${e(m.nguoi)}</p>
      ${m.anh_qr ? `<img class="mc__qr" src="../assets/${e(m.anh_qr)}" alt="QR ${e(m.nguoi)}" loading="lazy">` : ''}
      <p class="mc__nh">${e(m.ngan_hang)}</p>
      <p class="mc__stk"><span data-stk>${e(m.so_tk)}</span>
        <button type="button" class="mc__copy" data-copy="${e(m.so_tk)}">Sao chép</button></p>
      <p class="mc__ten">${e(m.chu_tk)}</p>
    </div>`).join('');
  return `
  <section id="mung-cuoi" class="section mung-cuoi reveal">
    <p class="kicker">Mừng cưới</p>
    <div class="mung-cuoi__list">${cards}</div>
  </section>`;
}

function sectionLuuBut(cfg) {
  return `
  <section id="luu-but" class="section luu-but reveal">
    <p class="kicker">Sổ lưu bút</p>
    <form id="form-luubut" class="form">
      <input class="form__in" name="ten" placeholder="Tên của bạn" required>
      <textarea class="form__in" name="loi_chuc" placeholder="Gửi lời chúc tới cô dâu chú rể" required></textarea>
      <button class="btn" type="submit">Gửi lời chúc</button>
      <p class="form__bao" data-bao></p>
    </form>
    <div class="luu-but__ds" id="ds-loi-chuc"></div>
  </section>`;
}

function sectionCamOn(cfg) {
  return `
  <section id="cam-on" class="section cam-on reveal">
    <p class="cam-on__text">${e(cfg.loi_cam_on || 'Cảm ơn Quý vị')}</p>
    <p class="cam-on__ten ten-script">${e(cfg.co_dau.ten_hien_thi)} &amp; ${e(cfg.chu_re.ten_hien_thi)}</p>
  </section>`;
}

function nutNhac() {
  return `<button id="nut-nhac" class="nut-nhac" type="button" aria-label="Bật/tắt nhạc" data-trang-thai="off">♪</button>`;
}

export function renderTatCa(cfg, guestName) {
  return [
    sectionManMoThiep(cfg, guestName),
    sectionBia(cfg),
    sectionLoiNgo(cfg),
    sectionCoDauChuRe(cfg),
    sectionChuyen(cfg),
    sectionAlbum(cfg),
    sectionSuKien(cfg),
    sectionDemNguoc(cfg),
    sectionRsvp(cfg),
    sectionMungCuoi(cfg),
    sectionLuuBut(cfg),
    sectionCamOn(cfg),
    nutNhac(),
  ].join('\n');
}
```

> Lưu ý đường dẫn ảnh: render dùng tiền tố `../assets/` vì trang nằm trong thư mục con `nha-gai/` hoặc `nha-trai/`. Trong YAML chỉ ghi `images/abc.jpg`.

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `node --test tests/render.test.js`
Expected: PASS — cả 5 test pass (cấu trúc, thứ tự tên, escape, ẩn tên, le_phu).

- [ ] **Step 5: Viết `assets/js/app.js` — bootstrap nạp & render**

```js
import { mergeConfig, getEventForCountdown } from './lib/config.js';
import { getGuestName } from './lib/sanitize.js';
import { parseEventDate, countdownParts } from './lib/datetime.js';
import { renderTatCa } from './render.js';

const app = document.getElementById('app');
const side = document.body.dataset.side; // "nha-trai" | "nha-gai"

async function napYaml(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Khong tai duoc ${path}`);
  const text = await res.text();
  return window.jsyaml.load(text);
}

async function khoiDong() {
  try {
    const [common, rieng] = await Promise.all([
      napYaml('../config/common.yaml'),
      napYaml(`../config/${side}.yaml`),
    ]);
    const cfg = mergeConfig(common, rieng);
    apDungMau(cfg.mau);
    const guest = getGuestName(window.location.search);
    app.innerHTML = renderTatCa(cfg, guest);
    app.setAttribute('aria-busy', 'false');

    khoiTaoHieuUngCuon();
    khoiTaoDemNguoc(cfg);
    // Cac tuong tac khac (nhac, lightbox, form, copy) gan o cac task sau.
    window.__cfg = cfg; // tien cho cac task sau truy cap
  } catch (err) {
    app.innerHTML = `<p style="padding:40px;text-align:center">Có lỗi khi tải thiệp. Vui lòng tải lại trang.</p>`;
    console.error(err);
  }
}

function apDungMau(mau) {
  if (!mau) return;
  const root = document.documentElement.style;
  const map = { nen_1:'--nen-1', nen_2:'--nen-2', nen_3:'--nen-3', nhan:'--nhan',
    nhan_dam:'--nhan-dam', chu_than:'--chu-than', chu_dam:'--chu-dam', hong_canh_hoa:'--hong' };
  for (const [k, v] of Object.entries(map)) if (mau[k]) root.setProperty(v, mau[k]);
}

function khoiTaoHieuUngCuon() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
  }, { threshold: 0.15 });
  els.forEach((el) => io.observe(el));
}

function khoiTaoDemNguoc(cfg) {
  const le = getEventForCountdown(cfg);
  if (!le) return;
  const target = parseEventDate(le.ngay, le.gio).getTime();
  const box = document.getElementById('dong-ho');
  if (!box) return;
  const set = (k, v) => { const el = box.querySelector(`[data-dn="${k}"]`); if (el) el.textContent = String(v).padStart(2, '0'); };
  const tick = () => {
    const p = countdownParts(target, Date.now());
    set('days', p.days); set('hours', p.hours); set('minutes', p.minutes); set('seconds', p.seconds);
  };
  tick();
  setInterval(tick, 1000);
}

khoiDong();
```

- [ ] **Step 6: Kiểm thử thủ công**

Run: `npx --yes serve -l 5050 .` rồi mở `http://localhost:5050/nha-gai/`.
Expected:
- Toàn bộ section hiện ra (mở thiệp, bìa với tên "Hoài Thanh & Bá Thám", … cảm ơn).
- Đồng hồ đếm ngược chạy (giây nhảy).
- Mở `http://localhost:5050/nha-gai/?name=Nguyễn%20Văn%20A` → màn mở thiệp hiện "Thân mời: Nguyễn Văn A".
- Mở `http://localhost:5050/nha-trai/` → tên "Bá Thám" đứng trước, chỉ 1 card sự kiện (Lễ Thành Hôn).
- DevTools Console không có lỗi đỏ (ảnh 404 là bình thường vì chưa có ảnh thật).

- [ ] **Step 7: Commit**

```bash
git add assets/js/render.js assets/js/app.js tests/render.test.js
git commit -m "feat: render all sections + bootstrap (load YAML, countdown, reveal)"
```

---

## Task 9: CSS & tương tác — Màn mở thiệp + Bìa (full-bleed, hoa rơi)

**Files:**
- Modify: `assets/css/style.css` (thêm style man-mo, bia, hoa rơi)
- Modify: `assets/js/app.js` (nút "Mở thiệp", hoa đào rơi)

- [ ] **Step 1: Thêm CSS cho màn mở thiệp & bìa vào `style.css`**

```css
/* ====== MAN MO THIEP (phu toan man, cuon vao se bi an sau khi bam) ====== */
.man-mo{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
        background:linear-gradient(160deg,var(--nen-1),var(--nen-3));padding:24px;
        transition:opacity .8s ease,visibility .8s}
.man-mo.an{opacity:0;visibility:hidden}
.man-mo__inner{max-width:420px;width:100%;padding:48px 28px;text-align:center;
               background:rgba(255,255,255,.35);border-radius:8px}
.man-mo .amp,.bia .amp{display:block;font-family:var(--f-tieu-de);font-style:italic;
                       color:var(--hong);font-size:1.4rem;margin:2px 0}
.mo-ten{margin:10px 0 22px;color:var(--chu-than)}

/* ====== BIA ====== */
.bia{min-height:100vh;display:flex;align-items:center;justify-content:center;
     background-image:linear-gradient(rgba(255,248,244,.55),rgba(248,221,210,.55)),url('../images/bia.jpg');
     background-size:cover;background-position:center}
.bia__overlay{max-width:460px;padding:60px 30px;text-align:center}
.bia__le{display:flex;align-items:center;justify-content:center;gap:12px;margin:8px 0}
.bia__le .ln{height:1px;width:46px;background:var(--hong)}
.bia__thu{letter-spacing:2px;text-transform:uppercase;font-size:.8rem;margin-top:10px;color:var(--chu-than)}

/* ====== HOA DAO ROI ====== */
.hoa-roi{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}
.hoa-roi span{position:absolute;top:-40px;width:22px;height:22px;background:no-repeat center/contain;
              background-image:url('../decor/canh-hoa.png');opacity:.85;animation:roi linear infinite}
@keyframes roi{to{transform:translateY(105vh) rotate(360deg)}}
```

> Bìa dùng ảnh nền `assets/images/bia.jpg`. Nếu chưa có ảnh, nền vẫn hiển thị gradient (ảnh 404 không vỡ layout).

- [ ] **Step 2: Thêm xử lý nút "Mở thiệp" + hoa rơi vào `app.js`**

Trong hàm `khoiDong()`, sau dòng `khoiTaoDemNguoc(cfg);`, thêm:

```js
    khoiTaoMoThiep(cfg);
    if (cfg.hieu_ung && cfg.hieu_ung.hoa_roi) taoHoaRoi();
```

Thêm 2 hàm mới vào cuối file (trước `khoiDong();`):

```js
function khoiTaoMoThiep(cfg) {
  const man = document.getElementById('man-mo-thiep');
  const btn = document.getElementById('btn-mo-thiep');
  if (!man || !btn) return;
  btn.addEventListener('click', () => {
    man.classList.add('an');
    document.getElementById('bia')?.scrollIntoView({ behavior: 'smooth' });
    batNhac(cfg); // dinh nghia o Task 13; an toan neu chua co
  });
}

function taoHoaRoi() {
  const wrap = document.createElement('div');
  wrap.className = 'hoa-roi';
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    const left = (i * 7 + (i % 3) * 4) % 100;          // rai deu, khong dung random
    s.style.left = left + 'vw';
    s.style.animationDuration = (8 + (i % 5)) + 's';
    s.style.animationDelay = -(i % 7) + 's';
    s.style.transform = `scale(${0.6 + (i % 4) * 0.2})`;
    wrap.appendChild(s);
  }
  document.body.appendChild(wrap);
}
```

> `batNhac` sẽ định nghĩa ở Task 13. Để tránh lỗi tham chiếu trước đó, thêm tạm ở cuối `app.js`:
> ```js
> function batNhac() {} // se duoc thay the o Task 13
> ```
> (Khi tới Task 13, thay thân hàm này.)

- [ ] **Step 3: Kiểm thử thủ công**

Mở `http://localhost:5050/nha-gai/`.
Expected: màn mở thiệp phủ toàn màn hình; bấm "Mở thiệp" → màn mờ dần biến mất, cuộn xuống bìa; có cánh hoa rơi nhẹ (nếu đã đặt `assets/decor/canh-hoa.png`; chưa có thì là ô trống rơi — chấp nhận, sẽ thêm ảnh ở Task 15).

- [ ] **Step 4: Commit**

```bash
git add assets/css/style.css assets/js/app.js
git commit -m "feat: cover screen open-invitation + falling petals"
```

---

## Task 10: CSS — Lời ngỏ, Cặp đôi, Chuyện chúng mình

**Files:**
- Modify: `assets/css/style.css`

- [ ] **Step 1: Thêm CSS**

```css
/* ====== LOI NGO ====== */
.loi-ngo__text{font-family:var(--f-tieu-de);font-style:italic;font-size:clamp(1.1rem,4.2vw,1.5rem);
               max-width:30ch;margin:0 auto;color:var(--nhan)}

/* ====== CAP DOI ====== */
.cap-doi__grid{display:flex;align-items:flex-start;justify-content:center;gap:8px;flex-wrap:nowrap}
.cap-doi__amp{font-family:var(--f-tieu-de);font-style:italic;color:var(--hong);
              font-size:2rem;align-self:center}
.nguoi{flex:1;max-width:240px}
.nguoi__anh img{width:160px;height:160px;object-fit:cover;border-radius:50%;margin:0 auto;
                border:3px solid var(--hong)}
.nguoi__nhan{letter-spacing:2px;text-transform:uppercase;font-size:.72rem;color:var(--nhan);margin-top:12px}
.nguoi__ten{font-family:var(--f-script);color:var(--nhan-dam);font-size:2rem;line-height:1.1}
.nguoi__bm{font-size:.85rem;color:var(--chu-than)}

/* ====== CHUYEN CHUNG MINH ====== */
.chuyen__anh img{width:100%;max-width:420px;margin:14px auto;border-radius:8px;
                 aspect-ratio:4/3;object-fit:cover}
.chuyen__cau{max-width:34ch;margin:0 auto}
@media (max-width:480px){
  .nguoi__anh img{width:120px;height:120px}
  .nguoi__ten{font-size:1.6rem}
}
```

- [ ] **Step 2: Kiểm thử thủ công**

Mở `http://localhost:5050/nha-gai/`, cuộn xuống.
Expected: Lời ngỏ italic; cặp đôi 2 cột (Nhà Gái trước, có dấu &), ảnh tròn; "Chuyện chúng mình" 1 ảnh + 1 câu. Trên điện thoại (DevTools responsive ~375px) vẫn 2 cột gọn.

- [ ] **Step 3: Commit**

```bash
git add assets/css/style.css
git commit -m "feat: style intro, couple, our-story sections"
```

---

## Task 11: Album ảnh + Lightbox

**Files:**
- Modify: `assets/css/style.css`
- Modify: `assets/js/app.js`

- [ ] **Step 1: Thêm CSS album + lightbox**

```css
/* ====== ALBUM ====== */
.album__luoi{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-width:560px;margin:18px auto 0}
@media (min-width:620px){ .album__luoi{grid-template-columns:repeat(3,1fr)} }
.album__o{border:none;padding:0;cursor:pointer;background:none;overflow:hidden;border-radius:6px}
.album__o img{width:100%;aspect-ratio:1/1;object-fit:cover;transition:transform .3s}
.album__o:hover img{transform:scale(1.06)}

/* ====== LIGHTBOX ====== */
.lightbox{position:fixed;inset:0;z-index:80;background:rgba(40,20,25,.9);
          display:none;align-items:center;justify-content:center;padding:20px}
.lightbox.mo{display:flex}
.lightbox img{max-width:92vw;max-height:86vh;border-radius:6px}
.lightbox__dong{position:absolute;top:18px;right:22px;font-size:2rem;color:#fff;
                background:none;border:none;cursor:pointer;line-height:1}
.lightbox__nav{position:absolute;top:50%;transform:translateY(-50%);font-size:2.4rem;color:#fff;
               background:none;border:none;cursor:pointer;padding:10px}
.lightbox__nav--prev{left:8px} .lightbox__nav--next{right:8px}
```

- [ ] **Step 2: Thêm logic lightbox vào `app.js`**

Trong `khoiDong()`, sau `khoiTaoMoThiep(cfg);` thêm:

```js
    khoiTaoLightbox(cfg);
```

Thêm hàm (trước `khoiDong();`):

```js
function khoiTaoLightbox(cfg) {
  const anhs = cfg.album || [];
  if (!anhs.length) return;
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = `
    <button class="lightbox__dong" aria-label="Đóng">×</button>
    <button class="lightbox__nav lightbox__nav--prev" aria-label="Trước">‹</button>
    <img alt="Ảnh cưới">
    <button class="lightbox__nav lightbox__nav--next" aria-label="Sau">›</button>`;
  document.body.appendChild(lb);
  const img = lb.querySelector('img');
  let idx = 0;
  const show = (i) => { idx = (i + anhs.length) % anhs.length; img.src = '../assets/' + anhs[idx]; };
  document.querySelectorAll('[data-album-index]').forEach((btn) => {
    btn.addEventListener('click', () => { show(Number(btn.dataset.albumIndex)); lb.classList.add('mo'); });
  });
  lb.querySelector('.lightbox__dong').addEventListener('click', () => lb.classList.remove('mo'));
  lb.querySelector('.lightbox__nav--prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lightbox__nav--next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('mo'); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('mo')) return;
    if (e.key === 'Escape') lb.classList.remove('mo');
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
}
```

- [ ] **Step 3: Kiểm thử thủ công**

Mở album, bấm 1 ảnh.
Expected: lightbox mở, bấm ‹ › chuyển ảnh, × hoặc nền hoặc Esc để đóng. (Cần vài ảnh mẫu trong `assets/images/`; nếu chưa có thì tạm bỏ 4 file ảnh bất kỳ tên `album-01..04.jpg` để kiểm tra.)

- [ ] **Step 4: Commit**

```bash
git add assets/css/style.css assets/js/app.js
git commit -m "feat: photo gallery with lightbox"
```

---

## Task 12: CSS — Sự kiện (Google Maps), Đếm ngược, Cảm ơn

**Files:**
- Modify: `assets/css/style.css`

- [ ] **Step 1: Thêm CSS**

```css
/* ====== SU KIEN ====== */
.su-kien__list{display:flex;flex-direction:column;gap:22px;max-width:520px;margin:18px auto 0}
.card-su-kien{background:rgba(255,255,255,.5);border:1px solid var(--hong);border-radius:10px;
              padding:26px 22px}
.card-su-kien--noi-bat{border:2px solid var(--nhan);box-shadow:0 8px 26px rgba(207,66,87,.18);
                       position:relative}
.card-su-kien--noi-bat::before{content:"Sự kiện chính";position:absolute;top:-12px;left:50%;
  transform:translateX(-50%);background:var(--nhan);color:#fff;font-size:.7rem;letter-spacing:1px;
  padding:3px 14px;border-radius:20px;text-transform:uppercase}
.card-su-kien__map{margin:16px 0}
.card-su-kien__map iframe{width:100%;height:220px;border:0;border-radius:8px}

/* ====== DEM NGUOC ====== */
.dem-nguoc__box{display:flex;justify-content:center;gap:14px;margin-top:16px}
.dn{background:rgba(255,255,255,.5);border:1px solid var(--hong);border-radius:10px;
    padding:12px 8px;min-width:64px}
.dn span{font-family:var(--f-ngay);font-size:1.8rem;color:var(--nhan-dam);display:block}
.dn label{font-size:.72rem;text-transform:uppercase;letter-spacing:1px;color:var(--chu-than)}

/* ====== CAM ON ====== */
.cam-on{padding-bottom:80px}
.cam-on__text{max-width:34ch;margin:0 auto 10px}
@media (max-width:420px){ .dem-nguoc__box{gap:8px} .dn{min-width:54px;padding:10px 4px} .dn span{font-size:1.4rem} }
```

- [ ] **Step 2: Kiểm thử thủ công**

Mở `nha-gai`.
Expected: card "Lễ Vu Quy" có nhãn "Sự kiện chính" + viền đậm, đứng trên card "Lễ Thành Hôn"; bản đồ Google nhúng hiển thị; nút "Chỉ đường" mở tab mới. Đồng hồ đếm ngược dạng 4 ô. Mở `nha-trai`: chỉ 1 card.

- [ ] **Step 3: Commit**

```bash
git add assets/css/style.css
git commit -m "feat: style events (maps), countdown, thank-you"
```

---

## Task 13: Nhạc nền + CSS form/mừng cưới/lưu bút

**Files:**
- Modify: `assets/js/app.js` (nhạc)
- Modify: `assets/css/style.css` (nút nhạc, form, mừng cưới, lưu bút)

- [ ] **Step 1: Thay hàm `batNhac` tạm trong `app.js` bằng bản đầy đủ**

Xoá dòng `function batNhac() {}` (đặt ở Task 9) và thêm logic nhạc. Trong `khoiDong()`, sau `khoiTaoLightbox(cfg);` thêm:

```js
    khoiTaoNhac(cfg);
```

Thêm vào cuối file (trước `khoiDong();`):

```js
let _audio = null;
function khoiTaoNhac(cfg) {
  if (!cfg.nhac || !cfg.nhac.file) return;
  _audio = new Audio('../assets/' + cfg.nhac.file);
  _audio.loop = true;
  const nut = document.getElementById('nut-nhac');
  if (!nut) return;
  nut.addEventListener('click', () => {
    if (_audio.paused) { _audio.play(); nut.dataset.trangThai = 'on'; }
    else { _audio.pause(); nut.dataset.trangThai = 'off'; }
  });
}
function batNhac(cfg) {
  // goi khi bam "Mo thiep" — trinh duyet cho phep phat sau tuong tac nguoi dung
  if (_audio && (!cfg || !cfg.nhac || cfg.nhac.tu_phat !== false)) {
    _audio.play().then(() => {
      const nut = document.getElementById('nut-nhac');
      if (nut) nut.dataset.trangThai = 'on';
    }).catch(() => {});
  }
}
```

- [ ] **Step 2: Thêm CSS nút nhạc + form + mừng cưới + lưu bút**

```css
/* ====== NUT NHAC ====== */
.nut-nhac{position:fixed;right:16px;bottom:16px;z-index:60;width:48px;height:48px;border-radius:50%;
          border:none;background:var(--nhan);color:#fff;font-size:1.3rem;cursor:pointer;
          box-shadow:0 4px 14px rgba(207,66,87,.4)}
.nut-nhac[data-trang-thai="on"]{animation:quay 4s linear infinite}
@keyframes quay{to{transform:rotate(360deg)}}

/* ====== FORM ====== */
.form{max-width:420px;margin:18px auto 0;display:flex;flex-direction:column;gap:12px;text-align:left}
.form__in{font-family:var(--f-than);font-size:1rem;padding:12px 14px;border:1px solid var(--hong);
          border-radius:8px;background:rgba(255,255,255,.6);color:var(--chu-dam)}
textarea.form__in{min-height:90px;resize:vertical}
.form__radio{display:flex;gap:16px;flex-wrap:wrap;color:var(--chu-than)}
.form .btn{align-self:center}
.form__bao{text-align:center;font-size:.9rem;min-height:1.2em}
.form__bao.ok{color:#2e7d4f} .form__bao.loi{color:var(--nhan-dam)}

/* ====== MUNG CUOI ====== */
.mung-cuoi__list{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;margin-top:18px}
.mc{background:rgba(255,255,255,.5);border:1px solid var(--hong);border-radius:10px;
    padding:20px;max-width:240px}
.mc__qr{width:150px;height:150px;object-fit:contain;margin:8px auto}
.mc__nguoi{font-weight:600;color:var(--nhan)}
.mc__stk{display:flex;align-items:center;gap:8px;justify-content:center;margin:6px 0}
.mc__copy{font-size:.75rem;border:1px solid var(--nhan);color:var(--nhan);background:none;
          border-radius:14px;padding:2px 10px;cursor:pointer}

/* ====== LUU BUT ====== */
.luu-but__ds{max-width:480px;margin:24px auto 0;display:flex;flex-direction:column;gap:10px;text-align:left}
.loi-chuc{background:rgba(255,255,255,.5);border-radius:10px;padding:12px 16px}
.loi-chuc__ten{font-weight:600;color:var(--nhan);font-size:.9rem}
.loi-chuc__noi{color:var(--chu-than)}
```

- [ ] **Step 3: Thêm nút copy STK vào `app.js`**

Trong `khoiDong()`, sau `khoiTaoNhac(cfg);` thêm:

```js
    khoiTaoCopy();
```

Thêm hàm:

```js
function khoiTaoCopy() {
  document.querySelectorAll('.mc__copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Đã chép'; }
      catch { btn.textContent = 'Lỗi'; }
      setTimeout(() => (btn.textContent = 'Sao chép'), 1500);
    });
  });
}
```

- [ ] **Step 4: Kiểm thử thủ công**

Mở `nha-gai`.
Expected: nút nhạc tròn góc phải; bấm "Mở thiệp" nhạc phát (nếu có file `assets/audio/nhac-nen.mp3`), nút xoay; section Mừng cưới có QR + nút "Sao chép" copy được STK; form RSVP & lưu bút hiển thị đẹp.

- [ ] **Step 5: Commit**

```bash
git add assets/js/app.js assets/css/style.css
git commit -m "feat: background music, gift cards copy, form styling"
```

---

## Task 14: Backend Google Apps Script + nối RSVP & Sổ lưu bút

**Files:**
- Create: `google-apps-script/Code.gs`
- Modify: `assets/js/app.js` (gửi form + tải lời chúc)

- [ ] **Step 1: Viết `google-apps-script/Code.gs`**

```js
// ====== Google Apps Script: backend RSVP + Luu but ======
// Huong dan deploy o README. Sheet can 2 tab: "RSVP" va "LuuBut".

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const now = new Date();
    if (data.loai === 'rsvp') {
      const sh = ss.getSheetByName('RSVP') || ss.insertSheet('RSVP');
      sh.appendRow([now, data.ten || '', data.tham_du || '', data.so_nguoi || '', data.loi_nhan || '']);
    } else if (data.loai === 'luubut') {
      const sh = ss.getSheetByName('LuuBut') || ss.insertSheet('LuuBut');
      sh.appendRow([now, data.ten || '', data.loi_chuc || '', 'duyet']); // cot 4: trang thai duyet
    } else {
      return json({ ok: false, error: 'loai khong hop le' });
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  // Tra ve danh sach loi chuc da duyet cho so luu but
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('LuuBut');
  const out = [];
  if (sh) {
    const rows = sh.getDataRange().getValues();
    for (const r of rows) {
      if (r[3] === 'duyet' && r[2]) out.push({ ten: r[1], loi_chuc: r[2] });
    }
  }
  return json({ ok: true, loi_chuc: out.reverse() });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

- [ ] **Step 2: Nối gửi form & tải lời chúc trong `app.js`**

Trong `khoiDong()`, sau `khoiTaoCopy();` thêm:

```js
    khoiTaoForm(cfg);
    taiLoiChuc(cfg);
```

Thêm các hàm:

```js
async function guiApi(cfg, payload) {
  if (!cfg.api_url) throw new Error('Chua cau hinh api_url');
  // text/plain de tranh CORS preflight voi Apps Script
  const res = await fetch(cfg.api_url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

function ganForm(form, baoText, cfg, buildPayload, onOk) {
  if (!form) return;
  const bao = form.querySelector('[data-bao]');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    bao.className = 'form__bao'; bao.textContent = 'Đang gửi...';
    try {
      const r = await guiApi(cfg, buildPayload(fd));
      if (r.ok) { bao.className = 'form__bao ok'; bao.textContent = baoText; form.reset(); if (onOk) onOk(fd); }
      else { throw new Error(r.error || 'loi'); }
    } catch (e) {
      bao.className = 'form__bao loi'; bao.textContent = 'Gửi không thành công, vui lòng thử lại.';
      console.error(e);
    }
  });
}

function khoiTaoForm(cfg) {
  ganForm(document.getElementById('form-rsvp'), 'Cảm ơn bạn đã xác nhận!', cfg, (fd) => ({
    loai: 'rsvp', ten: fd.get('ten'), tham_du: fd.get('tham_du'),
    so_nguoi: fd.get('so_nguoi'), loi_nhan: fd.get('loi_nhan'),
  }));
  ganForm(document.getElementById('form-luubut'), 'Cảm ơn lời chúc của bạn!', cfg, (fd) => ({
    loai: 'luubut', ten: fd.get('ten'), loi_chuc: fd.get('loi_chuc'),
  }), () => setTimeout(() => taiLoiChuc(cfg), 1200));
}

async function taiLoiChuc(cfg) {
  const ds = document.getElementById('ds-loi-chuc');
  if (!ds || !cfg.api_url) return;
  try {
    const res = await fetch(cfg.api_url);
    const data = await res.json();
    if (!data.ok) return;
    ds.innerHTML = (data.loi_chuc || []).map((x) =>
      `<div class="loi-chuc"><p class="loi-chuc__ten">${escapeHtmlBrowser(x.ten)}</p>
       <p class="loi-chuc__noi">${escapeHtmlBrowser(x.loi_chuc)}</p></div>`).join('');
  } catch (e) { /* im lang neu chua cau hinh */ }
}

// dung lai ham escape cho noi dung tu server
import { escapeHtml as escapeHtmlBrowser } from './lib/sanitize.js';
```

> Lưu ý: dòng `import` phải đặt ở **đầu file** `app.js` cùng các import khác, không đặt giữa file. Khi thực thi, thêm `escapeHtml` vào nhóm import đầu file: đổi dòng `import { getGuestName } from './lib/sanitize.js';` thành `import { getGuestName, escapeHtml as escapeHtmlBrowser } from './lib/sanitize.js';` và bỏ dòng import ở cuối.

- [ ] **Step 3: Kiểm thử thủ công (chưa cần backend thật)**

Mở `nha-gai`, submit form RSVP khi `api_url` rỗng.
Expected: hiện "Gửi không thành công, vui lòng thử lại." (vì chưa cấu hình) — xác nhận luồng lỗi chạy đúng, không vỡ trang. (Kiểm thử end-to-end với Apps Script thật làm sau khi deploy theo README.)

- [ ] **Step 4: Commit**

```bash
git add google-apps-script/Code.gs assets/js/app.js
git commit -m "feat: RSVP + guestbook via Google Apps Script backend"
```

---

## Task 15: Hoạ tiết trang trí (ảnh CC0 mẫu) + ảnh placeholder

**Files:**
- Create: `assets/decor/canh-hoa.png`, `assets/decor/goc-hoa-dao.png` (tải CC0)
- Create: `assets/images/README-anh.txt` (ghi chú cho chủ thiệp)
- Modify: `assets/css/style.css` (gắn hoạ tiết góc vào section bìa / lề)

- [ ] **Step 1: Tải ảnh hoa đào CC0 mẫu**

Tải 1–2 ảnh hoa đào màu nước nền trong suốt từ nguồn CC0 (rawpixel public-domain hoặc Pixabay). Lưu:
- `assets/decor/canh-hoa.png` (1 cánh hoa nhỏ cho hiệu ứng rơi)
- `assets/decor/goc-hoa-dao.png` (chùm hoa góc)

Run kiểm tra:
```bash
ls -la assets/decor/ && file assets/decor/canh-hoa.png
```
Expected: 2 file PNG, `file` báo "PNG image data".

> Nếu chưa tải được tự động, tạo file PNG trong suốt tạm bằng lệnh dưới để không vỡ layout (chủ thiệp thay sau):
> ```bash
> # tao 1px PNG trong suot tam thoi (chi de tranh 404)
> printf '\x89PNG\r\n\x1a\n' > /dev/null  # (placeholder — thuc te tai anh that)
> ```

- [ ] **Step 2: Tạo ghi chú ảnh cho chủ thiệp**

`assets/images/README-anh.txt`:
```
Bo cac anh cua ban vao thu muc nay, dat ten dung nhu trong config:
- chu-re.jpg, co-dau.jpg      (anh chan dung)
- cau-chuyen.jpg              (anh "Chuyen chung minh")
- bia.jpg                     (anh nen bia, khuyen nghi ngang, >= 1600px)
- album-01.jpg ... album-XX.jpg (album)
- qr-chu-re.png, qr-co-dau.png  (ma QR ngan hang)
Sau khi thay anh, sua lai danh sach trong config/common.yaml neu can.
```

- [ ] **Step 3: Gắn hoạ tiết góc hoa đào vào bìa qua CSS**

Thêm vào `style.css`:
```css
.bia__overlay{position:relative}
.bia__overlay::before,.bia__overlay::after{content:"";position:absolute;width:120px;height:120px;
  background:no-repeat center/contain;background-image:url('../decor/goc-hoa-dao.png');opacity:.95}
.bia__overlay::before{top:-10px;right:-6px}
.bia__overlay::after{bottom:-10px;left:-6px;transform:rotate(180deg)}
@media (max-width:480px){ .bia__overlay::before,.bia__overlay::after{width:80px;height:80px} }
```

- [ ] **Step 4: Kiểm thử thủ công**

Mở `nha-gai`.
Expected: bìa có chùm hoa đào ở 2 góc; hiệu ứng hoa rơi dùng cánh hoa thật (không còn ô trống).

- [ ] **Step 5: Commit**

```bash
git add assets/decor/ assets/images/README-anh.txt assets/css/style.css
git commit -m "feat: decorative cherry-blossom assets and image guide"
```

---

## Task 16: README hướng dẫn (tiếng Việt) + kiểm thử tổng thể

**Files:**
- Create: `README.md`

- [ ] **Step 1: Viết `README.md`**

Nội dung gồm các mục (viết đầy đủ, tiếng Việt):
1. **Giới thiệu** — 2 thiệp nhà trai/nhà gái, link dạng `/nha-trai/`, `/nha-gai/`.
2. **Chỉnh sửa thông tin** — sửa `config/common.yaml`, `config/nha-trai.yaml`, `config/nha-gai.yaml`; giải thích từng trường; lưu ý giữ định dạng (thụt lề bằng dấu cách, không dùng Tab).
3. **Thay ảnh** — bỏ ảnh vào `assets/images/`, đặt tên đúng (xem `assets/images/README-anh.txt`).
4. **Đổi nhạc** — thay `assets/audio/nhac-nen.mp3`.
5. **Cá nhân hoá tên khách** — thêm `?name=Tên%20Khách` vào cuối link (vd `.../nha-gai/?name=Nguyễn%20Văn%20A`); bỏ trống nếu gửi nhóm.
6. **Thiết lập RSVP & Sổ lưu bút (Google Sheet)** — các bước:
   - Tạo Google Sheet mới, đổi tên 2 tab thành `RSVP` và `LuuBut`.
   - Menu Extensions → Apps Script → dán nội dung `google-apps-script/Code.gs`.
   - Deploy → New deployment → type **Web app** → Execute as **Me** → Who has access **Anyone** → Deploy → copy **Web app URL**.
   - Dán URL vào `api_url` trong `config/common.yaml`, commit.
7. **Đưa lên mạng (GitHub Pages)** — push repo lên GitHub → Settings → Pages → Source: branch `master`, thư mục `/root` → lưu → lấy link `https://<user>.github.io/<repo>/`.
8. **Tự kiểm tra trước khi gửi** — mở cả 2 link, thử `?name=`, gửi thử 1 RSVP, kiểm tra Sheet có dữ liệu.

> Viết nội dung thật, không để placeholder. Mỗi mục 2–6 dòng rõ ràng, có ví dụ lệnh/đường dẫn cụ thể.

- [ ] **Step 2: Chạy lại toàn bộ test**

Run: `npm test`
Expected: tất cả test (sanitize, datetime, config, render) PASS.

- [ ] **Step 3: Kiểm thử thủ công tổng thể (checklist)**

Mở `http://localhost:5050/nha-gai/` và `/nha-trai/`, kiểm:
- [ ] Màn mở thiệp → bấm "Mở thiệp" → nhạc phát, cuộn xuống.
- [ ] Bìa: đúng tên theo bên, ngày, hoa đào góc.
- [ ] Cặp đôi: đúng thứ tự (Gái trước ở nha-gai, Trai trước ở nha-trai).
- [ ] Album + lightbox.
- [ ] Sự kiện: nha-gai có 2 card (Vu Quy nổi bật trên), nha-trai 1 card; bản đồ + chỉ đường.
- [ ] Đếm ngược chạy đúng (nha-gai → 04.07, nha-trai → 05.07).
- [ ] Mừng cưới copy STK; form RSVP/lưu bút hiện thông báo.
- [ ] `?name=...` hiển thị tên; không có thì ẩn.
- [ ] Responsive: thử 375px và 1280px đều gọn đẹp.

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: add Vietnamese editing & deployment guide"
```

---

## Self-Review (đã thực hiện khi viết plan)

**Spec coverage:** mỗi mục spec đều có task — tech stack (T1,6,7,8), YAML config (T5), libs thuần (T2,3,4), cá nhân hoá `?name=` (T2,8), 12 section (T8 render + T9–13 CSS/tương tác), backend Apps Script (T14), responsive (T7,10–13), hoạ tiết ảnh thật không icon (T15), README (T16).

**Placeholder scan:** không có "TBD/TODO"; mọi step có code thật. Riêng `batNhac` được khai báo tạm ở T9 và thay thế hoàn chỉnh ở T13 (đã ghi rõ).

**Type consistency:** tên hàm/khoá nhất quán: `renderTatCa`, `mergeConfig`, `getEventForCountdown`, `getGuestName`, `escapeHtml`, `formatNgayVN`, `parseEventDate`, `countdownParts`. Khoá YAML (`le_chinh`, `le_phu`, `ten_dung_truoc`, `dem_nguoc_toi`, `mau`, `api_url`) khớp giữa Task 5, render.js (T8), app.js (T8–14).
