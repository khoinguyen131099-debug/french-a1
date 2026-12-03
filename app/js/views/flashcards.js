import { h } from '../ui/dom.js';
import { recordAnswer } from '../core/progress.js';
import { withArticle } from '../core/exercises.js';
import { speak, ttsAvailable, hasFrenchVoice } from '../core/tts.js';
import { askAiBox } from './ask-ai.js';
import { vocabPrompt } from '../core/ask-ai.js';
import { levelPicker } from './level-chips.js';
import { filterLevels } from '../core/level-filter.js';

const SESSION_SIZE = 20;

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const label = (v) => (v.article ? withArticle(v.elision ? "l'" : v.article, v.fr) : v.fr);
const GENDER = { m: 'giống đực', f: 'giống cái' };

function listenButton(text) {
  return ttsAvailable() ? h('button', { type: 'button', onclick: () => speak(text) }, 'Nghe') : null;
}

export function renderFlashcards(root, state) {
  const vocab = state.content ? state.content.items({ type: 'vocab' }) : [];
  if (!vocab.length) {
    root.replaceChildren(h('div', { class: 'content' }, h('h1', {}, 'Thẻ từ vựng'), h('p', {}, 'Chưa có từ vựng.')));
    return;
  }
  // Nhóm trình độ cần học (A1, A2…): bấm đổi nhóm thì bốc lại thẻ từ các nhóm đã chọn.
  const picker = levelPicker(vocab, 'vocab', () => { queue = deal(); run = { i: 0, known: [], unknown: [] }; showCard(); });
  const deal = () => shuffle(filterLevels(vocab, picker.state.levels)).slice(0, SESSION_SIZE);
  const pickerBox = h('div', {}, h('p', { class: 'muted' }, 'Nhóm trình độ cần học:'), picker.node);
  let queue = deal();
  let run = { i: 0, known: [], unknown: [] };
  let saveError = false;

  async function answer(card, knew) {
    try { await recordAnswer(card.id, knew); } catch { saveError = true; }
    (knew ? run.known : run.unknown).push(card);
    run.i++;
    run.i < queue.length ? showCard() : showSummary();
  }

  function showCard() {
    const card = queue[run.i];
    let flipped = false;
    const back = h('div', { class: 'fc-back', hidden: true },
      h('p', { class: 'big' }, card.vi),
      card.gender && h('p', { class: 'muted' }, GENDER[card.gender]),
      card.example && h('p', {}, h('em', {}, card.example.fr), h('br'), h('span', { class: 'muted' }, card.example.vi)),
      card.example && listenButton(card.example.fr),
      askAiBox(() => vocabPrompt(card, label(card)), 'Hỏi AI về từ này'));
    const flipBtn = h('button', { class: 'primary', type: 'button' }, 'Lật thẻ');
    const choices = h('div', { class: 'row', hidden: true },
      h('button', { type: 'button', onclick: () => answer(card, false) }, 'Chưa biết'),
      h('button', { class: 'primary', type: 'button', onclick: () => answer(card, true) }, 'Đã biết'));
    flipBtn.addEventListener('click', () => {
      flipped = !flipped;
      back.hidden = !flipped; choices.hidden = !flipped; flipBtn.hidden = flipped;
    });
    root.replaceChildren(h('div', { class: 'content' },
      h('a', { href: '#/study' }, '← Học'),
      pickerBox,
      h('p', { class: 'muted' }, `Thẻ ${run.i + 1}/${queue.length}`),
      h('section', { class: 'card fc', 'data-card-id': card.id },
        h('p', { class: 'fc-front' }, label(card)),
        listenButton(label(card)),
        back),
      !hasFrenchVoice() && ttsAvailable() && h('p', { class: 'muted' }, 'Máy chưa có giọng tiếng Pháp. Vào Cài đặt > Trợ năng > Nội dung được đọc > Giọng nói để tải.'),
      flipBtn, choices));
  }

  function showSummary() {
    root.replaceChildren(h('div', { class: 'content' },
      h('h1', {}, 'Xong rồi'),
      h('section', { class: 'card' },
        h('p', { class: 'big' }, `Đã biết ${run.known.length}/${queue.length} từ`),
        saveError && h('div', { class: 'notice bad' }, 'Có lỗi khi lưu tiến độ. Hãy kiểm tra ở Cài đặt.'),
        run.unknown.length > 0 && h('div', {},
          h('h2', {}, 'Cần ôn thêm'),
          h('ul', {}, run.unknown.map((c) => h('li', {}, `${label(c)}: ${c.vi}`))))),
      h('div', { class: 'row' },
        h('button', { class: 'primary', type: 'button', onclick: () => { queue = deal(); run = { i: 0, known: [], unknown: [] }; showCard(); } }, 'Học tiếp'),
        h('a', { class: 'btn', href: '#/study' }, 'Về trang Học'))));
  }

  showCard();
}
