import { h } from '../ui/dom.js';
import { askAiBox } from './ask-ai.js';
import { grammarPrompt } from '../core/ask-ai.js';

function renderSection(s) {
  return h('section', { class: 'card' },
    h('h2', {}, s.h),
    (s.p || []).map((t) => h('p', {}, t)),
    s.table && h('div', { class: 'table-wrap' }, h('table', {},
      h('thead', {}, h('tr', {}, s.table.head.map((c) => h('th', {}, c)))),
      h('tbody', {}, s.table.rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, c))))))),
    s.examples && h('ul', { class: 'examples' }, s.examples.map((e) =>
      h('li', {}, h('strong', {}, e.fr), h('br'), h('span', { class: 'muted' }, e.vi)))));
}

export function renderGrammar(root, state, params) {
  const topics = state.content ? state.content.items({ type: 'grammar' }) : [];
  const topic = params[0] && topics.find((t) => t.id === params[0]);

  if (!topic) {
    root.replaceChildren(h('div', { class: 'content' },
      h('a', { href: '#/study' }, '← Học'),
      h('h1', {}, 'Ngữ pháp'),
      h('div', { class: 'grid' }, topics.map((t) =>
        h('a', { class: 'tile', href: '#/grammar/' + t.id },
          h('strong', {}, t.title_vi), h('span', { class: 'muted' }, t.title_fr))))));
    return;
  }
  root.replaceChildren(h('div', { class: 'content' },
    h('a', { href: '#/grammar' }, '← Ngữ pháp'),
    h('h1', {}, topic.title_vi),
    h('p', { class: 'muted' }, topic.title_fr),
    topic.sections.map(renderSection),
    topic.practice && h('div', { class: 'row' },
      h('a', { class: 'btn primary', href: '#/practice/' + topic.practice }, 'Luyện tập chủ đề này')),
    askAiBox(() => grammarPrompt(topic), 'Hỏi AI về chủ đề này')));
}
