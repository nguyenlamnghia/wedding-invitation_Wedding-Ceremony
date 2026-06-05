# Google Drive Ảnh Hosting — Thiết Kế

**Ngày:** 2026-06-05
**Branch:** `google_drive`
**Mục tiêu:** Chuyển toàn bộ ảnh chụp từ local host sang Google Drive thumbnail để giảm dung lượng tải trang (từ ~239MB xuống ~50-100KB/ảnh), giữ chất lượng cao cho lightbox zoom.

---

## Vấn đề

15 ảnh trong `assets/images/`, mỗi ảnh 11-21MB, tổng ~239MB. Trang load bị đơ và lag.

## Giải pháp

Dùng Google Drive thumbnail API:
- `https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w<WIDTH>` — Google resize ảnh server-side
- Kích thước nhỏ cho hiển thị trang (`w400`), lớn cho lightbox zoom (`w2000`)
- Ảnh QR code giữ local (file PNG nhỏ, chức năng quét mã)

---

## Kiến trúc

### File mới

**`assets/js/lib/drive.js`**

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

### Kích thước theo ngữ cảnh

| Ngữ cảnh | Width | URL pattern |
|----------|-------|-------------|
| Chân dung, chuyện, album thumb | `400` | `thumbnail?id=...&sz=w400` |
| Ảnh nền bìa (cover) | `1600` | `thumbnail?id=...&sz=w1600` |
| Lightbox zoom | `2000` | `thumbnail?id=...&sz=w2000` |

### File thay đổi

| File | Thay đổi |
|------|----------|
| `config/common.yaml` | Thay đường dẫn local bằng Google Drive file ID; thêm `bia_anh` |
| `assets/js/render.js` | Import `driveUrl`, cập nhật tất cả `<img>` src và bìa inline style |
| `assets/js/app.js` | Import `driveUrl`, cập nhật lightbox ảnh src |
| `assets/css/style.css` | Xóa `background-image` cứng khỏi `.bia` |

### File không thay đổi

- `config/nha-gai.yaml`, `config/nha-trai.yaml` — không chứa ảnh
- `assets/images/qr-chu-re.png`, `qr-co-dau.png` — giữ local
- `assets/audio/`, `assets/decor/` — giữ local
- `google-apps-script/`, `tests/` — không liên quan

---

## Data Flow

```
config/common.yaml (file IDs)
        │
        ▼
    mergeConfig()
        │
        ▼
    render.js ── driveUrl(id, 400) ──► <img src="...thumbnail?sz=w400">
    render.js ── driveUrl(id, 1600) ─► <section style="background-image:url(...thumbnail?sz=w1600)">
    app.js     ── driveUrl(id, 2000) ─► lightbox img.src = "...thumbnail?sz=w2000"
```

---

## Chi tiết thay đổi code

### 1. `config/common.yaml`

Thêm trường `bia_anh` cho ảnh nền bìa. Tất cả trường `anh` chuyển sang file ID:

```yaml
bia_anh: "1BIAxyz..."

chu_re:
  anh: "1CHURE..."

co_dau:
  anh: "1CODAU..."

chuyen_chung_minh:
  anh: "1CHUYEN..."

album:
  - "1ALB01..."
  - "1ALB02..."
  # ...

# QR giữ nguyên local:
mung_cuoi:
  - anh_qr: "images/qr-chu-re.png"
```

### 2. `assets/js/render.js`

- Import: `import { driveUrl } from './lib/drive.js';`
- Trong `khoiNguoi()`: `<img src="${driveUrl(p.anh, 400)}" ...>`
- Trong `sectionChuyen()`: `<img src="${driveUrl(c.anh, 400)}" ...>`
- Trong `sectionAlbum()`: `<img src="${driveUrl(src, 400)}" ...>`
- Trong `sectionBia()`: thêm `style="background-image: linear-gradient(...), url('${driveUrl(cfg.bia_anh, 1600)}')"`
- `sectionBia(cfg)` cần nhận `cfg` (hiện tại đã có)

Ảnh QR trong `sectionMungCuoi()` giữ nguyên prefix `../assets/`.

### 3. `assets/js/app.js`

- Import: `import { driveUrl } from './lib/drive.js';`
- Trong `khoiTaoLightbox()`:
  ```js
  // Cũ:
  img.src = '../assets/' + anhs[idx];
  // Mới:
  img.src = driveUrl(anhs[idx], 2000);
  ```

### 4. `assets/css/style.css`

Selector `.bia` dòng 76: xóa dòng `background-image`. Giữ lại các thuộc tính `background-size: cover`, `background-position: center`.

---

## Hướng dẫn upload ảnh lên Google Drive

1. Upload từng ảnh vào Google Drive
2. Mở quyền sharing: **"Anyone with the link can view"**
3. Copy **file ID** từ URL chia sẻ:
   ```
   https://drive.google.com/file/d/186JFLMXgOvPInI0VLk4q7IUeEy7xYabc/view?usp=sharing
                                     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                     Đây là file ID
   ```
4. Dán file ID vào `config/common.yaml`

---

## Xử lý lỗi

- **Drive lỗi / 404**: Browser hiển thị broken image icon (hành vi mặc định) — chấp nhận được với wedding site
- **Lightbox không load được**: Người dùng thấy ảnh trắng trong lightbox, có thể đóng lại
- **Bìa không load**: Nền hồng gradient CSS vẫn hiển thị (gradient nằm trước ảnh trong `background-image`)

KHÔNG cần fallback phức tạp — Google Drive uptime >99.9%.

---

## Test plan

1. Sửa `config/common.yaml` với file IDs thật
2. Chạy `python -m http.server 5050` → mở `http://localhost:5050/nha-trai/` và `/nha-gai/`
3. Verify: bìa hiển thị, ảnh chân dung, ảnh chuyện, album thumb
4. Bấm vào ảnh album → lightbox mở, ảnh nét khi zoom trên màn hình retina
5. Verify QR code vẫn hiển thị (local)
6. Test trên mobile viewport (375px) và desktop (1280px)
7. Test load trang với Network tab — xác nhận mỗi ảnh thumbnail ≤100KB
8. Chạy `npm test` — verify không regression
