import { h } from '../ui/dom.js';
import { buildExercises } from '../core/exercises.js';
import { grade } from '../core/grader.js';
import { recordAnswer } from '../core/progress.js';
import { recordMistake } from '../core/mistakes.js';
import { speak, ttsAvailable } from '../core/tts.js';
import { shuffle } from './flashcards.js';
import { askAiBox } from './ask-ai.js';
import { exercisePrompt } from '../core/ask-ai.js';

const SESSION_SIZE = 10;
const TITLES = { article: 'Mạo từ và giống', verb: 'Chia động từ', sentence: 'Dịch câu' };
const CATEGORY_VI = { accent: 'sai dấu', spelling: 'sai chính tả', conjugation: 'sai chia động từ', grammar: 'sai ngữ pháp', wrong: 'sai' };

export function renderPractice(root, state, params) {
  const kind = params[0];
  const pool = state.content && TITLES[kind] ? buildExercises(state.content)[kind] : [];
  if (!pool.length) {
    root.replaceChildren(h('div', { class: 'content' }, h('a', { href: '#/study' }, '← Học'), h('p', {}, 'Chưa có câu hỏi cho phần này.')));
    return;
  }
  startSession(root, {
    queue: shuffle(pool).slice(0, SESSION_SIZE), title: TITLES[kind],
    back: { href: '#/study', label: '← Học', summary: 'Về trang Học' },
    again: () => renderPractice(root, state, params),
  });
}

// Một phiên luyện tập với danh sách câu có sẵn: dùng chung cho luyện thường và luyện lại câu sai.
export function startSession(root, { queue, title, back, again }) {
  const run = { i: 0, results: [], saveError: false, sessionId: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };

  function showQuestion() {
    const ex = queue[run.i];
    const isLast = run.i === queue.length - 1;
    let checked = false;

    const input = h('input', {
      id: 'answer', class: 'answer-input', type: 'text', lang: 'fr', enterkeyhint: 'done',
      autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Câu trả lời',
    });
    const feedback = h('div', { role: 'status', 'aria-live': 'polite' });
    const checkBtn = h('button', { class: 'primary', type: 'button' }, 'Kiểm tra');
    const aiSlot = h('div');
    const nextBtn = h('button', { class: 'primary', type: 'button', hidden: true }, isLast ? 'Xem kết quả' : 'Tiếp');

    async function check() {
      if (checked) return;
      const res = grade(ex, input.value);
      if (res.status === 'empty') {
        feedback.replaceChildren(h('div', { class: 'notice warn' }, 'Hãy nhập câu trả lời.'));
        return;
      }
      checked = true;
      input.readOnly = true;
      try { await recordAnswer(ex.id, res.score > 0); } catch { run.saveError = true; }
      try { await recordMistake(ex, res, input.value, run.sessionId); } catch { run.saveError = true; }
      run.results.push({ ex, res, given: input.value });
      feedback.replaceChildren(feedbackBox(ex, res));
      aiSlot.replaceChildren(askAiBox(() => exercisePrompt(ex, res, input.value), 'Hỏi AI về câu này'));
      checkBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.focus();
    }
    function next() {
      run.i++;
      run.i < queue.length ? showQuestion() : showSummary();
    }

    checkBtn.addEventListener('click', check);
    nextBtn.addEventListener('click', next);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); checked ? next() : check(); }
    });

    root.replaceChildren(h('div', { class: 'content' },
      h('a', { href: back.href }, back.label),
      h('p', { class: 'muted' }, `${title} · câu ${run.i + 1}/${queue.length}`),
      h('section', { class: 'card', 'data-ex-id': ex.id },
        h('p', {}, ex.prompt_vi),
        ex.text && h('p', { class: 'big', 'data-testid': 'text' }, ex.text),
        ex.hint_vi && h('p', { class: 'muted' }, 'Nghĩa: ' + ex.hint_vi),
        input),
      feedback,
      h('div', { class: 'row' }, checkBtn, nextBtn),
      aiSlot));
    input.focus();
  }

  function feedbackBox(ex, res) {
    const listen = ttsAvailable() ? h('button', { type: 'button', onclick: () => speak(ex.speak) }, 'Nghe') : null;
    if (res.status === 'correct') {
      return h('div', { class: 'notice good' }, h('strong', {}, 'Chính xác! (1 điểm)'), ex.explain && h('p', {}, ex.explain), listen);
    }
    if (res.status === 'accent') {
      return h('div', { class: 'notice warn' }, h('strong', {}, 'Gần đúng, sai dấu (0,5 điểm)'), h('p', {}, res.message), ex.explain && h('p', {}, ex.explain), listen);
    }
    return h('div', { class: 'notice bad' },
      h('strong', {}, `Chưa đúng (${CATEGORY_VI[res.category] || 'sai'})`),
      res.message && h('p', {}, res.message),
      h('p', {}, 'Đáp án: ', h('strong', {}, res.expected)),
      ex.explain && h('p', {}, ex.explain), listen);
  }

  function showSummary() {
    const total = run.results.reduce((s, r) => s + r.res.score, 0);
    const missed = run.results.filter((r) => r.res.score < 1);
    root.replaceChildren(h('div', { class: 'content' },
      h('h1', {}, 'Kết quả'),
      h('section', { class: 'card' },
        h('p', { class: 'big', 'data-testid': 'score' }, `${String(total).replace('.', ',')}/${queue.length} điểm`),
        run.saveError && h('div', { class: 'notice bad' }, 'Có lỗi khi lưu tiến độ. Hãy kiểm tra ở Cài đặt.'),
        missed.length > 0 && h('div', {},
          h('h2', {}, 'Cần xem lại'),
          h('ul', {}, missed.map((r) => h('li', {}, `${r.ex.text || r.ex.prompt_vi} → ${r.res.expected}`))))),
      h('div', { class: 'row' },
        h('button', { class: 'primary', type: 'button', onclick: again }, 'Luyện tiếp'),
        h('a', { class: 'btn', href: back.href }, back.summary))));
  }

  showQuestion();
}
