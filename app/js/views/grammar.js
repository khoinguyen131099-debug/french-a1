import { h } from '../ui/dom.js';
import { rich } from '../ui/rich.js';
import { askAiBox } from './ask-ai.js';
import { grammarPrompt, morePracticePrompt } from '../core/ask-ai.js';
import { sentenceExercises } from '../core/exercises.js';
import { startSession } from './practice.js';
import { shuffle } from './flashcards.js';
import { takeFocus, foldText } from '../core/search.js';
import { grammarLessons, lessonFilters, filterByLesson, sortTopicsByLesson, ALL_LESSONS } from '../core/grammar-lessons.js';

// Nhớ Leçon đang lọc để quay lại từ một chủ đề vẫn thấy danh sách như cũ.
const memo = { lesson: ALL_LESSONS };
const tagList = (ls, link) => ls.length ? h('span', { class: 'lesson-tags', 'data-testid': 'lesson-tags' }, ls.map((l) =>
  link ? h('a', { class: 'lesson-tag', href: '#/lessons/' + l.id, 'data-testid': 'lesson-tag' }, l.tag) : h('span', { class: 'lesson-tag', 'data-testid': 'lesson-tag' }, l.tag))) : null;

const SESSION_SIZE = 10;

export function renderSection(s, i, focus) {
  return h('section', { class: 'card' + (focus && focus.section === i ? ' vitem-focus' : ''), 'data-section': i },
    h('h2', {}, s.h),
    (s.p || []).map((t) => h('p', {}, rich(t))),
    s.table && h('div', { class: 'table-wrap' }, h('table', {},
      h('thead', {}, h('tr', {}, s.table.head.map((c) => h('th', {}, rich(c))))),
      h('tbody', {}, s.table.rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, rich(c)))))))),
    s.examples && h('ul', { class: 'examples' }, s.examples.map((e) =>
      h('li', {}, h('strong', {}, e.fr), h('br'), h('span', { class: 'muted' }, rich(e.vi))))));
}

// Dòng nhỏ nhất (đoạn, ô bảng, ví dụ) trong một mục chứa chữ đã tìm; q đã gấp bỏ dấu.
export function findHitLine(sec, q) {
  return [...sec.querySelectorAll('li, td, th, p, h2')].find((el) => foldText(el.textContent).includes(q) && ![...el.children].some((c) => /^(LI|TD|TH|P)$/.test(c.tagName) && foldText(c.textContent).includes(q)));
}

// Mục Luyện tập của một chủ đề: ví dụ mẫu có đáp án và bài tập riêng của chủ đề (exercises.json, trường "grammar").
function practiceSection(root, state, topic) {
  const own = state.content.items({ type: 'exercises' }).filter((e) => e.grammar === topic.id);
  const demos = own.filter((e) => e.demo);
  const pool = sentenceExercises(own);
  if (!own.length) return null;
  const start = () => {
    const go = () => startSession(root, {
      queue: shuffle(pool).slice(0, SESSION_SIZE), title: topic.title_vi,
      back: { href: '#/grammar/' + topic.id, label: '← ' + topic.title_vi, summary: 'Về chủ đề ' + topic.title_vi, onClick: () => renderGrammar(root, state, [topic.id]) }, // đang ở đúng địa chỉ này nên phải vẽ lại trực tiếp
      again: go,
    });
    go();
  };
  return h('section', { class: 'card', 'data-testid': 'grammar-practice' },
    h('h2', {}, 'Luyện tập'),
    demos.length > 0 && h('div', {},
      h('h3', {}, 'Ví dụ mẫu'),
      h('p', { class: 'muted' }, 'Xem cách làm trước khi tự làm bài.'),
      h('ol', { class: 'demos' }, demos.map((d) => h('li', { 'data-testid': 'grammar-demo' },
        h('p', {}, d.prompt_vi),
        h('p', {}, 'Đáp án: ', h('strong', {}, d.answers[0])),
        h('p', { class: 'muted' }, rich(d.explain)))))),
    h('h3', {}, 'Bài tập'),
    h('p', { class: 'muted' }, `${pool.length} câu cho chủ đề này. Mỗi lượt làm tối đa ${SESSION_SIZE} câu, có chấm điểm và giải thích.`),
    h('div', { class: 'row' }, h('button', { class: 'primary', type: 'button', 'data-testid': 'grammar-start', onclick: start }, `Làm bài tập (${pool.length} câu)`)));
}

