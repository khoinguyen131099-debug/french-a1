// Chia từ vựng và động từ theo nhóm trình độ (A1, A2…) để người học chọn nhóm cần học. Hàm thuần, không đụng DOM.

// Các trình độ có sẵn theo lộ trình. Nhóm chưa có mục nào vẫn hiện (báo "sắp có"); khi một từ hoặc động từ
// khai báo level thuộc nhóm đó thì tự được xếp vào, không cần sửa code.
export const LEVELS = ['A1', 'A2', 'B1', 'B2'];

// Các nhóm trình độ kèm số mục (có thể là 0), theo thứ tự lộ trình; level lạ ngoài danh sách xếp cuối theo A–Z.
export function levelGroups(items) {
  const count = new Map(LEVELS.map((l) => [l, 0]));
  for (const it of items) if (it.level) count.set(it.level, (count.get(it.level) || 0) + 1);
  const rank = (l) => (LEVELS.includes(l) ? LEVELS.indexOf(l) : LEVELS.length);
  return [...count].map(([level, n]) => ({ level, count: n }))
    .sort((a, b) => rank(a.level) - rank(b.level) || a.level.localeCompare(b.level));
}

// levels: Set hoặc mảng; rỗng/null = không lọc.
export function filterLevels(items, levels) {
  const set = new Set(levels || []);
  return set.size ? items.filter((it) => set.has(it.level)) : items;
}

// Bật/tắt một nhóm; luôn giữ lại ít nhất một nhóm đang chọn.
export function toggleLevel(selected, level) {
  const next = new Set(selected);
  if (next.has(level)) { if (next.size > 1) next.delete(level); } else next.add(level);
  return next;
}

// Nhớ nhóm đã chọn riêng cho từng loại ('vocab', 'verbs'); chỉ giữ nhóm còn tồn tại.
const key = (kind) => 'french-a1-level-' + kind;

export function loadLevels(storage, kind, available) {
  try {
    const raw = JSON.parse(storage.getItem(key(kind)));
    if (!Array.isArray(raw)) return null;
    const ok = raw.filter((l) => available.includes(l));
    return ok.length ? ok : null;
  } catch { return null; }
}

export function saveLevels(storage, kind, levels) {
  try { storage.setItem(key(kind), JSON.stringify([...levels])); return true; } catch { return false; }
}
