// Nội dung học (từ vựng, ngữ pháp...) nằm trong content/ dưới dạng JSON chỉ đọc.
// content/manifest.json liệt kê các gói; mỗi gói có cấp độ (A1, A2, sau này B1, B2) và loại.
// Mỗi mục có thể có "level" riêng; không có thì dùng level của gói (manifest).
// Mỗi mục có "id" cố định và không bao giờ đổi, vì tiến độ cá nhân tham chiếu tới id này.
async function getJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error('Không tải được ' + path + ' (' + res.status + ')');
  return res.json();
}

export async function loadContent() {
  const manifest = await getJson('content/manifest.json');
  const packs = [];
  const seen = new Set();
  for (const meta of manifest.packs) {
    const data = await getJson('content/' + meta.file);
    const items = Array.isArray(data.items) ? data.items : [];
    for (const it of items) {
      if (!it.id || seen.has(it.id)) throw new Error('Mã nội dung trống hoặc trùng: ' + (it.id || '(trống)') + ' trong ' + meta.file);
      seen.add(it.id);
    }
    packs.push({ ...meta, items: items.map((it) => ({ ...it, level: it.level || meta.level })) });
  }
  return {
    version: manifest.contentVersion,
    packs,
    items(filter = {}) {
      return packs
        .filter((p) => (!filter.level || p.level === filter.level) && (!filter.type || p.type === filter.type))
        .flatMap((p) => p.items);
    },
  };
}