export function renderGrammar(root, state, params) {
  const focus = takeFocus('grammar'); // chủ đề chọn từ ô tìm kiếm chung: mở danh sách, nhấn mạnh và cuộn tới ô đó
  const topics = state.content ? state.content.items({ type: 'grammar' }) : [];
  const topic = params[0] && topics.find((t) => t.id === params[0]);

  const lessonMap = grammarLessons(state.content ? state.content.items({ type: 'lessons' }) : []);

  if (!topic) {
    const filters = lessonFilters(topics, lessonMap);
    if (focus || !filters.some((f) => f.id === memo.lesson)) memo.lesson = ALL_LESSONS; // chọn từ ô tìm kiếm thì luôn hiện đủ để thấy mục đó
    const grid = h('div', { class: 'grid' });
    const toggle = h('button', { type: 'button', class: 'chip', 'aria-expanded': 'false', 'aria-controls': 'lesson-filter-list', 'data-testid': 'lesson-filter-toggle' });
    const clear = h('button', { type: 'button', class: 'chip', 'data-testid': 'lesson-filter-clear', onclick: () => { memo.lesson = ALL_LESSONS; draw(); } }, 'Bỏ lọc');
    const chips = h('div', { class: 'chips', id: 'lesson-filter-list', role: 'group', 'aria-label': 'Chọn Leçon', 'data-testid': 'grammar-lesson-filter' });
    const count = h('p', { class: 'muted', 'aria-live': 'polite', 'data-testid': 'grammar-count' });
    let q = '';
    const find = h('input', { type: 'search', class: 'answer-input', placeholder: 'Tìm Leçon (gõ số, ví dụ 10)', 'aria-label': 'Tìm Leçon', 'data-testid': 'lesson-filter-search', autocomplete: 'off' });
    find.addEventListener('input', () => { q = find.value; drawChips(); });
    const none = h('p', { class: 'muted', 'data-testid': 'lesson-filter-nomatch' }, 'Không có Leçon nào khớp.');
    let open = false; // danh sách Leçon thu gọn sẵn; bấm "Leçon" để mở
    toggle.addEventListener('click', () => { open = !open; draw(); });
    const drawChips = () => {
      const fq = foldText(q.trim());
      const list = filters.filter((f) => f.id !== ALL_LESSONS && (!fq || foldText(f.label).includes(fq)));
      chips.replaceChildren(...list.map((f) => h('button', {
        type: 'button', class: 'chip' + (f.id === memo.lesson ? ' on' : ''), 'aria-pressed': String(f.id === memo.lesson), 'data-lesson': f.id,
        onclick: () => { memo.lesson = f.id; open = false; q = ''; find.value = ''; draw(); },
      }, `${f.label} · ${f.count}`)), ...(list.length ? [] : [none]));
    };
    const draw = () => {
      const cur = filters.find((f) => f.id === memo.lesson);
      const on = memo.lesson !== ALL_LESSONS;
      toggle.textContent = (on ? (cur.label.startsWith('Leçon') ? cur.label : `Leçon: ${cur.label}`) : 'Leçon') + (open ? ' ▴' : ' ▾');
      toggle.classList.toggle('on', on);
      toggle.setAttribute('aria-expanded', String(open));
      clear.hidden = !on;
      chips.hidden = !open;
      find.hidden = !open;
      drawChips();
      const shown = sortTopicsByLesson(filterByLesson(topics, lessonMap, memo.lesson), lessonMap);
      count.textContent = `${shown.length} / ${topics.length} chủ đề`;
      grid.replaceChildren(...shown.map((t) =>
        h('a', { class: 'tile' + (focus && focus.id === t.id ? ' vitem-focus' : ''), 'data-grammar-id': t.id, href: '#/grammar/' + t.id },
          h('strong', {}, t.title_vi), h('span', { class: 'muted' }, t.title_fr), tagList(lessonMap.get(t.id) || [], false))));
    };
    draw();
    root.replaceChildren(h('div', { class: 'content' },
      h('a', { href: '#/study' }, '← Học'),
      h('h1', {}, 'Ngữ pháp'),
      filters.length > 2 ? h('div', {}, h('div', { class: 'chips' }, toggle, clear), find, chips, count) : null,
      grid));
    const target = focus && root.querySelector(`[data-grammar-id="${CSS.escape(focus.id)}"]`);
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'center' }));
    return;
  }
  root.replaceChildren(h('div', { class: 'content' },
    h('a', { href: '#/grammar' }, '← Ngữ pháp'),
    h('h1', {}, topic.title_vi),
    h('p', { class: 'muted' }, topic.title_fr),
    tagList(lessonMap.get(topic.id) || [], true),
    topic.sections.map((s, i) => renderSection(s, i, focus && focus.id === topic.id ? focus : null)),
    state.content && practiceSection(root, state, topic),
    state.content && askAiBox(() => morePracticePrompt(topic, state.content.items({ type: 'exercises' }).filter((e) => e.grammar === topic.id)), 'Luyện thêm nhiều câu hơn', 'Sao chép mẫu câu hỏi và nội dung ngữ pháp, rồi mở Gemini hoặc ChatGPT (bằng tài khoản của bạn, cần mạng) để nhờ ra thêm bài tập.', 'more-practice'),
    askAiBox(() => grammarPrompt(topic), 'Hỏi AI về chủ đề này')));
  const sec = focus && focus.id === topic.id && focus.section != null && root.querySelector(`[data-section="${focus.section}"]`);
  if (sec) {
    // đưa tới đúng dòng chứa chữ đã tìm (đoạn, ô bảng hoặc ví dụ), không chỉ đầu mục
    const q = focus.q ? foldText(focus.q) : '';
    const line = q && findHitLine(sec, q);
    if (line) line.classList.add('hit');
    requestAnimationFrame(() => (line || sec).scrollIntoView({ block: 'center' }));
  }
}
