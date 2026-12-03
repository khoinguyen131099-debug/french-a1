// Xếp lại file dữ liệu trong app/content/ theo A–Z (từ vựng theo "fr", động từ theo "inf").
// Dùng: npm run sort-content        (thêm mục mới ở đâu cũng được, chạy lệnh này để đặt đúng chỗ)
//       node scripts/sort-content.mjs [thư-mục-content]
// Giữ nguyên nội dung và định dạng từng mục; chạy lại nhiều lần cho cùng kết quả.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sortAlpha } from '../app/js/core/alpha.js';
import { ALPHA_KEY } from '../app/js/core/content.js';

const root = process.argv[2] ? resolve(process.argv[2]) : join(dirname(fileURLToPath(import.meta.url)), '..', 'app', 'content');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const isItemLine = (l) => l.trim().startsWith('{ "id"');

let changed = 0;
for (const pack of manifest.packs) {
  const key = ALPHA_KEY[pack.type];
  if (!key) continue;
  const file = join(root, pack.file);
  const raw = readFileSync(file, 'utf8');
  const lines = raw.split('\n');
  let out;
  const first = lines.findIndex(isItemLine);
  if (first >= 0) {
    // Mỗi mục một dòng (từ vựng): chỉ đổi thứ tự dòng, giữ nguyên từng dòng.
    let last = first;
    while (lines[last + 1] !== undefined && isItemLine(lines[last + 1])) last++;
    const items = lines.slice(first, last + 1).map((l) => ({ line: l.replace(/,\s*$/, ''), ...JSON.parse(l.replace(/,\s*$/, '')) }));
    const sorted = sortAlpha(items, key).map((it, i, a) => it.line + (i < a.length - 1 ? ',' : ''));
    out = [...lines.slice(0, first), ...sorted, ...lines.slice(last + 1)].join('\n');
  } else {
    // Nhiều dòng mỗi mục (động từ): ghi lại JSON thụt 2 khoảng trắng.
    const data = JSON.parse(raw);
    data.items = sortAlpha(data.items, key);
    out = JSON.stringify(data, null, 2) + '\n';
  }
  if (out !== raw) { writeFileSync(file, out); changed++; console.log('Đã xếp lại ' + pack.file); }
}
console.log(changed ? `Xong: ${changed} file được xếp lại A–Z.` : 'Mọi file đã xếp A–Z, không đổi gì.');
