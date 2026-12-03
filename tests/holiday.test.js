const test = require('node:test');
const assert = require('node:assert');
const data = require('../data/a7-shuttle-timetable.json');
const cal = require('../data/holiday-calendar.json');
const { nextTrips } = require('../next-trips.js');
const Holiday = require('../holiday.js');
const run = (s, o = '明德樓') => {
  const now = new Date(s + '+08:00'), date = s.slice(0, 10), h = Holiday.lookup(cal, date);
  return { h, r: nextTrips(data, now, o, 'A7', h.kind ? { dayKinds: { [date]: h.kind } } : undefined) };
};

test('every row has source and checked', () => {
  assert.ok(cal.rows.every((r) => r.source_url && r.checked === '2026-12-02'));
});
test('12/24 has Friday extras', () => assert.ok(run('2026-12-24T18:00:00').r.trips.some((t) => t.extra)));
test('12/25 no service, zero 家豪', () => {
  const { r } = run('2026-12-25T10:00:00');
  assert.strictEqual(r.status, 'no_service'); assert.ok(!r.trips);
});
test('12/27 uses Sunday table', () => assert.ok(run('2026-12-27T10:00:00').r.note.includes('星期日')));
test('2/5 unverified: no 家豪', () => {
  const { r } = run('2027-02-05T10:00:00');
  assert.strictEqual(r.status, 'unverified'); assert.ok(!r.trips);
});
test('1/12 shows winter notice, trips still listed', () => {
  const { h, r } = run('2027-01-12T10:00:00');
  assert.strictEqual(h.notice, '寒假期間家豪班次未經學校公告確認'); assert.strictEqual(r.status, 'ok');
});
test('12/23 (Wed) unchanged', () => {
  const { h, r } = run('2026-12-23T10:00:00');
  assert.deepStrictEqual(h, { kind: null, notice: null }); assert.strictEqual(r.status, 'ok');
  assert.ok(!r.trips.some((t) => t.extra));
});
test('stale only >7 days after last dated row', () => {
  assert.strictEqual(Holiday.stale(cal, '2027-01-10'), false);
  assert.strictEqual(Holiday.stale(cal, '2027-01-11'), true);
});
test('breakNote only within 14 days before / during break', () => {
  assert.strictEqual(Holiday.breakSoon(cal, '2026-12-04'), false);
  assert.strictEqual(Holiday.breakSoon(cal, '2027-01-05'), true);
  assert.strictEqual(Holiday.breakSoon(cal, '2027-01-12'), true);
});
