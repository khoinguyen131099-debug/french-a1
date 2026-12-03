// Định dạng sao lưu JSON: tạo, kiểm tra và gộp. Toàn bộ là hàm thuần, không đụng IndexedDB,
// nên kiểm thử được bằng Node và dùng chung với app.
export const APP_ID = 'french-a1';
export const FORMAT = 1;
export const MAX_BYTES = 5 * 1024 * 1024;
export const MAX_RECORDS = 50000;
const FUTURE_SLACK_MS = 7 * 86400000; // chặn dấu thời gian "ở tương lai" làm bản ghi thắng mãi mãi

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function buildBackupText({ progress, deviceId, now = Date.now() }) {
  const data = { progress: [...progress].sort((a, b) => (a.itemId < b.itemId ? -1 : 1)) };
  const backup = {
    app: APP_ID,
    format: FORMAT,
    exportedAt: new Date(now).toISOString(),
    deviceId: deviceId || null,
    counts: { progress: data.progress.length },
    checksum: await sha256(JSON.stringify(data)),
    data,
  };
  return JSON.stringify(backup, null, 1);
}

const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export function validateRecord(r, now) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return 'không phải đối tượng';
  if (typeof r.itemId !== 'string' || !/^[\w.:-]{1,200}$/.test(r.itemId)) return 'itemId không hợp lệ';
  if (!isInt(r.box, 0, 5)) return 'box phải là số nguyên 0–5';
  if (!isInt(r.correct, 0, 1e6)) return 'correct không hợp lệ';
  if (!isInt(r.wrong, 0, 1e6)) return 'wrong không hợp lệ';
  if (r.lastSeen !== null && !(Number.isFinite(r.lastSeen) && r.lastSeen > 0)) return 'lastSeen không hợp lệ';
  if (!(Number.isFinite(r.updatedAt) && r.updatedAt > 0)) return 'updatedAt không hợp lệ';
  if (r.updatedAt > now + FUTURE_SLACK_MS) return 'updatedAt ở tương lai quá xa';
  return null;
}

// Trả về { ok: true, backup } hoặc { ok: false, errors: [...] }. Chỉ cần MỘT lỗi là từ chối cả file.
export async function parseBackup(text, now = Date.now()) {
  const fail = (...errors) => ({ ok: false, errors });
  if (typeof text !== 'string' || !text.trim()) return fail('File trống.');
  if (text.length > MAX_BYTES) return fail('File quá lớn (tối đa 5 MB).');
  let obj;
  try { obj = JSON.parse(text); } catch { return fail('Không phải JSON hợp lệ (file có thể bị hỏng hoặc cắt dở).'); }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return fail('Nội dung file không đúng cấu trúc.');
  if (obj.app !== APP_ID) return fail('Đây không phải file sao lưu của ứng dụng này.');
  if (!Number.isInteger(obj.format)) return fail('Thiếu số phiên bản định dạng.');
  if (obj.format > FORMAT) return fail('File được tạo bởi phiên bản app mới hơn. Hãy cập nhật app trước khi nhập.');
  if (!obj.data || !Array.isArray(obj.data.progress)) return fail('Thiếu phần dữ liệu tiến độ.');
  const list = obj.data.progress;
  if (list.length > MAX_RECORDS) return fail('Quá nhiều bản ghi.');

  const errors = [];
  const seen = new Set();
  list.forEach((r, i) => {
    const e = validateRecord(r, now);
    if (e) errors.push(`Bản ghi #${i + 1}: ${e}`);
    else if (seen.has(r.itemId)) errors.push(`Bản ghi #${i + 1}: trùng itemId ${r.itemId}`);
    else seen.add(r.itemId);
  });
  if (errors.length) return { ok: false, errors: errors.slice(0, 5).concat(errors.length > 5 ? [`…và ${errors.length - 5} lỗi nữa`] : []) };

  if (obj.checksum !== undefined) {
    const actual = await sha256(JSON.stringify(obj.data));
    if (actual !== obj.checksum) return fail('Mã kiểm tra không khớp: file đã bị sửa hoặc hỏng.');
  }
  // Chỉ giữ các trường đã biết.
  const progress = list.map((r) => ({
    itemId: r.itemId, box: r.box, correct: r.correct, wrong: r.wrong, lastSeen: r.lastSeen, updatedAt: r.updatedAt,
  }));
  return { ok: true, backup: { ...obj, data: { progress } } };
}

// Gộp: không bao giờ xóa. Cùng itemId thì bản có updatedAt mới hơn thắng; bằng nhau thì giữ bản hiện tại.
export function mergeProgress(current, incoming) {
  const map = new Map(current.map((r) => [r.itemId, r]));
  const stats = { added: 0, updated: 0, kept: 0 };
  for (const r of incoming) {
    const cur = map.get(r.itemId);
    if (!cur) { map.set(r.itemId, r); stats.added++; }
    else if (r.updatedAt > cur.updatedAt) { map.set(r.itemId, r); stats.updated++; }
    else stats.kept++;
  }
  return { result: [...map.values()], stats };
}
