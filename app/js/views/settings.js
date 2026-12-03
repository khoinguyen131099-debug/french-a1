import { h } from '../ui/dom.js';
import { APP_VERSION, isStandalone, formatDateTime } from '../core/env.js';
import { recordAnswer, deleteByPrefix } from '../core/progress.js';
import {
  exportBackup, copyBackup, importBackupText, undoLastImport, latestSnapshot, backupStatus,
} from '../core/backup.js';
import { MAX_BYTES } from '../core/backup-format.js';

export async function renderSettings(root, state, flash = null) {
  if (state.dbError) {
    root.replaceChildren(h('div', { class: 'content' }, h('h1', {}, 'Cài đặt'),
      h('div', { class: 'notice bad', role: 'alert' }, 'Không mở được kho lưu dữ liệu: ' + state.dbError.message)));
    return;
  }

  // Thông báo kết quả được giữ lại khi trang vẽ lại sau mỗi thao tác.
  const result = h('div', { role: 'status', 'aria-live': 'polite' });
  let current = flash;
  const draw = () => result.replaceChildren(current ? h('div', { class: 'notice ' + current.kind }, ...current.nodes) : '');
  const show = (kind, ...nodes) => { current = { kind, nodes }; draw(); };
  const refresh = () => renderSettings(root, state, current);
  draw();

  const status = await backupStatus();
  const snap = await latestSnapshot();
  const persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : null;
  let usage = null;
  try { if (navigator.storage && navigator.storage.estimate) usage = (await navigator.storage.estimate()).usage; } catch { /* không bắt buộc */ }

  async function onExport() {
    try {
      const r = await exportBackup();
      if (r.cancelled) return show('warn', 'Đã hủy, chưa lưu file.');
      show('good', r.method === 'share'
        ? `Đã xuất ${r.name}. Hãy chọn "Lưu vào Tệp" (iCloud Drive) trong bảng chia sẻ.`
        : `Đã tải xuống ${r.name}.`);
      refresh();
    } catch (e) { show('bad', 'Xuất thất bại: ' + e.message); }
  }

  async function onCopy() {
    try { await copyBackup(); show('good', 'Đã sao chép nội dung sao lưu vào bộ nhớ tạm.'); refresh(); }
    catch (e) { show('bad', 'Không sao chép được: ' + e.message); }
  }

  async function onImport(ev) {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (file.size > MAX_BYTES) return show('bad', 'File quá lớn (tối đa 5 MB). Chưa thay đổi gì.');
    try {
      const r = await importBackupText(await file.text());
      if (!r.ok) {
        return show('bad', h('strong', {}, 'Không nhập được, dữ liệu hiện tại không bị thay đổi.'),
          h('ul', {}, r.errors.map((e) => h('li', {}, e))));
      }
      show('good', `Đã gộp ${r.total} bản ghi: thêm mới ${r.stats.added}, cập nhật ${r.stats.updated}, giữ nguyên ${r.stats.kept}.`);
      refresh();
    } catch (e) { show('bad', 'Nhập thất bại, dữ liệu hiện tại không bị thay đổi: ' + e.message); }
  }

  async function onUndo() {
    if (!confirm('Đưa tiến độ về trạng thái trước lần nhập gần nhất?')) return;
    try {
      const r = await undoLastImport();
      show(r.ok ? 'good' : 'warn', r.ok ? `Đã hoàn tác. Tiến độ còn ${r.restored} bản ghi.` : 'Không có gì để hoàn tác.');
      refresh();
    } catch (e) { show('bad', 'Hoàn tác thất bại: ' + e.message); }
  }

  async function onAddTest() {
    const id = 'test.' + Date.now();
    await recordAnswer(id, true);
    show('good', 'Đã thêm bản ghi thử ' + id);
    refresh();
  }

  async function onClearTest() {
    const n = await deleteByPrefix('test.');
    show('good', `Đã xóa ${n} bản ghi thử.`);
    refresh();
  }

  async function onPersist() {
    const ok = navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : false;
    show(ok ? 'good' : 'warn', ok ? 'Đã yêu cầu lưu bền vững thành công.' : 'Hệ thống chưa cấp quyền lưu bền vững. Hãy sao lưu thường xuyên.');
    refresh();
  }

  root.replaceChildren(h('div', { class: 'content' },
    h('h1', {}, 'Cài đặt'),

    h('section', { class: 'card' },
      h('h2', {}, 'Sao lưu và khôi phục'),
      h('dl', { class: 'kv' },
        h('dt', {}, 'Sao lưu gần nhất'), h('dd', {}, status.lastBackupAt ? formatDateTime(status.lastBackupAt) : 'Chưa có'),
        h('dt', {}, 'Bản ghi tiến độ'), h('dd', {}, String(status.count))),
      h('p', { class: 'muted', style: 'margin-top:10px' },
        'Dữ liệu học nằm trên máy này. Hãy sao lưu thường xuyên và lưu file vào iCloud Drive. Khi nhập, app chỉ gộp, không xóa dữ liệu hiện có.'),
      h('div', { class: 'row' },
        h('button', { class: 'primary', type: 'button', onclick: onExport }, 'Xuất sao lưu'),
        h('label', { class: 'btn', for: 'import-file' }, 'Nhập sao lưu'),
        h('input', { id: 'import-file', class: 'file-input', type: 'file', accept: '.json,application/json', onchange: onImport }),
        h('button', { type: 'button', onclick: onCopy }, 'Sao chép JSON'),
        snap && h('button', { type: 'button', onclick: onUndo }, 'Hoàn tác lần nhập gần nhất')),
      result),

    h('section', { class: 'card' },
      h('h2', {}, 'Lưu trữ trên máy'),
      h('dl', { class: 'kv' },
        h('dt', {}, 'Lưu bền vững'), h('dd', {}, persisted === null ? 'Không rõ' : persisted ? 'Có' : 'Chưa'),
        h('dt', {}, 'Dung lượng dùng'), h('dd', {}, usage == null ? 'Không rõ' : (usage / 1024).toFixed(0) + ' KB')),
      h('p', { class: 'muted', style: 'margin-top:10px' },
        'iOS có thể xóa dữ liệu web nếu máy thiếu bộ nhớ. Cài app ra màn hình chính và sao lưu định kỳ để an toàn.'),
      persisted === false && h('div', { class: 'row' }, h('button', { type: 'button', onclick: onPersist }, 'Yêu cầu lưu bền vững'))),

    h('section', { class: 'card' },
      h('h2', {}, 'Thông tin'),
      h('dl', { class: 'kv' },
        h('dt', {}, 'Phiên bản app'), h('dd', {}, APP_VERSION),
        h('dt', {}, 'Nội dung'), h('dd', {}, state.content ? state.content.version : '—'),
        h('dt', {}, 'Chế độ'), h('dd', {}, isStandalone() ? 'App màn hình chính' : 'Trình duyệt'),
        h('dt', {}, 'Mạng'), h('dd', {}, navigator.onLine ? 'Online' : 'Offline'))),

    h('section', { class: 'card' },
      h('h2', {}, 'Công cụ kiểm tra (tạm thời)'),
      h('p', { class: 'muted' }, 'Dùng để thử sao lưu khi chưa có bài học. Sẽ bỏ ở giai đoạn sau. Chỉ xóa các bản ghi có mã bắt đầu bằng "test.".'),
      h('div', { class: 'row' },
        h('button', { type: 'button', onclick: onAddTest }, 'Thêm bản ghi thử'),
        h('button', { class: 'danger', type: 'button', onclick: onClearTest }, 'Xóa bản ghi thử'))),
  ));
}
