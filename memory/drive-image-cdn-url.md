---
name: drive-image-cdn-url
description: Nhung anh Google Drive vao web phai dung CDN lh3.googleusercontent.com, khong dung drive.google.com/thumbnail
metadata:
  type: reference
---

Khi nhung anh Google Drive vao thẻ `<img>` cho website cong khai, dung URL CDN:

```
https://lh3.googleusercontent.com/d/<FILE_ID>=w<SIZE>
```

KHONG dung `https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w<SIZE>`.

**Why:** `drive.google.com/thumbnail` la endpoint tuong tac — no tra ve 302 redirect, set cookie, `Vary: Sec-Fetch-*`, va rate-limit khi trinh duyet tai nhieu anh lien tiep. Trieu chung: anh hien lan dau, "vao lai thi tat ca deu loi". `lh3.googleusercontent.com/d/<id>=w<size>` chinh la dich cuoi cung ma /thumbnail redirect toi: cung anh resize server-side, nhung khong redirect/cookie/rate-limit.

**How to apply:** Trong [[project-wedding-invitation]], helper `assets/js/lib/drive.js` -> `driveUrl(fileId, size)` sinh URL nay. `=w400` cho thumbnail trang, `=w1600` cho bia, `=w2000` cho lightbox. Anh phai set share "Anyone with the link can view".

**Luu y quota:** Google Drive van co rate-limit theo IP/file (429) khi mot client request qua nhanh/qua nhieu, hoac link duoc chia se cho rat nhieu khach cung luc. Tai binh thuong (moi anh 1 lan, co cache trinh duyet) thi 200 OK. Neu can do tin cay cao tuyet doi cho su kien lon, can CDN/host anh chuyen dung thay vi Drive.
