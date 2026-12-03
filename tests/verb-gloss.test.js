import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mainMeaning, glossForm } from '../app/js/core/verb-gloss.js';

test('nghĩa chính: lấy phần đầu của nghĩa, bỏ ngoặc; gloss ghi đè', () => {
  assert.equal(mainMeaning({ vi: 'kết thúc, xong' }), 'kết thúc');
  assert.equal(mainMeaning({ vi: 'đặt, để; mặc' }), 'đặt');
  assert.equal(mainMeaning({ vi: 'học (một điều gì)' }), 'học');
  assert.equal(mainMeaning({ vi: 'thì, là, ở', gloss: 'là' }), 'là');
});

test('nghĩa tạm dịch từng dạng: đại từ + dấu hiệu thì + nghĩa', () => {
  const v = { vi: 'ăn' };
  assert.equal(glossForm(v, 'present', 'je'), 'Tôi ăn');
  assert.equal(glossForm(v, 'futur_proche', 'nous'), 'Chúng tôi sắp ăn');
  assert.equal(glossForm(v, 'passe_compose', 'tu'), 'Bạn đã ăn');
  assert.equal(glossForm(v, 'imparfait', 'ils'), 'Họ (khi đó) ăn');
  assert.equal(glossForm(v, 'futur_simple', 'vous'), 'Các bạn sẽ ăn');
});
