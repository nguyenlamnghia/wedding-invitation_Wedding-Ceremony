# Công cụ tạo link mời trên trang chủ — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Biến `index.html` thành công cụ nhập tên khách + chọn nhà trai/nhà gái để tạo link thiệp cá nhân hóa, có nút copy và mở thử.

**Architecture:** Tách logic dựng link thành hàm thuần `buildInviteLink(name, side)` trong `assets/js/lib/invite-link.js` (theo đúng mẫu sẵn có của `lib/sanitize.js`), kiểm thử bằng `node --test`. Phần giao diện và thao tác DOM nằm trong `index.html`, import hàm thuần qua ES module và kiểm tra thủ công trên trình duyệt.

**Tech Stack:** HTML + CSS + JavaScript thuần (ES module), `node:test` (đã cấu hình sẵn `npm test` = `node --test`).

> **Lưu ý lệch nhẹ so với spec:** Spec ghi "tất cả inline, không thêm file mới". Plan này thêm 2 file (`invite-link.js` + test) để bám mẫu codebase và có test tự động cho logic dựng link. Nếu bạn muốn giữ đúng inline, bỏ Task 1 và đưa hàm `buildInviteLink` vào thẳng `<script>` của Task 2 (mất phần test tự động).

---

## File Structure

- **Create** `assets/js/lib/invite-link.js` — hàm thuần `buildInviteLink(name, side)` → chuỗi link tương đối (`nha-trai/` hoặc `nha-trai/?name=...`). Một trách nhiệm: dựng URL, không chạm DOM.
- **Create** `tests/invite-link.test.js` — test `node:test` cho `buildInviteLink`.
- **Modify** `index.html` — thay toàn bộ phần `<body>` và `<style>` bằng giao diện công cụ tạo link; thêm `<script type="module">` import `buildInviteLink` và xử lý DOM (chọn bên, cập nhật link, copy, mở thử).

---

## Task 1: Hàm thuần dựng link + test

**Files:**
- Create: `assets/js/lib/invite-link.js`
- Test: `tests/invite-link.test.js`

- [ ] **Step 1: Viết test thất bại**

Tạo `tests/invite-link.test.js`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildInviteLink } from '../assets/js/lib/invite-link.js';

test('buildInviteLink: khong ten -> chi co duong dan ben', () => {
  assert.equal(buildInviteLink('', 'nha-trai'), 'nha-trai/');
  assert.equal(buildInviteLink(null, 'nha-gai'), 'nha-gai/');
  assert.equal(buildInviteLink(undefined, 'nha-trai'), 'nha-trai/');
});

test('buildInviteLink: co ten -> gan ?name= da encode', () => {
  assert.equal(buildInviteLink('Anh Tuấn', 'nha-trai'), 'nha-trai/?name=Anh%20Tu%E1%BA%A5n');
  assert.equal(buildInviteLink('Bác Hùng', 'nha-gai'), 'nha-gai/?name=B%C3%A1c%20H%C3%B9ng');
});

