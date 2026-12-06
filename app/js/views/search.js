// Ô tìm kiếm chung: bấm kính lúp thì thả ra một ô ngay tại trang đang xem (không đổi tab).
// Gõ thì hiện gợi ý bên dưới; nhấn Enter (hoặc bấm một gợi ý) mới chuyển tới mục đó.
import { h } from '../ui/dom.js';
import { suggest, setVocabFocus } from '../core/search.js';

const KIND_VI = { vocab: 'Từ vựng', verb: 'Động từ', grammar: 'Ngữ pháp' };

// Chuyển tới địa chỉ; nếu đã đang ở đúng địa chỉ đó thì ép vẽ lại (hashchange không tự bắn khi trùng).
function go(href) {
  if (location.hash === href) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = href;
}

// Dòng chứa chữ đã gõ, chữ khớp được tô sáng: "Mục "Quy tắc": …ça <fera> un grand salon…"
function lineNode(row) {
  const l = row.line;
  if (!l || !l.text) return null;
  const hit = l.end > l.start;
  return h('div', { class: 'search-line', 'data-testid': 'search-line' },
    row.where ? h('span', { class: 'search-where' }, row.where + ': ') : null,
    hit ? [l.text.slice(0, l.start), h('mark', { class: 'search-mark' }, l.text.slice(l.start, l.end)), l.text.slice(l.end)] : l.text);
}

export function mountSearch(state, button) {
  const input = h('input', {
    type: 'search', class: 'answer-input', placeholder: 'Tìm từ, động từ, ngữ pháp…', 'aria-label': 'Tìm kiếm tất cả',
    autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', role: 'combobox', 'aria-expanded': 'false',
    'aria-controls': 'search-list', 'aria-autocomplete': 'list', 'data-testid': 'search-input',
  });
  const list = h('ul', { class: 'search-list', id: 'search-list', role: 'listbox', 'data-testid': 'search-suggestions' });
  const hint = h('p', { class: 'muted', 'data-testid': 'search-hint', 'aria-live': 'polite' });
  const panel = h('div', { class: 'search-panel card', id: 'search-panel', hidden: true, 'data-testid': 'search-panel' }, input, hint, list);
  document.querySelector('.app').append(panel);

  let rows = [];
  let active = 0;

  function mark() {
    [...list.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === active)); li.classList.toggle('on', i === active); });
    const cur = list.children[active];
    if (cur) { input.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
  }

  function choose(row) {
    if (!row) return;
    if (row.focus) setVocabFocus(row.focus);
    close();
    go(row.href);
  }

  function draw() {
    const q = input.value;
    const content = state.content;
    rows = []; active = 0;
    if (!content) { list.replaceChildren(); hint.textContent = 'Chưa tải được nội dung học.'; }
    else if (!q.trim()) { list.replaceChildren(); hint.textContent = 'Gõ để tìm trong từ vựng, bảng chia động từ và ngữ pháp. Không cần gõ dấu.'; }
    else {
      rows = suggest(content, q);
      hint.textContent = rows.length ? 'Nhấn Enter để mở mục đầu tiên, hoặc chọn một gợi ý.' : 'Không tìm thấy gì. Thử gõ không dấu hoặc một phần của từ.';
      list.replaceChildren(...rows.map((row, i) => h('li', {
        id: 'search-opt-' + i, role: 'option', class: 'search-item', 'data-testid': 'search-' + row.kind, 'data-href': row.href,
        onpointerdown: (e) => e.preventDefault(), // giữ tiêu điểm ở ô nhập
        onclick: () => choose(row),
      }, h('span', { class: 'search-kind' }, KIND_VI[row.kind]), h('strong', {}, row.title), row.sub ? h('span', { class: 'muted' }, ' — ' + row.sub) : null,
        lineNode(row))));
    }
    input.setAttribute('aria-expanded', String(rows.length > 0));
    mark();
  }

  function open() {
    panel.hidden = false; button.setAttribute('aria-expanded', 'true');
    draw(); input.focus(); input.select();
  }
  function close() {
    if (panel.hidden) return;
    panel.hidden = true; button.setAttribute('aria-expanded', 'false');
  }

  button.addEventListener('click', () => (panel.hidden ? open() : close()));
  input.addEventListener('input', draw);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); choose(rows[active]); }
    else if (e.key === 'ArrowDown' && rows.length) { e.preventDefault(); active = (active + 1) % rows.length; mark(); }
    else if (e.key === 'ArrowUp' && rows.length) { e.preventDefault(); active = (active - 1 + rows.length) % rows.length; mark(); }
    else if (e.key === 'Escape') { close(); button.focus(); }
  });
  document.addEventListener('pointerdown', (e) => { if (!panel.hidden && !panel.contains(e.target) && !button.contains(e.target)) close(); });
  // Máy tính (có chuột): gõ chữ hoặc ký hiệu khi chưa ở trong ô nhập nào thì tự mở ô tìm kiếm và nhập luôn ký tự đó
  const mayTinh = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  document.addEventListener('keydown', (e) => {
    if (!mayTinh || !mayTinh.matches || !panel.hidden || e.defaultPrevented || e.isComposing) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.documentElement.classList.contains('ai-open') || document.querySelector('[role=dialog]:not([hidden]), [role=alertdialog]:not([hidden]), dialog[open]')) return;
    e.preventDefault();
    open(); input.value = e.key; draw();
    input.setSelectionRange(input.value.length, input.value.length);
  });
  window.addEventListener('hashchange', close); // đổi trang thì đóng ô tìm kiếm
}
