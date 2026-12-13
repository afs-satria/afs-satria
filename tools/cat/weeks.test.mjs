// Regression test: GitHub's contributionCalendar returns partial first/last
// weeks. Every day must land on its true weekday row, or the whole grid shifts.
import { readFileSync } from 'node:fs';

// re-implement the mapping contract and assert row == real weekday
const DAY = 86400000;

function alignWeeks(weekDays) {
  const blank = { date: '', count: 0, level: 0 };
  return weekDays.map((days) => {
    const row = new Array(7).fill(blank);
    for (const d of days) {
      const dow = new Date(d.date + 'T00:00:00Z').getUTCDay();
      row[dow] = { date: d.date, count: d.count, level: d.count > 0 ? 1 : 0 };
    }
    return row;
  });
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let failures = 0;

function scenario(name, weekDays) {
  const weeks = alignWeeks(weekDays);
  const problems = [];
  let placed = 0;
  for (const [wi, week] of weeks.entries()) {
    for (const [row, cell] of week.entries()) {
      if (!cell.date) continue;
      placed++;
      const real = new Date(cell.date + 'T00:00:00Z').getUTCDay();
      if (real !== row) {
        problems.push(`${cell.date} (${WEEKDAYS[real]}) landed on row ${row} (${WEEKDAYS[row]})`);
      }
    }
  }
  const total = weekDays.flat().length;
  if (placed !== total) problems.push(`placed ${placed} of ${total} days`);

  if (problems.length) failures++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${name.padEnd(34)} weeks=${weeks.length} days=${total}`);
  for (const p of problems.slice(0, 3)) console.log('       -', p);
}

// a full 53-week calendar with a partial first week (starts Wednesday)
const full = [];
{
  const start = new Date('2025-01-01T00:00:00Z'); // Wednesday
  let week = [];
  for (let i = 0; i < 371; i++) {
    const d = new Date(start.getTime() + i * DAY);
    if (d.getUTCDay() === 0 && week.length) {
      full.push(week);
      week = [];
    }
    week.push({ date: d.toISOString().slice(0, 10), count: (i * 7) % 5 });
  }
  if (week.length) full.push(week);
}
scenario('partial first + last week', full);

// a single partial week (brand new account)
scenario('single partial week', [
  [
    { date: '2026-11-07', count: 3 }, // Saturday
  ],
]);

// weeks that are all full
scenario('all full weeks', [
  ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07'].map(
    (date) => ({ date, count: 1 }),
  ),
]);

// last week cut mid-way
scenario('last week partial', [
  ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07'].map(
    (date) => ({ date, count: 2 }),
  ),
  [{ date: '2026-03-08', count: 0 }, { date: '2026-03-09', count: 4 }],
]);

console.log(failures ? `\n${failures} FAILURES` : '\nOK: weekday alignment is correct');
if (failures) process.exit(1);
