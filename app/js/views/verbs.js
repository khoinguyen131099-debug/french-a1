import { h } from '../ui/dom.js';
import { speak, ttsAvailable } from '../core/tts.js';
import { TENSE_VI } from '../core/exercises.js';
import { askAiBox } from './ask-ai.js';
import { verbPrompt } from '../core/ask-ai.js';

const PERSON = { je: 'je', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };
const SPOKEN = { je: 'je', tu: 'tu', il: 'il', nous: 'nous', vous: 'vous', ils: 'ils' };

function verbCard(v) {
  return h('section', { class: 'card' },
    h('h2', {}, `${v.inf} — ${v.vi}`),
    Object.entries(v.tenses).map(([tense, forms]) =>
      h('div', {},
        h('p', { class: 'muted' }, 'Thì ' + (TENSE_VI[tense] || tense)),
        h('div', { class: 'table-wrap' }, h('table', {}, h('tbody', {},
          Object.entries(forms).map(([p, form]) => h('tr', {},
            h('td', {}, PERSON[p]),
            h('td', {}, h('strong', {}, form)),
            h('td', {}, ttsAvailable() ? h('button', { type: 'button', onclick: () => speak(`${SPOKEN[p]} ${form}`) }, 'Nghe') : null))))))))
  );
}

export function renderVerbs(root, state) {
  const verbs = state.content ? state.content.items({ type: 'verbs' }) : [];
  root.replaceChildren(h('div', { class: 'content' },
    h('a', { href: '#/study' }, '← Học'),
    h('h1', {}, 'Bảng chia động từ'),
    verbs.flatMap((v) => [verbCard(v), askAiBox(() => verbPrompt(v), `Hỏi AI về động từ ${v.inf}`)]),
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/practice/verb' }, 'Luyện chia động từ'))));
}
