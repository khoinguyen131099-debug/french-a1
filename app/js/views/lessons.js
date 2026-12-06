// Tab Leçon: chọn bài, rồi thầy dẫn từng bước (nói, từ mới, hội thoại, ngữ pháp, luyện tập, tổng kết).
import { h } from '../ui/dom.js';
import { rich } from '../ui/rich.js';
import { speak, ttsAvailable } from '../core/tts.js';
import { loadProgress, doneCount, isDone, nextStep, markDone, resetLesson, stepExercises, lessonPrompt } from '../core/lessons.js';
import { sentenceExercises } from '../core/exercises.js';
import { startSession } from './practice.js';
import { shuffle } from './flashcards.js';
import { openAI } from './ai-chat.js';
import { sortLessons, searchLessons } from '../core/grammar-lessons.js';
import { foldText } from '../core/search.js';

const SESSION_SIZE = 10;
const storage = () => { try { return window.localStorage; } catch { return null; } };
const prog = () => { const s = storage(); return s ? loadProgress(s) : {}; };

function listen(text) {
  return ttsAvailable() ? h('button', { type: 'button', class: 'small', 'aria-label': 'Nghe ' + text, onclick: () => speak(text) }, 'Nghe') : null;
}

function lessons(state) { return state.content ? sortLessons(state.content.items({ type: 'lessons' })) : []; }

export function renderLessons(root, state, params = []) {
  const list = lessons(state);
  const lesson = params[0] && list.find((l) => l.id === params[0]);
  if (!lesson) return renderList(root, state, list);
  const n = Number.parseInt(params[1], 10);
  const i = Number.isInteger(n) && n >= 1 && n <= lesson.steps.length ? n - 1 : -1;
  return i < 0 ? renderOverview(root, state, lesson) : renderStep(root, state, lesson, i);
}

let listQuery = ''; // chữ đang gõ ở ô tìm Leçon, giữ khi quay lại danh sách

function renderList(root, state, list) {
  const p = prog();
  const grid = h('div', { class: 'grid', 'data-testid': 'lesson-list' });
  const count = h('p', { class: 'muted', 'aria-live': 'polite', 'data-testid': 'lesson-count' });
  const input = h('input', { type: 'search', class: 'answer-input', placeholder: 'Tìm Leçon (gõ số hoặc từ khóa, ví dụ 10 hoặc hỏi đường)', 'aria-label': 'Tìm Leçon', 'data-testid': 'lesson-search', value: listQuery, autocomplete: 'off' });
  const draw = () => {
    const shown = searchLessons(list, listQuery, foldText);
    count.textContent = `${shown.length} / ${list.length} Leçon`;
    grid.replaceChildren(...(shown.length ? shown.map((l) => {
      const d = doneCount(p, l), t = l.steps.length;
      return h('a', { class: 'tile', href: '#/lessons/' + l.id, 'data-testid': 'lesson-tile' },
        h('strong', {}, l.title_vi), h('span', { class: 'muted' }, l.title_fr),
        h('span', { class: 'muted' }, d >= t ? `Đã xong ${t}/${t} bước` : d ? `Đang học: ${d}/${t} bước` : `${t} bước${l.minutes ? ' · khoảng ' + l.minutes + ' phút' : ''}`));
    }) : [h('p', { class: 'muted', 'data-testid': 'lesson-nomatch' }, 'Không có Leçon nào khớp. Thử gõ số bài hoặc từ khóa khác.')]));
  };
  input.addEventListener('input', () => { listQuery = input.value; draw(); });
  draw();
  root.replaceChildren(h('div', { class: 'content' },
    h('h1', {}, 'Leçon'),
    h('p', { class: 'muted' }, 'Chọn một bài, xếp từ bài bé đến bài lớn. Thầy sẽ dẫn bạn từng bước: nghe thầy nói, học từ mới, xem hội thoại, hiểu ngữ pháp rồi luyện tập.'),
    list.length ? h('div', {}, input, count, grid) : h('div', { class: 'card', 'data-testid': 'lesson-empty' }, h('p', {}, 'Chưa có Leçon nào. Hãy gửi tài liệu Leçon cho Claude Code; mỗi Leçon sẽ xuất hiện ở đây.'))));
}

function renderOverview(root, state, lesson) {
  const p = prog(), d = doneCount(p, lesson), t = lesson.steps.length, next = nextStep(p, lesson);
  root.replaceChildren(h('div', { class: 'content' },
    h('a', { href: '#/lessons' }, '← Chọn Leçon'),
    h('h1', {}, lesson.title_vi), h('p', { class: 'muted' }, lesson.title_fr),
    h('section', { class: 'card' },
      lesson.summary && h('p', {}, rich(lesson.summary)),
      lesson.goals && lesson.goals.length && h('div', {}, h('h2', {}, 'Học xong bài này bạn sẽ:'), h('ul', {}, lesson.goals.map((g) => h('li', {}, rich(g)))))),
    h('section', { class: 'card' }, h('h2', {}, 'Lộ trình ' + t + ' bước'),
      h('ol', { class: 'lesson-steps', 'data-testid': 'lesson-steps' }, lesson.steps.map((s, k) =>
        h('li', {}, h('a', { href: `#/lessons/${lesson.id}/${k + 1}` }, s.title), isDone(p, lesson, s.id) ? h('span', { class: 'lesson-done' }, ' ✓') : null)))),
    h('div', { class: 'row' },
      h('a', { class: 'btn primary', href: `#/lessons/${lesson.id}/${next + 1}`, 'data-testid': 'lesson-start' }, d >= t ? 'Học lại từ đầu' : d ? `Tiếp tục: bước ${next + 1}` : 'Bắt đầu học'),
      d ? h('button', { type: 'button', 'data-testid': 'lesson-reset', onclick: () => { const s = storage(); if (s) resetLesson(s, lesson); renderOverview(root, state, lesson); } }, 'Xóa tiến độ bài này') : null)));
}

