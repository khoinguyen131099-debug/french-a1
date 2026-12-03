import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, reviewStatus, dayNumber, INTERVAL_DAYS, formatDay } from '../app/js/core/review.js';

const rec = (box, lastSeen, itemId = 'x') => ({ itemId, box, correct: 1, wrong: 0, lastSeen, updatedAt: lastSeen || 1 });
const at = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min).getTime(); // giờ địa phương

test('khoảng cách ôn theo từng bậc', () => {
  assert.deepEqual(INTERVAL_DAYS, [0, 1, 3, 7, 14, 30]);
});

test('câu chưa có tiến độ: chưa học, không đến hạn', () => {
  assert.equal(classify(undefined, at(2026, 3, 10)).state, 'new');
});

test('từng bậc: ngày hạn đúng và ranh giới đến hạn', () => {
  const seen = at(2026, 3, 10, 15);
  INTERVAL_DAYS.forEach((n, box) => {
    const before = classify(rec(box, seen), at(2026, 3, 10 + n, 0, 1) - (n === 0 ? 0 : 86400000));
    const due = classify(rec(box, seen), at(2026, 3, 10 + n, 0, 1));
    assert.equal(due.state, 'due', `bậc ${box} đến hạn đúng ngày`);
    assert.equal(due.overdueDays, 0);
    if (n > 0) assert.equal(before.state, 'later', `bậc ${box} chưa đến hạn hôm trước`);
  });
  assert.equal(classify(rec(2, seen), at(2026, 3, 12, 23, 59)).state, 'later');
  assert.equal(classify(rec(2, seen), at(2026, 3, 13, 0, 0)).state, 'due');
});

test('quá hạn: đếm số ngày quá hạn', () => {
  const c = classify(rec(1, at(2026, 3, 10)), at(2026, 3, 15));
  assert.deepEqual([c.state, c.overdueDays, formatDay(c.dueDay)], ['due', 4, '11/03']);
});

test('bậc 0 (vừa sai) đến hạn ngay trong ngày', () => {
  assert.equal(classify(rec(0, at(2026, 3, 10, 8)), at(2026, 3, 10, 9)).state, 'due');
});

test('dữ liệu lạ: lastSeen rỗng coi là đến hạn; bậc ngoài khoảng được kẹp', () => {
  assert.equal(classify(rec(3, null), at(2026, 3, 10)).state, 'due');
  assert.equal(classify(rec(9, at(2026, 3, 10)), at(2026, 3, 20)).state, 'later'); // kẹp về bậc 5 (30 ngày)
  assert.equal(classify(rec(-2, at(2026, 3, 10)), at(2026, 3, 10)).state, 'due');
});

test('múi giờ: ngày theo giờ địa phương, không theo UTC', () => {
  const old = process.env.TZ;
  try {
    process.env.TZ = 'Asia/Ho_Chi_Minh'; // UTC+7: 23:30 giờ VN vẫn là ngày hôm đó dù UTC là ngày trước/sau
    const seen = at(2026, 3, 10, 23, 30);
    assert.equal(classify(rec(1, seen), at(2026, 3, 11, 0, 5)).state, 'due'); // 35 phút sau, đã sang ngày mới
    assert.equal(classify(rec(1, seen), at(2026, 3, 10, 23, 59)).state, 'later');
    assert.equal(dayNumber(at(2026, 3, 11, 0, 5)) - dayNumber(seen), 1);
    process.env.TZ = 'America/Los_Angeles';
    const s2 = at(2026, 3, 7, 23, 30);
    assert.equal(classify(rec(1, s2), at(2026, 3, 8, 0, 5)).state, 'due');
    // Qua ngày chuyển sang giờ mùa hè (8/3/2026 tại Mỹ): bậc 3 sau 3 ngày lịch vẫn đúng ngày 11/3
    const s3 = at(2026, 3, 8, 12);
    assert.equal(classify(rec(2, s3), at(2026, 3, 10, 23, 59)).state, 'later');
    assert.equal(classify(rec(2, s3), at(2026, 3, 11, 0, 1)).state, 'due');
    process.env.TZ = 'Pacific/Kiritimati'; // UTC+14
    assert.equal(classify(rec(1, at(2026, 3, 10, 0, 30)), at(2026, 3, 11, 0, 30)).state, 'due');
  } finally { if (old === undefined) delete process.env.TZ; else process.env.TZ = old; }
});

test('chia danh sách: đến hạn / chưa đến hạn / chưa học, và không đổi dữ liệu tiến độ', () => {
  const now = at(2026, 3, 20);
  const exs = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
  const prog = [rec(3, at(2026, 3, 1), 'a'), rec(3, at(2026, 3, 18), 'b'), rec(0, at(2026, 3, 20, 8), 'c'), rec(5, at(2026, 3, 19), 'z')];
  const snap = JSON.stringify(prog);
  const r = reviewStatus(exs, prog, now);
  assert.deepEqual(r.due.map((d) => d.ex.id), ['a', 'c']);   // quá hạn lâu nhất trước
  assert.deepEqual(r.later.map((d) => d.ex.id), ['b']);
  assert.equal(r.fresh, 2);                                   // d, e chưa học; z không có trong bài tập
  assert.equal(JSON.stringify(prog), snap);
});

test('thống kê hôm nay: theo ngày địa phương, tách câu luyện tập và thẻ từ vựng', async () => {
  const { todayStats } = await import('../app/js/core/review.js');
  const old = process.env.TZ;
  try {
    for (const tz of ['Asia/Ho_Chi_Minh', 'America/Los_Angeles']) {
      process.env.TZ = tz;
      const now = at(2026, 3, 10, 0, 30); // vừa qua nửa đêm giờ địa phương
      const ids = new Set(['ex1', 'ex2']);
      const prog = [rec(1, at(2026, 3, 10, 0, 5), 'ex1'), rec(1, at(2026, 3, 9, 23, 59), 'ex2'), rec(1, at(2026, 3, 10, 0, 1), 'card1'), rec(1, null, 'card2')];
      assert.deepEqual(todayStats(prog, ids, now), { exercises: 1, cards: 1, total: 2 }, tz);
    }
    assert.deepEqual(todayStats([], new Set(), Date.now()), { exercises: 0, cards: 0, total: 0 });
  } finally { if (old === undefined) delete process.env.TZ; else process.env.TZ = old; }
});
