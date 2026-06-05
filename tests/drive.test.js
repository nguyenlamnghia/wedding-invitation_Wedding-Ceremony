import { test } from 'node:test';
import assert from 'node:assert/strict';
import { driveUrl } from '../assets/js/lib/drive.js';

test('driveUrl tao URL thumbnail dung dinh dang', () => {
  assert.equal(
    driveUrl('186JFLMXgOvPInI0VLk4q7IUeEy7xYabc', 400),
    'https://drive.google.com/thumbnail?id=186JFLMXgOvPInI0VLk4q7IUeEy7xYabc&sz=w400'
  );
});

test('driveUrl voi size khac', () => {
  assert.equal(
    driveUrl('abc123', 2000),
    'https://drive.google.com/thumbnail?id=abc123&sz=w2000'
  );
});
