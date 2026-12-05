// Lưu cài đặt Hỏi AI (nhà cung cấp, API key, mô hình) trên máy, trong kho "meta" của IndexedDB.
// Kho "meta" không nằm trong bản sao lưu, nên API key không bị xuất ra file.
import { getMeta, setMeta } from './db.js';
import { applySaved, savedFields } from './ai-chat.js';

const KEY = 'ai-settings';
export async function loadAiSettings(a) {
  try { applySaved(a, await getMeta(KEY)); } catch { /* chưa có IndexedDB: dùng tạm trong phiên */ }
  return a;
}
export async function saveAiSettings(a) {
  try { await setMeta(KEY, savedFields(a)); return true; } catch { return false; }
}
