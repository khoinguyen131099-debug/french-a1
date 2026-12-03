import { h } from '../ui/dom.js';
import { allProgress } from '../core/progress.js';
import { getMeta } from '../core/db.js';
import { daysSince } from '../core/env.js';

const BACKUP_REMINDER_DAYS = 7;

export async function renderHome(root, state) {
  const content = state.content;
  const progress = state.dbError ? [] : await allProgress();
  const lastBackupAt = state.dbError ? null : await getMeta('lastBackupAt');

  const needsBackup = progress.length > 0 &&
    (!lastBackupAt || daysSince(lastBackupAt) >= BACKUP_REMINDER_DAYS);

  const packRows = content
    ? content.packs.flatMap((p) => [
        h('dt', {}, `${p.level} · ${p.type}`),
        h('dd', {}, `${p.items.length} mục${p.sample ? ' (mẫu)' : ''}`),
      ])
    : [];

  root.replaceChildren(h('div', { class: 'content' },
    h('div', { class: 'brand-bar' }),
    h('h1', {}, 'Français A1–A2'),
    state.dbError && h('div', { class: 'notice bad', role: 'alert' },
      'Không mở được kho lưu dữ liệu: ' + state.dbError.message +
      '. Tiến độ sẽ không được lưu. Hãy thêm app vào màn hình chính và mở lại.'),
    needsBackup && h('div', { class: 'notice warn' },
      lastBackupAt
        ? `Đã ${daysSince(lastBackupAt)} ngày chưa sao lưu. `
        : 'Bạn chưa sao lưu lần nào. ',
      h('a', { href: '#/settings' }, 'Sao lưu ngay')),
    h('section', { class: 'card' },
      h('h2', {}, 'Nội dung học'),
      content
        ? h('dl', { class: 'kv' }, packRows, h('dt', {}, 'Phiên bản'), h('dd', {}, content.version))
        : h('p', { class: 'muted' }, 'Chưa tải được nội dung' + (state.contentError ? ': ' + state.contentError.message : '.')),
    ),
    h('section', { class: 'card' },
      h('h2', {}, 'Tiến độ'),
      h('p', {}, `${progress.length} mục đã có dữ liệu học.`),
      h('p', { class: 'muted' }, 'Tiến độ được lưu tự động trên máy này sau mỗi câu trả lời.'),
    ),
    h('section', { class: 'card' },
      h('p', { class: 'muted' }, 'Giai đoạn 1: khung ứng dụng, lưu dữ liệu và sao lưu. Các bài học sẽ có ở giai đoạn sau.'),
    ),
  ));
}