test('buildInviteLink: trim khoang trang', () => {
  assert.equal(buildInviteLink('   ', 'nha-gai'), 'nha-gai/');
  assert.equal(buildInviteLink('  Bác Hùng  ', 'nha-gai'), 'nha-gai/?name=B%C3%A1c%20H%C3%B9ng');
});
```

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `npm test`
Expected: FAIL — không import được `buildInviteLink` (file chưa tồn tại / không có export).

- [ ] **Step 3: Viết cài đặt tối thiểu**

Tạo `assets/js/lib/invite-link.js`:

```js
// Ham thuan dung link moi tuong doi. Khong cham DOM -> test duoc trong Node.
// side: 'nha-trai' | 'nha-gai'. name: ten khach (co the rong/null/undefined).
export function buildInviteLink(name, side) {
  const base = `${side}/`;
  const ten = String(name ?? '').trim();
  if (!ten) return base;
  return `${base}?name=${encodeURIComponent(ten)}`;
}
```

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `npm test`
Expected: PASS — tất cả test trong `invite-link.test.js` xanh (các test cũ vẫn xanh).

- [ ] **Step 5: Commit**

```bash
git add assets/js/lib/invite-link.js tests/invite-link.test.js
git commit -m "feat: them ham thuan buildInviteLink + test"
```

---

## Task 2: Giao diện công cụ tạo link trong index.html

**Files:**
- Modify: `index.html` (thay toàn bộ nội dung)

> Task này là giao diện tĩnh không có DOM test harness trong dự án → kiểm tra thủ công trên trình duyệt. Logic dựng link đã được test ở Task 1.

- [ ] **Step 1: Thay toàn bộ `index.html`**

Ghi đè `index.html` bằng:

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Tạo link mời · Hoài Thanh & Bá Thám</title>
  <style>
    :root{--nen:#fdeee7;--nhan:#cf4257;--nhan-dam:#bf3a4f;--chu:#6a4a48}
    *{box-sizing:border-box}
    body{font-family:system-ui,sans-serif;background:var(--nen);color:var(--chu);
         margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}
    .card{background:#fff8f4;border-radius:20px;padding:28px 24px;max-width:420px;width:100%;
          box-shadow:0 10px 30px rgba(207,66,87,.12);text-align:center}
    h1{font-weight:500;margin:0 0 20px;font-size:24px}
    label{display:block;text-align:left;font-size:14px;margin:0 0 6px}
    input[type=text],.link-box{width:100%;padding:12px 14px;border:1px solid #e7c6bd;border-radius:12px;
          font-size:15px;background:#fff;color:var(--chu)}
    .ben{display:flex;gap:10px;margin:16px 0}
    .ben button{flex:1;padding:12px;border:1px solid var(--nhan);border-radius:12px;background:#fff;
          color:var(--nhan);font-size:15px;cursor:pointer}
    .ben button[aria-pressed="true"]{background:var(--nhan);color:#fff}
    .ket-qua{margin-top:18px;text-align:left}
    .ket-qua[hidden]{display:none}
    .link-box{margin-bottom:10px;word-break:break-all}
    .hanh-dong{display:flex;gap:10px}
    .hanh-dong a,.hanh-dong button{flex:1;padding:12px;border-radius:12px;font-size:15px;
          text-decoration:none;text-align:center;cursor:pointer;border:none}
    .btn-copy{background:var(--nhan);color:#fff}
    .btn-open{background:#fff;color:var(--nhan);border:1px solid var(--nhan)}
  </style>
</head>
<body>
  <main class="card">
    <h1>Tạo link mời</h1>
    <label for="ten">Tên người nhận (không bắt buộc)</label>
    <input type="text" id="ten" placeholder="Anh Tuấn / Gia đình Bác Hùng" autocomplete="off" />
    <div class="ben">
      <button type="button" data-side="nha-trai" aria-pressed="false">Nhà trai</button>
      <button type="button" data-side="nha-gai" aria-pressed="false">Nhà gái</button>
    </div>
    <div class="ket-qua" id="ket-qua" hidden>
      <input type="text" class="link-box" id="link-box" readonly />
      <div class="hanh-dong">
        <button type="button" class="btn-copy" id="btn-copy">Sao chép link</button>
        <a class="btn-open" id="btn-open" target="_blank" rel="noopener">Mở thử</a>
      </div>
    </div>
  </main>
  <script type="module">
    import { buildInviteLink } from './assets/js/lib/invite-link.js';
    const tenEl = document.getElementById('ten');
    const ketQua = document.getElementById('ket-qua');
    const linkBox = document.getElementById('link-box');
    const btnCopy = document.getElementById('btn-copy');
    const btnOpen = document.getElementById('btn-open');
    let side = null;

    function capNhat() {
      if (!side) { ketQua.hidden = true; return; }
      const rel = buildInviteLink(tenEl.value, side);
      linkBox.value = new URL(rel, window.location.href).href;
      btnOpen.href = rel;
      ketQua.hidden = false;
    }

    document.querySelectorAll('.ben button').forEach((b) => {
      b.addEventListener('click', () => {
        side = b.dataset.side;
        document.querySelectorAll('.ben button').forEach((x) =>
          x.setAttribute('aria-pressed', String(x === b)));
        capNhat();
      });
    });
    tenEl.addEventListener('input', capNhat);

    btnCopy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(linkBox.value);
        btnCopy.textContent = 'Đã chép';
      } catch {
        btnCopy.textContent = 'Lỗi';
      }
      setTimeout(() => (btnCopy.textContent = 'Sao chép link'), 1500);
    });
  </script>
</body>
</html>
```

- [ ] **Step 2: Kiểm tra thủ công trên trình duyệt**

Chạy server tĩnh tại thư mục gốc dự án rồi mở `http://localhost:8000/`:

Run: `python -m http.server 8000`
(hoặc bất kỳ server tĩnh nào — cần server thật vì dùng ES module + fetch ở trang con)

Lần lượt kiểm tra:
1. Thấy ô "Tên người nhận" + 2 nút "Nhà trai" / "Nhà gái"; khu vực kết quả đang ẩn.
2. Bấm "Nhà trai" → nút sáng lên, hiện ô link = `http://localhost:8000/nha-trai/`.
3. Gõ `Anh Tuấn` vào ô tên → link đổi thành `http://localhost:8000/nha-trai/?name=Anh%20Tu%E1%BA%A5n`.
4. Đổi sang "Nhà gái" → link đổi `.../nha-gai/?name=Anh%20Tu%E1%BA%A5n`.
5. Xóa tên → link còn `http://localhost:8000/nha-gai/` (không có `?name=`).
6. Gõ lại tên, bấm "Sao chép link" → nhãn đổi "Đã chép" rồi trở lại; dán thử thấy đúng link đầy đủ.
7. Bấm "Mở thử" → mở tab mới đúng thiệp, tên khách hiển thị trên thiệp.

Expected: tất cả 7 mục đúng như mô tả.

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: trang chu thanh cong cu tao link moi ca nhan hoa"
```

---

## Self-Review (đã thực hiện khi viết plan)

- **Spec coverage:** ô tên (Task 2 step1), chọn bên (Task 2), tạo link encode (Task 1), copy link đầy đủ (Task 2), mở thử (Task 2), ẩn kết quả khi chưa chọn bên (Task 2 `capNhat`), bỏ trống tên → không `?name=` (Task 1 test) — đủ.
- **Placeholder scan:** không có TODO/placeholder; mọi step có code/lệnh cụ thể.
- **Type consistency:** `buildInviteLink(name, side)` dùng nhất quán ở Task 1 và Task 2 import.
- **Deviation:** thêm 2 file thay vì hoàn toàn inline — đã ghi rõ ở đầu plan kèm cách quay về inline nếu muốn.
