import { test } from 'node:test';
import assert from 'node:assert/strict';
import { morePracticePrompt, AI_LINKS, generalPrompt, vocabPrompt, mistakePrompt, exercisePrompt, grammarPrompt, verbPrompt } from '../app/js/core/ask-ai.js';

test('liên kết AI: Gemini và ChatGPT, địa chỉ https', () => {
  assert.deepEqual(AI_LINKS.map((l) => l.id), ['gemini', 'chatgpt']);
  for (const l of AI_LINKS) assert.match(l.url, /^https:\/\//);
});

test('câu hỏi chung: nêu trình độ và yêu cầu trả lời bằng tiếng Việt', () => {
  assert.match(generalPrompt(), /A1–A2/);
  assert.match(generalPrompt(), /tiếng Việt/);
});

test('từ vựng: kèm từ (có mạo từ), nghĩa và ví dụ đang học', () => {
  const p = vocabPrompt({ fr: 'eau', vi: 'nước', example: { fr: "Voici l'eau.", vi: 'Đây là nước.' } }, "l'eau");
  for (const t of ["l'eau", 'nước', "Voici l'eau.", 'Đây là nước.']) assert.ok(p.includes(t), t);
  assert.ok(vocabPrompt({ fr: 'x', vi: 'y' }).includes('"x"')); // thiếu ví dụ/nhãn vẫn hợp lệ
});

test('câu làm sai: kèm câu hỏi, câu trả lời, đáp án và giải thích; bỏ qua trường rỗng', () => {
  const p = mistakePrompt({ prompt_vi: 'Điền mạo từ', text: '___ livre', given: 'la', expected: ['le', 'un'], explain: 'giống đực' });
  for (const t of ['Điền mạo từ', '___ livre', 'Tôi trả lời: la', 'le / un', 'giống đực']) assert.ok(p.includes(t), t);
  const q = mistakePrompt({ prompt_vi: 'P', expected: [] });
  assert.ok(!q.includes('Tôi trả lời') && !q.includes('Đáp án') && !q.includes('Giải thích của'));
  assert.doesNotThrow(() => mistakePrompt({}));
});

test('câu vừa làm: kèm lời nhắn của bộ chấm và câu người học gõ', () => {
  const p = exercisePrompt({ prompt_vi: 'Chia động từ', text: 'je ___', answers: ['suis'], explain: 'être' }, { message: 'sai ngôi' }, 'es');
  for (const t of ['Chia động từ', 'je ___', 'Tôi trả lời: es', 'suis', 'sai ngôi', 'être']) assert.ok(p.includes(t), t);
});

test('ngữ pháp và động từ: kèm tiêu đề, các phần và bảng chia đang học', () => {
  const g = grammarPrompt({ title_vi: 'Động từ être', title_fr: 'Le verbe être', sections: [{ h: 'Cách dùng' }, { h: 'Bảng chia' }] });
  for (const t of ['Động từ être', 'Le verbe être', 'Cách dùng; Bảng chia']) assert.ok(g.includes(t), t);
  const v = verbPrompt({ inf: 'être', vi: 'thì, là', tenses: { present: { je: 'suis', tu: 'es' } } });
  for (const t of ['être', 'thì, là', 'present: je suis, tu es']) assert.ok(v.includes(t), t);
});

test('luyện thêm: kèm chủ đề, nội dung bài, câu mẫu có đáp án và yêu cầu ra thêm đề', () => {
  const t = { title_vi: 'Động từ être', title_fr: 'Le verbe être', sections: [{ h: 'Bảng chia', p: ['être là thì'], table: { head: ['ngôi', 'chia'], rows: [['je', 'suis']] } }] };
  const p = morePracticePrompt(t, [{ prompt_vi: 'Chia être', text: 'je ___', answers: ['suis'], explain: 'je suis' }]);
  for (const x of ['Động từ être', 'Bảng chia', 'être là thì', 'je | suis', 'Chia être', 'Đáp án: suis', 'thêm 10 bài tập', 'phù hợp với trình độ của phần đang học']) assert.ok(p.includes(x), x);
  assert.ok(!p.includes('từ vựng A1'));
  assert.ok(morePracticePrompt({ ...t, level: 'A2' }, []).includes('(A2)'));
});
