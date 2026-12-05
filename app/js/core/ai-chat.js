// Hỏi AI trong ứng dụng: chat với Gemini hoặc ChatGPT bằng API key của chính người học (chuyển từ app so-tay-bac-si).
// NGOẠI LỆ MẠNG có chủ đích: chỉ gửi khi người học bấm Gửi; nội dung gửi = các tin trong khung chat.
// API key nằm trên máy (IndexedDB, kho "meta"), không đưa vào bản sao lưu và không gửi đi đâu ngoài nhà cung cấp đã chọn.

export const NCC = {
  gemini: { ten: 'Gemini', model: 'gemini-flash-latest' },
  openai: { ten: 'ChatGPT', model: 'gpt-4o-mini' },
};
// Mô hình đầu tiên (chế độ Tự động): mỗi key chờ chữ đầu tiên tối đa 3 giây; không phản hồi thì thử key kế tiếp,
// hết các key mà vẫn không phản hồi thì chuyển mô hình kế tiếp.
export const FIRST_WAIT_SEC = 3;
// Từ mô hình thứ hai trở đi (Tự động): mỗi key chờ 5 giây, cũng thử hết các key rồi mới xuống mô hình sau.
export const NEXT_WAIT_SEC = 5;
export const MUC_CTX = 7; // chỉ gửi kèm ~6 tin gần nhất để tiết kiệm token

export function systemPrompt(now = new Date()) {
  let ngay;
  try { ngay = now.toLocaleString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { ngay = now.toISOString(); }
  return `Bạn là gia sư tiếng Pháp cho người Việt đang học trình độ A1–A2. Bây giờ là ${ngay}. Luôn trả lời bằng tiếng Việt, đơn giản, ngắn gọn đủ ý; ví dụ tiếng Pháp phải kèm bản dịch tiếng Việt. Dùng từ vựng và cấu trúc phù hợp với trình độ học phần người học đang học. Có cấu trúc (gạch đầu dòng, bảng khi so sánh). Nói rõ khi không chắc, không bịa nghĩa hay quy tắc.`;
}

export const newState = () => ({ ncc: 'gemini', model: {}, key: {}, tay: {}, muc: {}, tim: {}, auto: {}, lastKey: {}, cool: {}, msgs: [], busy: false });

// Nhiều API key cho mỗi nhà cung cấp: lưu thành một chuỗi, mỗi key một dòng.
export const keysOf = (a, ncc) => String(a.key[ncc || a.ncc] || '').split('\n').map((x) => x.trim()).filter(Boolean);

// Các trường được lưu lên máy (không gồm tin nhắn).
export const savedFields = (a) => ({ ncc: a.ncc, key: { ...a.key }, model: { ...a.model }, tay: { ...a.tay }, muc: { ...a.muc } });
export function applySaved(a, x) {
  if (!x || typeof x !== 'object') return a;
  if (NCC[x.ncc]) a.ncc = x.ncc;
  for (const k of ['key', 'model', 'tay', 'muc']) if (x[k] && typeof x[k] === 'object') a[k] = { ...x[k] };
  return a;
}

// Nhập nhanh từ tệp .txt: mỗi dòng một API key. Bỏ dòng trống, dòng bắt đầu bằng # và các dòng có khoảng trắng hoặc quá ngắn.
// Trả về danh sách key mới (đã gộp với key đang có, không trùng) và số dòng đã bỏ qua. Không bao giờ trả lại nội dung dòng bị bỏ.
export const KEYFILE_MAX_BYTES = 64 * 1024;
export const KEYFILE_MAX_KEYS = 20;
export function parseKeyFile(text, existing = []) {
  const have = new Set(existing), out = [...existing];
  let added = 0, dup = 0, skipped = 0;
  for (const raw of String(text).replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const l = raw.trim();
    if (!l || l.startsWith('#')) continue;
    if (/\s/.test(l) || l.length < 8 || l.length > 256) { skipped++; continue; }
    if (have.has(l)) { dup++; continue; }
    if (out.length >= KEYFILE_MAX_KEYS) { skipped++; continue; }
    have.add(l); out.push(l); added++;
  }
  return { keys: out, added, dup, skipped };
}
export const maskKey = (k) => '…' + String(k).slice(-4);

export function errMsg(status, ncc) {
  const ten = (NCC[ncc] || NCC.gemini).ten;
  if (status === 400) return 'Yêu cầu không hợp lệ (kiểm tra tên mô hình).';
  if (status === 401 || status === 403) return 'API key không đúng hoặc chưa được cấp quyền.';
  if (status === 404) return 'Không tìm thấy mô hình này (kiểm tra tên mô hình).';
  if (status === 429) return 'Đã vượt hạn mức hoặc gửi quá nhanh. Thử lại sau.';
  if (status >= 500) return 'Máy chủ ' + ten + ' đang lỗi. Thử lại sau.';
  return 'Lỗi ' + status + ' từ ' + ten + '.';
}

// Đọc luồng SSE: gọi onData cho từng đối tượng JSON trong các dòng "data: ..."
export async function readSSE(res, onData) {
  const rd = res.body.getReader(), dec = new TextDecoder();
  let buf = '';
  const line1 = (raw) => {
    const line = raw.replace(/\r$/, '');
    if (!line.startsWith('data:')) return;
    const d = line.slice(5).trim();
    if (!d || d === '[DONE]') return;
    try { onData(JSON.parse(d)); } catch { /* dòng không phải JSON: bỏ qua */ }
  };
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let k;
    while ((k = buf.indexOf('\n')) >= 0) { line1(buf.slice(0, k)); buf = buf.slice(k + 1); }
  }
  line1(buf);
}

