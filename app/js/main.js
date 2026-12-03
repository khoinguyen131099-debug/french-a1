import { openDb, getDeviceId, setMeta, getMeta } from './core/db.js';
import { loadContent } from './core/content.js';
import { renderHome } from './views/home.js';
import { renderSettings } from './views/settings.js';

const routes = { '/': renderHome, '/settings': renderSettings };
const state = { content: null, contentError: null, dbError: null };
const view = document.getElementById('view');

async function render() {
  const path = location.hash.slice(1) || '/';
  const route = routes[path] ? path : '/';
  for (const a of document.querySelectorAll('.nav a')) {
    if (a.dataset.route === route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  try {
    await routes[route](view, state);
  } catch (err) {
    view.textContent = 'Có lỗi khi hiển thị: ' + err.message;
  }
  window.scrollTo(0, 0);
}

async function init() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  try {
    await openDb();
    await getDeviceId();
    if (!(await getMeta('createdAt'))) await setMeta('createdAt', Date.now());
    // Xin lưu bền vững (Safari có thể từ chối; Cài đặt hiển thị kết quả thật).
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (err) {
    state.dbError = err;
  }
  try {
    state.content = await loadContent();
  } catch (err) {
    state.contentError = err;
  }
  window.addEventListener('hashchange', render);
  render();
}

init();
