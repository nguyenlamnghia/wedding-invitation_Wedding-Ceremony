import { escapeHtml } from './lib/sanitize.js';
import { formatNgayVN } from './lib/datetime.js';
import { driveUrl } from './lib/drive.js';

const e = escapeHtml;

function nguoiTheoThuTu(cfg) {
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
  <section id="bia" class="section section--full bia reveal"
    style="background-image:linear-gradient(rgba(255,248,244,.55),rgba(248,221,210,.55)),url('${driveUrl(cfg.bia_anh, 1600)}')">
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
      <div class="nguoi__anh"><img src="${driveUrl(p.anh, 400)}" alt="${e(p.ten_hien_thi)}" loading="lazy"></div>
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
    <div class="chuyen__anh"><img src="${driveUrl(c.anh, 400)}" alt="Chuyện chúng mình" loading="lazy"></div>
    <p class="chuyen__cau tieu-de">${e(c.cau_noi)}</p>
  </section>`;
}

function sectionAlbum(cfg) {
  const list = cfg.album || [];
  if (!list.length) return '';
  const items = list.map((src, i) =>
    `<button class="album__o" data-album-index="${i}" type="button">
       <img src="${driveUrl(src, 400)}" alt="Ảnh cưới ${i + 1}" loading="lazy">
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

function sectionDemNguoc() {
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

function sectionRsvp() {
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

function sectionLuuBut() {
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