function table(t) {
  return h('div', { class: 'table-wrap' }, h('table', {},
    h('thead', {}, h('tr', {}, t.head.map((c) => h('th', {}, rich(c))))),
    h('tbody', {}, t.rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, rich(c))))))));
}

function renderStep(root, state, lesson, i) {
  const s = lesson.steps[i], t = lesson.steps.length, p = prog();
  const go = (k) => { location.hash = `#/lessons/${lesson.id}/${k}`; };
  const next = () => { const st = storage(); if (st) markDone(st, lesson, s.id); if (i + 1 < t) go(i + 2); else location.hash = '#/lessons/' + lesson.id; };
  const topic = s.grammar && state.content.items({ type: 'grammar' }).find((g) => g.id === s.grammar);
  const own = s.practice ? stepExercises(state.content.items({ type: 'exercises' }), s.practice) : [];
  const demos = own.filter((e) => e.demo), pool = sentenceExercises(own);
  const startPractice = () => {
    const run = () => startSession(root, {
      queue: shuffle(pool).slice(0, SESSION_SIZE), title: s.title,
      back: { href: `#/lessons/${lesson.id}/${i + 1}`, label: '← ' + lesson.title_vi, summary: 'Về bước ' + (i + 1) + ' của Leçon', onClick: () => renderStep(root, state, lesson, i) },
      again: run,
    });
    run();
  };
  root.replaceChildren(h('div', { class: 'content', 'data-testid': 'lesson-step' },
    h('a', { href: '#/lessons/' + lesson.id }, '← ' + lesson.title_vi),
    h('p', { class: 'muted', 'data-testid': 'lesson-progress' }, `Bước ${i + 1}/${t}`),
    h('div', { class: 'lesson-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(t), 'aria-valuenow': String(i + 1) }, h('span', { style: `width:${Math.round(((i + 1) / t) * 100)}%` })),
    h('h1', {}, s.title),
    s.say && s.say.length ? h('section', { class: 'card lesson-say', 'data-testid': 'lesson-say' }, h('p', { class: 'lesson-who' }, 'Thầy nói'), s.say.map((x) => h('p', {}, rich(x)))) : null,
    s.words && s.words.length ? h('section', { class: 'card', 'data-testid': 'lesson-words' }, h('h2', {}, 'Từ mới'),
      h('ul', { class: 'vlist' }, s.words.map((w) => h('li', { class: 'vitem' },
        h('p', { class: 'vword' }, h('strong', {}, w.fr), ' ', listen(w.fr)), h('p', {}, rich(w.vi)), w.note ? h('p', { class: 'muted' }, rich(w.note)) : null)))) : null,
    s.lines && s.lines.length ? h('section', { class: 'card', 'data-testid': 'lesson-dialogue' }, h('h2', {}, 'Hội thoại'),
      s.lines.map((l) => h('p', {}, h('strong', {}, l.who + ': '), l.fr, ' ', listen(l.fr), h('br'), h('span', { class: 'muted' }, rich(l.vi))))) : null,
    s.table ? h('section', { class: 'card' }, table(s.table)) : null,
    s.examples && s.examples.length ? h('section', { class: 'card' }, h('h2', {}, 'Ví dụ'),
      h('ul', { class: 'examples' }, s.examples.map((e) => h('li', {}, h('strong', {}, e.fr), ' ', listen(e.fr), h('br'), h('span', { class: 'muted' }, rich(e.vi)))))) : null,
    s.checklist && s.checklist.length ? h('section', { class: 'card', 'data-testid': 'lesson-checklist' }, h('h2', {}, 'Tự kiểm tra'), h('ul', {}, s.checklist.map((c) => h('li', {}, rich(c))))) : null,
    topic ? h('p', {}, h('a', { class: 'btn', href: '#/grammar/' + topic.id, 'data-testid': 'lesson-grammar-link' }, 'Đọc đầy đủ: ' + topic.title_vi)) : null,
    demos.length ? h('section', { class: 'card' }, h('h2', {}, 'Ví dụ mẫu'),
      h('ol', { class: 'demos' }, demos.map((d) => h('li', {}, h('p', {}, rich(d.prompt_vi)), h('p', {}, 'Đáp án: ', h('strong', {}, d.answers[0])), h('p', { class: 'muted' }, rich(d.explain)))))) : null,
    pool.length ? h('div', { class: 'row' }, h('button', { class: 'primary', type: 'button', 'data-testid': 'lesson-practice', onclick: startPractice }, `Làm bài tập (${pool.length} câu)`)) : null,
    h('div', { class: 'row lesson-nav' },
      i > 0 ? h('button', { type: 'button', 'data-testid': 'lesson-prev', onclick: () => go(i) }, '← Bước trước') : null,
      h('button', { class: 'primary', type: 'button', 'data-testid': 'lesson-next', onclick: next }, i + 1 < t ? 'Đã hiểu, bước tiếp →' : 'Hoàn thành Leçon'),
      h('button', { type: 'button', 'data-testid': 'lesson-ask', onclick: () => openAI({ prompt: lessonPrompt(lesson, i) }) }, 'Hỏi thầy'))));
}
