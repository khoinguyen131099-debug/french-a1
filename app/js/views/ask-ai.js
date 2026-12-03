// Khung "Hỏi AI": nút sao chép câu hỏi soạn sẵn (kèm nội dung đang học) và hai liên kết mở Gemini / ChatGPT trong tab mới.
import { h } from '../ui/dom.js';
import { AI_LINKS, copyText } from '../core/ask-ai.js';

export function askAiBox(getPrompt, title = 'Hỏi AI để tìm hiểu thêm', intro = 'Mở Gemini hoặc ChatGPT bằng tài khoản của bạn (cần mạng). Ứng dụng không tự gửi dữ liệu nào.', testid = 'ask-ai') {
  const status = h('p', { class: 'muted', 'aria-live': 'polite', 'data-testid': testid + '-status' });
  const copy = h('button', {
    type: 'button', 'data-testid': testid + '-copy',
    onclick: async () => {
      const ok = await copyText(getPrompt());
      status.textContent = ok ? 'Đã sao chép câu hỏi. Dán vào Gemini hoặc ChatGPT.' : 'Không sao chép được. Hãy tự gõ câu hỏi.';
    },
  }, 'Sao chép câu hỏi');
  return h('section', { class: 'card', 'data-testid': testid },
    h('h2', {}, title),
    h('p', { class: 'muted' }, intro),
    h('div', { class: 'row' }, copy,
      AI_LINKS.map((l) => h('a', { class: 'btn', href: l.url, target: '_blank', rel: 'noopener noreferrer', 'data-ai': l.id }, 'Mở ' + l.label))),
    status);
}
