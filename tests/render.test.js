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
  const count = (html.match(/<article class="card-su-kien/g) || []).length;
  assert.equal(count, 1, 'chi co 1 card su kien');
});
