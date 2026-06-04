import { mergeConfig, getEventForCountdown } from './lib/config.js';
import { getGuestName } from './lib/sanitize.js';
import { parseEventDate, countdownParts } from './lib/datetime.js';
import { renderTatCa } from './render.js';

const app = document.getElementById('app');
const side = document.body.dataset.side;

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
    khoiTaoMoThiep(cfg);
    khoiTaoLightbox(cfg);
    khoiTaoNhac(cfg);
    khoiTaoCopy();
    if (cfg.hieu_ung && cfg.hieu_ung.hoa_roi) taoHoaRoi();
    window.__cfg = cfg;
  } catch (err) {
    app.innerHTML = `<p style="padding:40px;text-align:center">Có lỗi khi tải thiệp. Vui lòng tải lại trang.</p>`;
    console.error(err);
  }
}

function apDungMau(mau) {
  if (!mau) return;
  const root = document.documentElement.style;
  const map = {
    nen_1:'--nen-1',
    nen_2:'--nen-2',
    nen_3:'--nen-3',
    nhan:'--nhan',
    nhan_dam:'--nhan-dam',
    chu_than:'--chu-than',
    chu_dam:'--chu-dam',
    hong_canh_hoa:'--hong',
  };
  for (const [k, v] of Object.entries(map)) {
    if (mau[k]) root.setProperty(v, mau[k]);
  }
}

function khoiTaoHieuUngCuon() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        io.unobserve(en.target);
      }
    }
  }, { threshold: 0.15 });
  els.forEach((el) => io.observe(el));
}

function khoiTaoDemNguoc(cfg) {
  const le = getEventForCountdown(cfg);
  if (!le) return;
  const target = parseEventDate(le.ngay, le.gio).getTime();
  const box = document.getElementById('dong-ho');
  if (!box) return;
  const set = (k, v) => {
    const el = box.querySelector(`[data-dn="${k}"]`);
    if (el) el.textContent = String(v).padStart(2, '0');
  };
  const tick = () => {
    const p = countdownParts(target, Date.now());
    set('days', p.days);
    set('hours', p.hours);
    set('minutes', p.minutes);
    set('seconds', p.seconds);
  };
  tick();
  setInterval(tick, 1000);
}

function khoiTaoMoThiep(cfg) {
  const man = document.getElementById('man-mo-thiep');
  const btn = document.getElementById('btn-mo-thiep');
  if (!man || !btn) return;
  btn.addEventListener('click', () => {
    man.classList.add('an');
    document.getElementById('bia')?.scrollIntoView({ behavior: 'smooth' });
    batNhac(cfg);
  });
}

function taoHoaRoi() {
  const wrap = document.createElement('div');
  wrap.className = 'hoa-roi';
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    const left = (i * 7 + (i % 3) * 4) % 100;
    s.style.left = left + 'vw';
    s.style.animationDuration = (8 + (i % 5)) + 's';
    s.style.animationDelay = -(i % 7) + 's';
    s.style.transform = `scale(${0.6 + (i % 4) * 0.2})`;
    wrap.appendChild(s);
  }
  document.body.appendChild(wrap);
}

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
  const show = (i) => {
    idx = (i + anhs.length) % anhs.length;
    img.src = '../assets/' + anhs[idx];
  };
  document.querySelectorAll('[data-album-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      show(Number(btn.dataset.albumIndex));
      lb.classList.add('mo');
    });
  });
  lb.querySelector('.lightbox__dong').addEventListener('click', () => lb.classList.remove('mo'));
  lb.querySelector('.lightbox__nav--prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lightbox__nav--next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (ev) => {
    if (ev.target === lb) lb.classList.remove('mo');
  });
  document.addEventListener('keydown', (ev) => {
    if (!lb.classList.contains('mo')) return;
    if (ev.key === 'Escape') lb.classList.remove('mo');
    if (ev.key === 'ArrowLeft') show(idx - 1);
    if (ev.key === 'ArrowRight') show(idx + 1);
  });
}

let _audio = null;
function khoiTaoNhac(cfg) {
  if (!cfg.nhac || !cfg.nhac.file) return;
  _audio = new Audio('../assets/' + cfg.nhac.file);
  _audio.loop = true;
  const nut = document.getElementById('nut-nhac');
  if (!nut) return;
  nut.addEventListener('click', () => {
    if (_audio.paused) {
      _audio.play();
      nut.dataset.trangThai = 'on';
    } else {
      _audio.pause();
      nut.dataset.trangThai = 'off';
    }
  });
}

function batNhac(cfg) {
  if (_audio && (!cfg || !cfg.nhac || cfg.nhac.tu_phat !== false)) {
    _audio.play().then(() => {
      const nut = document.getElementById('nut-nhac');
      if (nut) nut.dataset.trangThai = 'on';
    }).catch(() => {});
  }
}

function khoiTaoCopy() {
  document.querySelectorAll('.mc__copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Đã chép';
      } catch {
        btn.textContent = 'Lỗi';
      }
      setTimeout(() => (btn.textContent = 'Sao chép'), 1500);
    });
  });
}

khoiDong();
