import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatNgayVN, parseEventDate, countdownParts } from '../assets/js/lib/datetime.js';

test('formatNgayVN doi yyyy-mm-dd sang dd.mm.yyyy', () => {
  assert.equal(formatNgayVN('2026-07-04'), '04.07.2026');
});

test('parseEventDate ghep ngay + gio thanh Date dung', () => {
  const d = parseEventDate('2026-07-04', '10:30');
  assert.equal(d.getFullYear(), 2026);
  assert.equal(d.getMonth(), 6);
  assert.equal(d.getDate(), 4);
  assert.equal(d.getHours(), 10);
  assert.equal(d.getMinutes(), 30);
});

test('countdownParts tinh dung khi con thoi gian', () => {
  const now = new Date('2026-07-01T00:00:00').getTime();
  const target = new Date('2026-07-04T01:02:03').getTime();
  const p = countdownParts(target, now);
  assert.equal(p.done, false);
  assert.equal(p.days, 3);
  assert.equal(p.hours, 1);
  assert.equal(p.minutes, 2);
  assert.equal(p.seconds, 3);
});

test('countdownParts tra done khi da qua', () => {
  const now = new Date('2026-07-05T00:00:00').getTime();
  const target = new Date('2026-07-04T00:00:00').getTime();
  const p = countdownParts(target, now);
  assert.equal(p.done, true);
  assert.equal(p.days, 0);
  assert.equal(p.seconds, 0);
});
