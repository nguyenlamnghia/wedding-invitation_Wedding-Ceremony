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
