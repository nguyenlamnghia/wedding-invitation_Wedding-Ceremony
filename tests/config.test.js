import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeConfig, getEventForCountdown } from '../assets/js/lib/config.js';

test('mergeConfig gop common va side, side ghi de', () => {
  const common = { chu_re: { ten_hien_thi: 'Bá Thám' }, api_url: 'X' };
  const side = { ben: 'nha-gai', api_url: 'Y' };
  const m = mergeConfig(common, side);
  assert.equal(m.ben, 'nha-gai');
  assert.equal(m.api_url, 'Y');
  assert.equal(m.chu_re.ten_hien_thi, 'Bá Thám');
});

test('getEventForCountdown tra dung le theo dem_nguoc_toi', () => {
  const cfg = {
    dem_nguoc_toi: 'le_chinh',
    le_chinh: { ten_le: 'Lễ Vu Quy', ngay: '2026-07-04' },
    le_phu: { ten_le: 'Lễ Thành Hôn' },
  };
  assert.equal(getEventForCountdown(cfg).ten_le, 'Lễ Vu Quy');
});

test('getEventForCountdown mac dinh le_chinh khi thieu dem_nguoc_toi', () => {
  const cfg = { le_chinh: { ten_le: 'Lễ Thành Hôn' } };
  assert.equal(getEventForCountdown(cfg).ten_le, 'Lễ Thành Hôn');
});
