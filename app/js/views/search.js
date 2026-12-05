import { h } from '../ui/dom.js';
import { searchAll } from '../core/search.js';
import { withArticle } from '../core/exercises.js';
import { POS_VI } from '../core/vocab-filter.js';

const MAX = 30; // mỗi nhóm hiện tối đa bấy nhiêu mục, nhiều hơn thì thu hẹp từ khóa
const label = (v) => (v.article ? withArticle(v.elision ? "l'" : v.article, v.fr) : v.fr);

function group(title, total, rows, testid) {
  if (!total) return null;
  return h('section', { class: 'card', 'data-testid': testid },
    h('h2', {}, `${title} (${total})`),
    h('ul', { class: 'search-list' }, rows),
    total > rows.length ? h('p', { class: 'muted' }, `Còn ${total - rows.length} mục nữa. Gõ thêm để thu hẹp.`) : null);
}

export function renderSearch(root, state) {
  const content = state.content;
  const results = h('div', { class: 'content-stack', 'aria-live': 'polite' });
  const input = h('input', {
    type: 'search', class: 'answer-input', placeholder: 'Tìm từ, động từ, ngữ pháp…', 'aria-label': 'Tìm kiếm tất cả',
    autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-testid': 'search-input',
    oninput: () => draw(),
  });
  input.value = sessionStorageGet();

  function draw() {
    const q = input.value;
    sessionStorageSet(q);
    if (!content) { results.replaceChildren(h('p', { class: 'muted' }, 'Chưa tải được nội dung học.')); return; }
    if (!q.trim()) { results.replaceChildren(h('p', { class: 'muted' }, 'Gõ để tìm trong từ vựng, bảng chia động từ và ngữ pháp. Không cần gõ dấu.')); return; }
    const r = searchAll(content, q);
    if (!r.total) { results.replaceChildren(h('p', { class: 'muted', 'data-testid': 'search-empty' }, 'Không tìm thấy gì. Thử gõ không dấu hoặc một phần của từ.')); return; }
    results.replaceChildren(...[
      group('Từ vựng', r.vocab.length, r.vocab.slice(0, MAX).map((v) => h('li', { 'data-testid': 'search-vocab' },
        h('strong', {}, label(v)), ' — ', v.vi, v.pos ? h('span', { class: 'muted' }, ' · ' + (POS_VI[v.pos] || v.pos)) : null,
        v.example ? h('div', { class: 'muted' }, v.example.fr + ' — ' + v.example.vi) : null)), 'search-vocab-group'),
      group('Động từ', r.verbs.length, r.verbs.slice(0, MAX).map((v) => h('li', { 'data-testid': 'search-verb' },
        h('a', { href: '#/verbs/' + v.id }, h('strong', {}, v.inf), ' — ' + v.vi))), 'search-verb-group'),
      group('Ngữ pháp', r.grammar.length, r.grammar.slice(0, MAX).map(({ topic, hint }) => h('li', { 'data-testid': 'search-grammar' },
        h('a', { href: '#/grammar/' + topic.id }, h('strong', {}, topic.title_vi)),
        hint ? h('div', { class: 'muted' }, hint) : null)), 'search-grammar-group')].filter(Boolean));
  }

  draw();
  root.replaceChildren(h('div', { class: 'content' }, h('h1', {}, 'Tìm kiếm'), input, results));
  input.focus();
}

// Nhớ từ khóa trong phiên để quay lại từ một kết quả vẫn thấy danh sách cũ.
function sessionStorageGet() { try { return window.sessionStorage.getItem('french-a1-search') || ''; } catch { return ''; } }
function sessionStorageSet(v) { try { window.sessionStorage.setItem('french-a1-search', v); } catch { /* bỏ qua */ } }
