# Thiệp cưới Hoài Thanh & Bá Thám

Website thiệp cưới tĩnh gồm 2 phiên bản dùng chung mã nguồn:

- `nha-trai/`: thiệp nhà trai, nổi bật Lễ Thành Hôn.
- `nha-gai/`: thiệp nhà gái, nổi bật Lễ Vu Quy và kèm card Thành Hôn.

Trang chạy trực tiếp bằng HTML/CSS/JavaScript thuần, không cần bước build. Nội dung chính được chỉnh trong các file YAML dưới thư mục `config/`.

## Chỉnh sửa thông tin

Sửa thông tin dùng chung trong `config/common.yaml`: tên cô dâu chú rể, bố mẹ hai bên, lời ngỏ, câu chuyện, album, mừng cưới, nhạc nền, màu sắc và `api_url`.

Sửa lịch lễ riêng từng bên trong `config/nha-gai.yaml` và `config/nha-trai.yaml`. Các trường quan trọng gồm `ten_le`, `thu`, `ngay`, `gio`, `am_lich`, `dia_diem`, `dia_chi`, `google_map_embed`, `google_map_chi_duong`.

Giữ đúng định dạng YAML: thụt lề bằng dấu cách, không dùng Tab, chuỗi có dấu nên đặt trong dấu ngoặc kép. Ngày dùng dạng `YYYY-MM-DD`, giờ dùng dạng `HH:mm`.

Nếu muốn đổi thứ tự tên trên thiệp, chỉnh `ten_dung_truoc` thành `co_dau` hoặc `chu_re`. Nếu nhà gái không muốn hiện lễ phụ, đặt `le_phu.hien_thi: false`.

## Thay ảnh

Bỏ ảnh của bạn vào `assets/images/` và đặt tên đúng như đang khai báo trong `config/common.yaml`.

Các tên mặc định cần chuẩn bị:

- `chu-re.jpg`, `co-dau.jpg`: ảnh chân dung.
- `cau-chuyen.jpg`: ảnh phần "Chuyện chúng mình".
- `bia.jpg`: ảnh nền bìa, khuyến nghị ảnh ngang tối thiểu 1600px.
- `album-01.jpg`, `album-02.jpg`, ...: ảnh album.
- `qr-chu-re.png`, `qr-co-dau.png`: QR ngân hàng.

Xem thêm ghi chú nhanh tại `assets/images/README-anh.txt`. Sau khi đổi tên file hoặc thêm ảnh album mới, cập nhật lại danh sách `album:` trong `config/common.yaml`.

## Đổi nhạc

Thay file nhạc tại `assets/audio/nhac-nen.mp3`. Nếu muốn dùng tên file khác, sửa trường:

```yaml
nhac:
  file: "audio/ten-file-cua-ban.mp3"
  tu_phat: true
```

Trình duyệt chỉ cho phát nhạc sau khi khách bấm "Mở thiệp" hoặc nút nhạc, nên đây là hành vi bình thường.

## Cá nhân hoá tên khách

Thêm tham số `?name=` vào cuối link để hiện tên khách trên màn mở thiệp.

Ví dụ:

```text
https://<user>.github.io/<repo>/nha-gai/?name=Nguyễn%20Văn%20A
https://<user>.github.io/<repo>/nha-trai/?name=Cô%20Chú%20Anh%20Chị
```

Nếu gửi link cho nhóm lớn và không cần ghi tên riêng, dùng link thường như `/nha-gai/` hoặc `/nha-trai/`.

## Thiết lập RSVP & Sổ lưu bút

Tạo một Google Sheet mới, đổi tên 2 tab thành `RSVP` và `LuuBut`.

Trong Google Sheet, vào `Extensions` -> `Apps Script`, xoá nội dung mặc định và dán toàn bộ nội dung file `google-apps-script/Code.gs`.

Deploy script bằng `Deploy` -> `New deployment` -> chọn type `Web app`. Đặt `Execute as` là `Me`, `Who has access` là `Anyone`, rồi bấm `Deploy`.

Sau khi deploy, copy `Web app URL` và dán vào `api_url` trong `config/common.yaml`:

```yaml
api_url: "https://script.google.com/macros/s/AKfycb.../exec"
```

Commit và push thay đổi này. Khi khách gửi RSVP, dữ liệu sẽ vào tab `RSVP`; lời chúc sẽ vào tab `LuuBut` với trạng thái `duyet`.

## Đưa lên mạng bằng GitHub Pages

Push repo lên GitHub, sau đó vào `Settings` -> `Pages`.

Chọn `Source` là branch `master`, thư mục `/root`, rồi lưu lại. GitHub sẽ cấp link dạng:

```text
https://<user>.github.io/<repo>/
```

Link thiệp sau khi publish sẽ là:

```text
https://<user>.github.io/<repo>/nha-trai/
https://<user>.github.io/<repo>/nha-gai/
```

Nếu trang chưa hiện ngay, đợi vài phút rồi tải lại vì GitHub Pages cần thời gian deploy.

## Chạy thử trên máy

Do website dùng `fetch` để đọc YAML và dùng ES modules, hãy chạy bằng HTTP server, không mở trực tiếp file HTML.

```bash
python -m http.server 5050
```

Mở:

```text
http://localhost:5050/nha-gai/
http://localhost:5050/nha-trai/
```

Nếu muốn chạy test tự động:

```bash
npm test
```

## Tự kiểm tra trước khi gửi

Mở cả 2 link `/nha-gai/` và `/nha-trai/`, bấm "Mở thiệp", kiểm tra bìa, thứ tự tên, ngày giờ và bản đồ.

Thử link có tên khách như `?name=Nguyễn%20Văn%20A` để chắc chắn phần "Thân mời" hiển thị đúng.

Kiểm tra album, nút mở ảnh, nút chuyển ảnh, nút đóng lightbox, nút copy số tài khoản và form RSVP/lưu bút.

Sau khi cấu hình `api_url`, gửi thử 1 RSVP và 1 lời chúc, rồi mở Google Sheet để xác nhận dữ liệu đã được ghi.

Kiểm tra trên điện thoại hoặc DevTools responsive khoảng 375px, và trên màn rộng khoảng 1280px, để chắc chắn bố cục gọn và chữ không bị tràn.
