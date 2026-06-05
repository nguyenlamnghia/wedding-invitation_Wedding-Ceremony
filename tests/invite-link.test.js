import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildInviteLink } from '../assets/js/lib/invite-link.js';

test('buildInviteLink: khong ten -> chi co duong dan ben', () => {
  assert.equal(buildInviteLink('', 'nha-trai'), 'nha-trai/');
  assert.equal(buildInviteLink(null, 'nha-gai'), 'nha-gai/');
  assert.equal(buildInviteLink(undefined, 'nha-trai'), 'nha-trai/');
});

test('buildInviteLink: co ten -> gan ?name= da encode', () => {
  assert.equal(buildInviteLink('Anh Tuấn', 'nha-trai'), 'nha-trai/?name=Anh%20Tu%E1%BA%A5n');
  assert.equal(buildInviteLink('Bác Hùng', 'nha-gai'), 'nha-gai/?name=B%C3%A1c%20H%C3%B9ng');
});

test('buildInviteLink: trim khoang trang', () => {
  assert.equal(buildInviteLink('   ', 'nha-gai'), 'nha-gai/');
  assert.equal(buildInviteLink('  Bác Hùng  ', 'nha-gai'), 'nha-gai/?name=B%C3%A1c%20H%C3%B9ng');
});
