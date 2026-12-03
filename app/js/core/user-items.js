// Lưu và đọc từ vựng/động từ người học tự thêm (kho "useritems" trong IndexedDB).
import { getAll, run, wrap } from './db.js';
import { validateUserItem } from './user-content.js';

export async function allUserItems() {
  const list = await getAll('useritems');
  return list.filter((it) => !validateUserItem(it)); // bỏ bản ghi hỏng thay vì làm hỏng cả app
}

export function saveUserItem(item) {
  const bad = validateUserItem(item);
  if (bad) return Promise.reject(new Error(bad));
  return run('useritems', 'readwrite', (st) => wrap(st.put(item)));
}

export function removeUserItem(id) {
  return run('useritems', 'readwrite', (st) => wrap(st.delete(id)));
}

// Nạp lại mục tự thêm vào nội dung đang dùng, để các tab thấy ngay.
export async function refreshUserContent(state) {
  if (!state.content) return;
  state.content.setUserItems(await allUserItems());
}
