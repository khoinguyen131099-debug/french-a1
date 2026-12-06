import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preferShare } from '../app/js/core/backup.js';

test('bảng chia sẻ: chỉ iPhone/iPad dùng, máy tính tải file thẳng', () => {
  assert.equal(preferShare({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 }), true);
  assert.equal(preferShare({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', platform: 'iPad', maxTouchPoints: 5 }), true);
  assert.equal(preferShare({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 }), true); // iPadOS giả dạng Mac
  assert.equal(preferShare({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 }), false); // Mac thật
  assert.equal(preferShare({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120', platform: 'Win32', maxTouchPoints: 0 }), false);
  assert.equal(preferShare({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120', platform: 'Win32', maxTouchPoints: 10 }), false); // Windows màn hình cảm ứng
});
