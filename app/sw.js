/* Service Worker: giữ toàn bộ app và nội dung để chạy offline.
   Chiến lược: trả bản đã lưu ngay, đồng thời cập nhật nền cho lần mở sau.
   Khi thêm file mới vào app, thêm vào SHELL. Khi đổi cấu trúc lớn, tăng VERSION. */
const VERSION = 'v33';
const CACHE = 'french-a1-' + VERSION;

// Máy chủ (ví dụ Cloudflare) có thể chuyển hướng /index.html về /. Trình duyệt không cho service worker trả lời
// một lần mở trang bằng phản hồi đã bị chuyển hướng (lỗi "Response served by service worker has redirections"),
// nên mọi phản hồi trước khi lưu hoặc trả về đều được dựng lại thành phản hồi thường.
async function clean(res) {
  if (!res || !res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

async function precache(cache, urls) {
  await Promise.all(urls.map(async (u) => {
    const res = await fetch(u, { cache: 'reload' });
    if (!res.ok) throw new Error('Không tải được ' + u + ' (' + res.status + ')');
    await cache.put(u, await clean(res));
  }));
}

const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/main.js',
  'js/ui/dom.js',
  'js/views/home.js',
  'js/views/settings.js',
  'js/views/study.js',
  'js/views/flashcards.js',
  'js/views/grammar.js',
  'js/views/verbs.js',
  'js/views/lessons.js',
  'js/core/lessons.js',
  'js/core/rich.js',
  'js/core/word-prompt.js',
  'js/ui/rich.js',
  'js/views/practice.js',
  'js/views/mistakes.js',
  'js/views/search.js',
  'js/views/search-preview.js',
  'js/views/retry.js',
  'js/views/review.js',
  'js/views/today.js',
  'js/core/review.js',
  'js/core/env.js',
  'js/core/db.js',
  'js/core/progress.js',
  'js/core/mistakes.js',
  'js/core/search.js',
  'js/core/grammar-lessons.js',
  'js/core/content.js',
  'js/core/backup-format.js',
  'js/core/backup.js',
  'js/core/grader.js',
  'js/core/exercises.js',
  'js/core/tts.js',
  'js/core/ask-ai.js',
  'js/core/verb-filter.js',
  'js/core/alpha.js',
  'js/core/tts-prefs.js',
  'js/views/ask-ai.js',
  'js/views/ai-chat.js',
  'js/core/ai-chat.js',
  'js/core/ai-store.js',
  'js/ui/markdown.js',
  'js/ui/menu.js',
  'content/manifest.json',
  'icons/icon-192.png',
  'icons/favicon.svg',
  'icons/favicon-32.png',
  'favicon.ico',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await precache(cache, SHELL);
    // Các gói nội dung được liệt kê trong manifest; lỗi ở đây làm cài đặt thất bại để thử lại sau.
    const res = await fetch('content/manifest.json', { cache: 'no-store' });
    const manifest = await res.json();
    await precache(cache, manifest.packs.map((p) => 'content/' + p.file));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('french-a1-') && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const isNav = req.mode === 'navigate';
    const key = isNav ? new URL('index.html', self.registration.scope).href : req;
    const cached = await cache.match(key);
    const network = fetch(isNav ? key : req)
      .then(clean)
      .then((res) => { if (res && res.ok) cache.put(key, res.clone()); return res; })
      .catch(() => null);
    if (cached) { event.waitUntil(network); return cached; }
    return (await network) || Response.error();
  })());
});
