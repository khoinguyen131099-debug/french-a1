// Sinh bài tập từ nội dung. Thêm từ vựng hoặc động từ mới vào content/ là có thêm bài tập,
// không cần viết bài thủ công. Câu hỏi tự soạn (dịch câu) nằm trong content/a1/exercises.json.
const GENDER_VI = { m: 'giống đực', f: 'giống cái' };
const PERSON_LABEL = { je: 'je', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };
const PERSON_PRONOUNS = { je: ['je'], tu: ['tu'], il: ['il', 'elle', 'on'], nous: ['nous'], vous: ['vous'], ils: ['ils', 'elles'] };
export const TENSE_VI = { present: 'hiện tại' };

export function withArticle(article, word) {
  return article.endsWith("'") ? article + word : article + ' ' + word;
}

function withPronoun(pronoun, form) {
  return pronoun === 'je' && /^[aeiouhàâéèêëîïôùû]/i.test(form) ? "j'" + form : pronoun + ' ' + form;
}

export function nounsOf(vocab) {
  return vocab.filter((v) => v.pos === 'n' && (v.gender === 'm' || v.gender === 'f'));
}

function definiteWhy(v, wrongArticle) {
  if (v.elision) return `"${v.fr}" bắt đầu bằng nguyên âm hoặc h câm, nên le/la rút gọn thành l'.`;
  if (wrongArticle === "l'") return `l' chỉ dùng trước nguyên âm hoặc h câm. "${v.fr}" bắt đầu bằng phụ âm nên dùng ${v.article}.`;
  return `"${v.fr}" là danh từ ${GENDER_VI[v.gender]} nên dùng ${v.article}, không dùng ${wrongArticle}.`;
}

export function articleExercises(vocab) {
  const out = [];
  for (const v of nounsOf(vocab)) {
    const definite = v.elision ? "l'" : v.article;
    const indefinite = v.gender === 'm' ? 'un' : 'une';

    const wrongDef = {};
    for (const a of ['le', 'la', "l'"]) if (a !== definite) wrongDef[a] = { kind: 'grammar', why: definiteWhy(v, a) };
    for (const a of ['un', 'une', 'les', 'des']) wrongDef[a] = { kind: 'grammar', why: "Đây không phải mạo từ xác định. Câu này cần le, la hoặc l'." };
    out.push({
      id: `${v.id}.def`, kind: 'fill', topic: 'articles', level: v.level,
      prompt_vi: "Điền mạo từ xác định (le / la / l')", text: `___ ${v.fr}`, hint_vi: v.vi,
      answers: [definite], wrong: wrongDef,
      explain: `${withArticle(definite, v.fr)}: ${v.vi}, ${GENDER_VI[v.gender]}.`,
      speak: withArticle(definite, v.fr),
    });

    const wrongIndef = {};
    const other = indefinite === 'un' ? 'une' : 'un';
    wrongIndef[other] = { kind: 'grammar', why: `"${v.fr}" là danh từ ${GENDER_VI[v.gender]}, nên dùng ${indefinite}.` };
    for (const a of ['le', 'la', "l'", 'les', 'des']) wrongIndef[a] = { kind: 'grammar', why: 'Đây là mạo từ xác định hoặc số nhiều. Câu này cần un hoặc une.' };
    out.push({
      id: `${v.id}.indef`, kind: 'fill', topic: 'articles', level: v.level,
      prompt_vi: 'Điền mạo từ không xác định (un / une)', text: `___ ${v.fr}`, hint_vi: v.vi,
      answers: [indefinite], wrong: wrongIndef,
      explain: `${indefinite} ${v.fr}: ${v.vi}, ${GENDER_VI[v.gender]}.`,
      speak: `${indefinite} ${v.fr}`,
    });
  }
  return out;
}

export function verbExercises(verbs, tense = 'present') {
  const out = [];
  for (const v of verbs) {
    const forms = v.tenses && v.tenses[tense];
    if (!forms) continue;
    const people = Object.keys(forms);
    for (const p of people) {
      const form = forms[p];
      const wrong = {};
      for (const q of people) {
        if (forms[q] !== form) {
          wrong[forms[q]] = { kind: 'conjugation', why: `"${forms[q]}" là dạng của ${PERSON_LABEL[q]}. Với ${PERSON_LABEL[p]} phải dùng "${form}".` };
        }
      }
      const spoken = withPronoun(PERSON_PRONOUNS[p][0], form);
      out.push({
        id: `${v.id}.${tense}.${p}`, kind: 'fill', topic: 'verbs', level: v.level,
        prompt_vi: `Chia động từ ${v.inf} (${TENSE_VI[tense]}) với "${PERSON_LABEL[p]}"`,
        text: `${PERSON_LABEL[p]} ___`, hint_vi: v.vi,
        answers: [form, ...PERSON_PRONOUNS[p].map((pr) => withPronoun(pr, form))],
        wrong, explain: spoken, speak: spoken,
      });
    }
  }
  return out;
}

export function sentenceExercises(items) {
  return items.map((e) => ({ kind: 'sentence', ...e, speak: e.speak || e.answers[0], wrong: e.wrong || {} }));
}

// { article: [...], verb: [...], sentence: [...] }
export function buildExercises(content) {
  return {
    article: articleExercises(content.items({ type: 'vocab' })),
    verb: verbExercises(content.items({ type: 'verbs' })),
    sentence: sentenceExercises(content.items({ type: 'exercises' })),
  };
}
