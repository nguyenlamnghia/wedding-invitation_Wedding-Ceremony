import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, getGuestName } from '../assets/js/lib/sanitize.js';

test('escapeHtml chuyen ky tu dac biet', () => {
  assert.equal(escapeHtml('<b>A & "B"</b>'), '&lt;b&gt;A &amp; &quot;B&quot;&lt;/b&gt;');
});

test('escapeHtml giu nguyen chu tieng Viet co dau', () => {
  assert.equal(escapeHtml('Nguyễn Văn A'), 'Nguyễn Văn A');
});

test('getGuestName doc tham so name', () => {
  assert.equal(getGuestName('?name=Nguyễn%20Văn%20A'), 'Nguyễn Văn A');
});

test('getGuestName tra null khi khong co name', () => {
  assert.equal(getGuestName(''), null);
  assert.equal(getGuestName('?foo=bar'), null);
});

test('getGuestName tra null khi name rong/khoang trang', () => {
  assert.equal(getGuestName('?name=%20%20'), null);
});
