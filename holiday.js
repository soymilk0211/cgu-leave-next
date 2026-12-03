// Pure logic: holiday-calendar.json -> day kind / notice for a Taipei date. No DOM, no fetch.
(function (root) {
  const DAY = 86400000;
  function lookup(cal, date) {
    const row = cal.rows.find((r) => r.date === date);
    const inRange = (g) => date >= g.from && (!g.to || date <= g.to);
    const un = cal.ranges.find((g) => g.kind === 'unverified' && inRange(g));
    const notice = cal.ranges.find((g) => g.kind === 'notice' && inRange(g));
    return { kind: row ? row.kind : un ? 'unverified' : null, notice: notice ? notice.text : null };
  }
  // stale: more than 7 days past the last dated row (ranges ignored: conservative).
  function stale(cal, date) {
    const last = cal.rows.map((r) => r.date).sort().pop();
    return Date.parse(date) - Date.parse(last) > 7 * DAY;
  }
  // breakNote shows from 14 days before a break-notice range starts, and during it.
  function breakSoon(cal, date) {
    return cal.ranges.some((g) => g.kind === 'notice' && date >= new Date(Date.parse(g.from) - 14 * DAY).toISOString().slice(0, 10) && (!g.to || date <= g.to));
  }
  const api = { lookup, stale, breakSoon };
  if (typeof module !== 'undefined') module.exports = api; else root.Holiday = api;
})(typeof window !== 'undefined' ? window : globalThis);