// Chọn tìm web (Gemini): Tự động chỉ khi câu hỏi nhờ tra cứu.
export const CAN_TIM = /tìm|link|liên kết|đường dẫn|video|youtube|nguồn|tài liệu|bài báo|mới nhất|cập nhật|hiện nay|website|trang web|202\d|sai rồi|nhầm|không đúng|đính chính/i;

// Giảm "suy nghĩ" để trả lời nhanh; trả null nếu mô hình không hỗ trợ.
export function thinkingConfig(model) {
  const m = /gemini-(\d+(?:\.\d+)?)/.exec(model); if (!m) return null;
  const v = parseFloat(m[1]);
  if (v >= 3) return { thinkingLevel: 'low' };
  if (v >= 2.5 && /flash/.test(model) && !/lite/.test(model)) return { thinkingBudget: 0 };
  return null;
}

// Gọi một (key, mô hình). onChunk(text) nhận từng đoạn chữ khi AI đang viết. Trả về toàn bộ câu trả lời.
export async function callOnce(a, hist, model, onChunk, key, env = {}) {
  const ncc = a.ncc, ten = NCC[ncc].ten;
  const toast = env.toast || (() => {});
  const fetchFn = env.fetch || globalThis.fetch.bind(globalThis);
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 180000);
  a.ctrl = ctrl;
  let out = '', tk = null, web = false, nguon = [], idleT = 0, idleHit = false, got = false, ly = ''; // ly: lý do Google ghi khi không trả nội dung
  const giay = () => (got ? (a.web ? 75 : 40) : (env.wait && !a.web ? env.wait : (a.web ? 45 : 15)));
  // không nhận được dữ liệu nào trong một lúc thì coi là mô hình đang kẹt: ngắt để chuyển mô hình khác
  const reset = () => { clearTimeout(idleT); idleT = setTimeout(() => { idleHit = true; ctrl.abort(); }, giay() * 1000); };
  const retry = () => { clearTimeout(to); return callOnce(a, hist, model, onChunk, key, env); };
  try {
    let url, headers, body;
    if (ncc === 'gemini') {
      url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':streamGenerateContent?alt=sse';
      headers = { 'Content-Type': 'application/json', 'x-goog-api-key': key };
      body = { systemInstruction: { parts: [{ text: systemPrompt() }] }, contents: hist.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })) };
      tk = !a.tay[ncc] && !(a.khongTk || {})[model] ? thinkingConfig(model) : null;
      if (tk) body.generationConfig = { thinkingConfig: tk };
      web = !!a.web && !a.khongWeb && !((a.webNghiDen || 0) > Date.now());
      if (web) body.tools = [{ google_search: {} }];
    } else {
      url = 'https://api.openai.com/v1/chat/completions';
      headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key };
      body = { model, stream: true, messages: [{ role: 'system', content: systemPrompt() }].concat(hist.map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }))) };
    }
    reset();
    const r = await fetchFn(url, { method: 'POST', headers, body: JSON.stringify(body), signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) {
      let code = '', raw = '', detail = '', quota = '';
      try {
        const ej = await r.json();
        raw = JSON.stringify(ej).toLowerCase().slice(0, 4000);
        quota = (/"quotaid":\s*"([^"]+)"/.exec(raw) || [])[1] || '';
        code = String((ej.error && (ej.error.code || ej.error.type || ej.error.status)) || '');
        detail = String((ej.error && ej.error.message) || '').replace(/\s+/g, ' ').slice(0, 220);
      } catch { /* không có JSON */ }
      if (web && r.status === 429 && /ground|search/.test(raw)) { // hết hạn mức RIÊNG của công cụ tìm kiếm: tắt tìm web một lúc, hỏi lại không kèm
        a.webNghiDen = Date.now() + 30 * 60000; toast('Hết hạn mức tìm web của Google, tạm tắt tìm web 30 phút.');
        return retry();
      }
      if (web && r.status === 400 && /google_search|tool/.test(raw)) { a.khongWeb = true; return retry(); }
      if (tk && r.status === 400 && /thinking/.test(raw)) { (a.khongTk || (a.khongTk = {}))[model] = true; return retry(); }
      const keyLoi = r.status === 401 || (r.status === 400 && /api_key_invalid|api key not valid|invalid_api_key/.test(raw));
      const msg = keyLoi ? 'API key không hợp lệ (kiểm tra lại đã dán đủ và đúng chưa).'
        : code === 'insufficient_quota' ? 'Tài khoản ' + ten + ' đã hết hạn mức hoặc chưa có credit (insufficient_quota). Gói miễn phí thường không dùng được API ChatGPT: cần nạp credit, hoặc dùng Gemini.'
        : errMsg(r.status, ncc) + (detail ? ' (' + detail + ')' : '');
      throw Object.assign(new Error(msg), { status: r.status, code, raw, detail, quota, keyLoi });
    }
    const them = (t) => { if (t) got = true; reset(); if (t) { out += t; if (onChunk) onChunk(t); } };
    const textOf = (j) => (ncc === 'gemini'
      ? ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((p) => p.text || '').join('')
      : ((((j.choices || [])[0] || {}).delta || (j.choices || [])[0] || {}).content) || (((j.choices || [])[0] || {}).message || {}).content || '');
    if (r.body && r.body.getReader) {
      await readSSE(r, (j) => {
        if (ncc === 'gemini') {
          const c0 = (j.candidates || [])[0] || {};
          if ((j.promptFeedback || {}).blockReason) ly = 'bị chặn: ' + j.promptFeedback.blockReason; else if (c0.finishReason && c0.finishReason !== 'STOP') ly = c0.finishReason;
          const gc = (c0.groundingMetadata || {}).groundingChunks; if (gc && gc.length) nguon = gc;
        }
        them(textOf(j));
      });
    } else {
      them(textOf(await r.json()));
    }
    if (out.trim() && nguon.length) { // có tìm web: nối danh sách nguồn thật (link https do Google trả về)
      const thay = new Set(), ds = [];
      nguon.forEach((c) => {
        const w = (c && c.web) || {};
        if (typeof w.uri === 'string' && /^https:\/\/[^\s()]+$/.test(w.uri) && !thay.has(w.uri)) { thay.add(w.uri); ds.push('- [' + String(w.title || w.uri).replace(/[[\]\n]/g, ' ').slice(0, 120) + '](' + w.uri + ')'); }
      });
      if (ds.length) them('\n\n**Nguồn tìm kiếm:**\n' + ds.slice(0, 8).join('\n'));
    }
    if (!out.trim()) throw Object.assign(new Error('Mô hình ' + model + ' không trả về nội dung' + (ly ? ' (' + ly + ')' : '') + '.'), { rong: true, ly }); // thử mô hình kế tiếp thay vì dừng
    return out.trim();
  } catch (e) {
    if (e.name === 'AbortError') {
      if (a.dung) throw Object.assign(new Error('Đã dừng.'), { dung: true });
      if (idleHit) {
        if (out.trim()) throw Object.assign(new Error('Kết nối bị treo giữa chừng.'), { mang: true, out });
        throw Object.assign(new Error('Mô hình ' + model + ' không phản hồi (quá ' + giay() + ' giây).'), { status: 504, treo: true });
      }
      throw new Error('Quá thời gian chờ (180 giây).');
    }
    if (e instanceof TypeError) {
      const off = typeof navigator !== 'undefined' && navigator.onLine === false;
      throw Object.assign(new Error(off ? 'Thiết bị đang offline.' : 'Không kết nối được tới ' + ten + ' (kết nối bị ngắt hoặc máy chủ không trả lời). Thử lại.'), { mang: true, out });
    }
    throw e;
  } finally { clearTimeout(to); clearTimeout(idleT); }
}

