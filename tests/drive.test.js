import { test } from 'node:test';
import assert from 'node:assert/strict';
import { driveUrl } from '../assets/js/lib/drive.js';

// Dung CDN lh3.googleusercontent.com (khong redirect, khong rate-limit) thay vi
// drive.google.com/thumbnail (endpoint tuong tac, bi gioi han khi tai nhieu lan).
test('driveUrl tao URL CDN lh3 dung dinh dang', () => {
  assert.equal(
    driveUrl('186JFLMXgOvPInI0VLk4q7IUeEy7xYabc', 400),
    'https://lh3.googleusercontent.com/d/186JFLMXgOvPInI0VLk4q7IUeEy7xYabc=w400'
  );
});

test('driveUrl voi size khac', () => {
  assert.equal(
    driveUrl('abc123', 2000),
    'https://lh3.googleusercontent.com/d/abc123=w2000'
  );
});
