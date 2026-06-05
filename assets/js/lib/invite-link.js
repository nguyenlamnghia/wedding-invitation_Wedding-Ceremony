// Ham thuan dung link moi tuong doi. Khong cham DOM -> test duoc trong Node.
// side: 'nha-trai' | 'nha-gai'. name: ten khach (co the rong/null/undefined).
export function buildInviteLink(name, side) {
  const base = `${side}/`;
  const ten = String(name ?? '').trim();
  if (!ten) return base;
  return `${base}?name=${encodeURIComponent(ten)}`;
}