// Tải danh sách mô hình từ nhà cung cấp (chỉ gửi API key).
export async function listModels(a, keyOv, env = {}) {
  const fetchFn = env.fetch || globalThis.fetch.bind(globalThis);
  const ncc = a.ncc, key = (keyOv || keysOf(a, ncc)[0] || '').trim();
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 30000);
  try {
    const url = ncc === 'gemini' ? 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000' : 'https://api.openai.com/v1/models';
    const headers = ncc === 'gemini' ? { 'x-goog-api-key': key } : { Authorization: 'Bearer ' + key };
    const r = await fetchFn(url, { headers, signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error(errMsg(r.status, ncc));
    const j = await r.json();
    let ids, kot = [];
    if (ncc === 'gemini') {
      const ms = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'));
      const id = (m) => String(m.name || '').replace(/^models\//, '');
      ids = ms.map(id);
      kot = ms.filter((m) => /preview|experimental|\bbeta\b|thử nghiệm/i.test(`${m.displayName || ''} ${m.description || ''} ${m.version || ''}`)).map(id);
    } else {
      ids = (j.data || []).map((m) => String(m.id || '')).filter((id) => /^(gpt|chatgpt|o\d)/.test(id) && !/embed|tts|whisper|dall|image|audio|realtime|transcribe|moderation|search|instruct/.test(id));
    }
    ids = Array.from(new Set(ids.filter(Boolean))).sort().reverse();
    if (!ids.length) throw new Error('Không có mô hình nào phù hợp.');
    (a.chuaOnDinh || (a.chuaOnDinh = {}))[ncc] = kot;
    return ids;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Quá thời gian chờ.');
    if (e instanceof TypeError) throw Object.assign(new Error(typeof navigator !== 'undefined' && navigator.onLine === false ? 'Thiết bị đang offline.' : 'Không kết nối được. Kiểm tra mạng.'), { mang: true });
    throw e;
  } finally { clearTimeout(to); }
}

// Chế độ TỰ ĐỘNG: ưu tiên bản Flash mới nhất, rồi Flash-Lite, rồi các bản cũ hơn (ChatGPT: mini, nano, bản thường).
export function rankModels(ncc, ids, a = {}) {
  const kot = (a.chuaOnDinh || {})[ncc] || [], dem = a.loiDem || {};
  const sach = ids.filter((i) => !kot.includes(i));
  if (sach.length) ids = sach; // bỏ bản preview/beta nếu còn bản chính thức
  const ver = (id) => (id.match(/\d+(\.\d+)?/g) || ['0']).map(parseFloat);
  const cmp = (x, y) => { const p = ver(x), q = ver(y); for (let i = 0; i < Math.max(p.length, q.length); i++) { const d = (q[i] || 0) - (p[i] || 0); if (d) return d; } return 0; };
  const loai = /image|tts|live|audio|embed|thinking|preview|exp|vision|robotics|computer|dall|whisper|transcribe|realtime|search|moderation/;
  let nhom;
  if (ncc === 'gemini') {
    const f = ids.filter((i) => /flash/.test(i) && !loai.test(i));
    nhom = [f.filter((i) => !/lite/.test(i)), f.filter((i) => /lite/.test(i))];
  } else {
    const g = ids.filter((i) => /^gpt-[\d.]+o?(-mini|-nano)?$/.test(i));
    nhom = [g.filter((i) => /mini/.test(i)), g.filter((i) => /nano/.test(i)), g.filter((i) => !/mini|nano/.test(i))];
  }
  const lon = [].concat(...nhom.map((g) => g.sort(cmp)));
  const hong = (m) => ((dem[ncc + '|' + m] || 0) >= 2 ? 1 : 0); // hay lỗi máy chủ/mạng trong phiên: đẩy xuống cuối
  return lon.filter((m) => !hong(m)).concat(lon.filter(hong));
}

async function listModelsAny(a, keys, env) {
  let loi = null;
  for (const k of keys) { try { return await listModels(a, k, env); } catch (e) { loi = e; } }
  throw loi || new Error('Không tải được danh sách mô hình.');
}
export const loadModels = listModelsAny;

export function classify(e) {
  if (e.rong) return 'tai'; // mô hình trả về rỗng: coi như mô hình đó đang lỗi, sang mô hình kế
  if (e.mang) return 'mang';
  if (e.keyLoi) return 'key';
  if (e.code === 'insufficient_quota') return 'key-het';
  if (e.status === 429) return 'het';
  if (e.status === 404 || e.status === 403) return 'model';
  if (e.status >= 500 && e.status < 600) return 'tai';
  return 'khac';
}
export function loaiHan(x) {
  const q = (x.quota || '') + ' ' + (x.raw || ''), t = [];
  if (/perday|per_day/.test(q)) t.push('theo ngày'); else if (/perminute|per_minute/.test(q)) t.push('theo phút');
  if (/inputtoken|tokens/.test(q)) t.push('token'); else if (/request/.test(q)) t.push('số lượt gọi');
  if (/ground|search/.test(q)) t.push('tìm web');
  return t.length ? ' (' + t.join(', ') + ')' : '';
}
// Ghi nhận từng lần gọi theo (key, mô hình) để hiện trong "Chi tiết" của khung cài đặt (chỉ ở bộ nhớ, không lưu).
const LY_DO = { key: 'API key không hợp lệ', 'key-het': 'key hết hạn mức', model: 'không dùng được mô hình này', tai: 'máy chủ quá tải', mang: 'mất kết nối' };
export function ghi(a, ncc, i, m, kq, e) {
  const t = a.info || (a.info = {}), k = ncc + '|' + i + '|' + m, r = t[k] || (t[k] = { ok: 0, het: 0, loi: 0 });
  if (kq === 'ok') { r.ok++; r.lastOk = Date.now(); return; }
  if (kq === 'het') { r.het++; r.why = 'hết hạn mức' + loaiHan(e); } else { r.loi++; r.why = e && e.rong ? 'không trả nội dung' + (e.ly ? ' (' + e.ly + ')' : '') : LY_DO[kq] || 'lỗi'; }
  r.t = Date.now();
}
export function restMs(e, loai) {
  if (loai === 'key' || loai === 'key-het') return 30 * 60000;
  if (loai === 'model') return 15 * 60000;
  if (loai === 'tai') return 60000;
  if (loai === 'mang') return 30000;
  const raw = e.raw || '';
  if (/perday|per_day|daily/.test(raw)) return 30 * 60000;
  const m = /"retrydelay":\s*"(\d+(?:\.\d+)?)s"/.exec(raw);
  const sec = m ? parseFloat(m[1]) : 60;
  return Math.min(10 * 60000, Math.max(15000, (sec + 1) * 1000));
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// Thử lần lượt các key rồi tới mô hình kế tiếp. Với mỗi mô hình: key 1 -> key 2 -> ...; hết hạn mức mọi key thì sang mô hình sau.
// Tổ hợp (key, mô hình) vừa báo hết hạn mức được "nghỉ" một lúc để lần hỏi sau không phải thử lại từ đầu.
export async function askAll(a, hist, onChunk, env = {}) {
  const toast = env.toast || (() => {});
  const ncc = a.ncc, keys = keysOf(a, ncc), tay = !!a.tay[ncc];
  if (!keys.length) throw new Error('Chưa nhập API key của ' + NCC[ncc].ten + '.');
  let models;
  if (tay) models = [(a.model[ncc] || NCC[ncc].model).trim()];
  else {
    let ids = (a.ds || {})[ncc];
    if (!ids) {
      try { ids = await listModelsAny(a, keys, env); } catch (e) {
        if (!e.mang || (typeof navigator !== 'undefined' && navigator.onLine === false)) throw e;
        await sleep(800); ids = await listModelsAny(a, keys, env); // lỗi mạng thoáng qua: thử lại một lần
      }
      (a.ds || (a.ds = {}))[ncc] = ids;
    }
    models = rankModels(ncc, ids, a);
    if (!models.length) throw new Error('Không tìm thấy mô hình phù hợp trong tài khoản. Chọn tay và nhập tên mô hình.');
    if (ncc === 'gemini') { const lite = models.filter((m) => /lite/.test(m)), chinh = models.filter((m) => !/lite/.test(m)); models = (chinh.length > 1 ? chinh.slice(1, 6) : chinh).concat(lite.slice(0, 3)); } // bỏ bản mới nhất (hạn mức thấp) nếu còn bản khác else models = models.slice(0, 7);
  }
  // Mô hình vừa trả lời được (trong 10 phút) thì thử trước.
  if (!tay) { const lan = a.auto[ncc]; if (lan && models.includes(lan) && Date.now() - (a.autoT || 0) < 600000) models = [lan].concat(models.filter((x) => x !== lan)); }
  const thuTu = keys.map((_, i) => i), nhatKy = [], now = () => Date.now(), nghi = (id) => (a.cool[id] || 0) > now();
  async function luot(boQua) {
    let loi = null, dem = 0;
    for (const m of models) {
      const idM = ncc + '|*|' + m;
      if (!boQua && nghi(idM)) continue;
      for (const i of thuTu) {
        const id = ncc + '|' + i + '|' + m, idKey = ncc + '|' + i + '|*';
        if (!boQua && (nghi(id) || nghi(idKey))) continue;
        dem++;
        a.thu = { model: m, key: i }; if (a.onTry) a.onTry();
        const waitM = m === models[0] ? (a.firstWaitSec ?? FIRST_WAIT_SEC) : (a.nextWaitSec ?? NEXT_WAIT_SEC);
        const envM = !tay && models.length > 1 ? { ...env, wait: waitM } : env; // chế độ Tự động: mỗi key chờ ngắn
        try {
          let out;
          try { out = await callOnce(a, hist, m, onChunk, keys[i], envM); } catch (e0) { // lỗi mạng thoáng qua khi chưa nhận chữ nào: thử lại ngay một lần
            if (!e0.mang || (e0.out || '').trim() || a.dung || (typeof navigator !== 'undefined' && navigator.onLine === false)) throw e0;
            await sleep(800); out = await callOnce(a, hist, m, onChunk, keys[i], envM);
          }
          const doi = a.lastKey[ncc] !== undefined && a.lastKey[ncc] !== i && keys.length > 1;
          ghi(a, ncc, i, m, 'ok'); a.lastKey[ncc] = i; if (!tay) { a.auto[ncc] = m; a.autoT = Date.now(); }
          if (!tay && ncc === 'gemini' && /lite/.test(m) && models.some((x) => !/lite/.test(x))) toast('Đang dùng bản Flash-Lite (Flash hết hạn mức): câu trả lời có thể kém chính xác hơn.');
          (a.loiDem || (a.loiDem = {}))[ncc + '|' + m] = 0;
          if (doi) toast('Đã chuyển sang API key ' + (i + 1) + '/' + keys.length);
          return { out };
        } catch (e) {
          loi = e; const lo = classify(e);
          if (lo === 'khac') throw e;
          nhatKy.push({ m, i, e, lo }); ghi(a, ncc, i, m, lo, e);
          if (e.status === 404 && a.ds && a.ds[ncc]) a.ds[ncc] = a.ds[ncc].filter((x) => x !== m);
          if (lo === 'tai' || lo === 'mang') { const d = a.loiDem || (a.loiDem = {}); d[ncc + '|' + m] = (d[ncc + '|' + m] || 0) + 1; }
          if (lo === 'mang') {
            if (a.dung || (typeof navigator !== 'undefined' && navigator.onLine === false)) throw e;
            if ((e.out || '').trim()) { // đã nhận một phần rồi mới bị ngắt: giữ phần đã có, không hỏi lại (tránh lặp chữ)
              const gc = '\n\n_(Kết nối bị ngắt giữa chừng, câu trả lời có thể chưa đầy đủ. Hãy hỏi lại nếu cần.)_';
              if (onChunk) onChunk(gc);
              return { out: e.out.trim() + gc };
            }
            a.cool[idM] = now() + restMs(e, lo); break;
          }
          if (lo === 'tai' && e.treo && envM.wait && i < thuTu.length - 1) { a.cool[id] = now() + restMs(e, lo); continue; } // treo ở key này: thử key kế tiếp (mỗi key chờ ngắn)
          if (lo === 'tai') { a.cool[idM] = now() + restMs(e, lo); break; }
          a.cool[lo === 'key' || lo === 'key-het' ? idKey : id] = now() + restMs(e, lo);
        }
      }
    }
    return { loi, dem };
  }
  let r = await luot(false);
  if (r.out !== undefined) return r.out;
  if (!r.dem) { // tất cả đang "nghỉ": không gọi lại (tránh đốt thêm hạn mức), trừ khi người học bấm "Thử lại ngay"
    if (!a.chiThu) {
      let soon = Infinity;
      for (const m of models) for (const i of thuTu) { const t = Math.max(a.cool[ncc + '|' + i + '|' + m] || 0, a.cool[ncc + '|' + i + '|*'] || 0, a.cool[ncc + '|*|' + m] || 0); if (t > now() && t < soon) soon = t; }
      const giay = soon === Infinity ? 60 : Math.max(5, Math.round((soon - now()) / 1000));
      throw Object.assign(new Error('Các mô hình/API key đang tạm nghỉ vì vừa hết hạn mức hoặc lỗi. Thử lại sau khoảng ' + (giay >= 90 ? Math.round(giay / 60) + ' phút' : giay + ' giây') + ', hoặc bấm "Thử lại ngay".'), { status: 429, nghi: true });
    }
    r = await luot(true); if (r.out !== undefined) return r.out;
  }
  const e = r.loi;
  const nhan = (x) => (x.keyLoi ? 'API key không hợp lệ' : x.status === 429 || x.code === 'insufficient_quota' ? 'hết hạn mức' + loaiHan(x) : x.rong ? 'không trả nội dung' + (x.ly ? ' (' + x.ly + ')' : '') : x.status === 404 ? 'không tìm thấy mô hình' : x.status >= 500 ? 'máy chủ lỗi' : x.mang ? 'lỗi mạng' : 'lỗi ' + (x.status || ''));
  const duy = [], thay = new Set();
  for (const t of nhatKy) { const k = t.m + '|' + nhan(t.e); if (!thay.has(k)) { thay.add(k); duy.push('• ' + t.m + ': ' + nhan(t.e)); } }
  if (!e || !nhatKy.length) throw e;
  if (keys.length > 1 && nhatKy.every((t) => t.e.status === 429 || t.e.keyLoi)) throw Object.assign(new Error('Tất cả ' + keys.length + ' API key đều không dùng được lúc này (hết hạn mức hoặc không hợp lệ). Đợi một lúc, hoặc thêm API key khác.'), { status: e.status });
  if (duy.length > 1) throw Object.assign(new Error('Các mô hình đã thử đều không trả lời được:\n' + duy.join('\n') + '\nHãy thử lại sau ít phút hoặc thêm API key khác.'), { status: e.status });
  throw e;
}
