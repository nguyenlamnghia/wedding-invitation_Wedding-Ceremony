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
  const days = Math.floor(diff / 86400);
  diff -= days * 86400;
  const hours = Math.floor(diff / 3600);
  diff -= hours * 3600;
  const minutes = Math.floor(diff / 60);
  diff -= minutes * 60;
  const seconds = diff;
  return { days, hours, minutes, seconds, done: false };
}
