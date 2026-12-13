// Verifies the "don't overwrite a good graph with a bad one" guard.
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';

const OUT = 'assets/_guard-out.svg';
const SENTINEL = 'SENTINEL-DO-NOT-OVERWRITE';
writeFileSync(OUT, SENTINEL);

// point the generator at a scratch file so the real SVG is never touched
process.argv = [process.argv[0], 'generate.mjs', '--user', 'afs-satria', '--out', OUT];

let failures = 0;

async function attempt(name, calendar, expectReject) {
  const before = readFileSync(OUT, 'utf8');
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      data: { user: { contributionsCollection: { contributionCalendar: calendar } } },
    }),
    text: async () => '',
  });
  process.env.GITHUB_TOKEN = 'fake';

  let rejected = false;
  let message = '';
  try {
    // fresh import each time so the module re-runs
    const mod = await import(`./generate.mjs?guard=${name.replace(/\W/g, '')}`);
    void mod;
  } catch (e) {
    rejected = true;
    message = e.message;
  }

  const after = readFileSync(OUT, 'utf8');
  const overwritten = after !== before;

  const problems = [];
  if (expectReject && !rejected) problems.push('expected rejection but it succeeded');
  if (!expectReject && rejected) problems.push(`expected success but got: ${message}`);
  if (expectReject && overwritten) problems.push('FILE WAS OVERWRITTEN despite bad data');

  if (problems.length) failures++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${name.padEnd(38)} rejected=${rejected}`);
  if (message) console.log(`       reason: ${message.slice(0, 110)}`);
  for (const p of problems) console.log('       -', p);
}

const full = () => {
  const weeks = [];
  let week = [];
  for (let i = 0; i < 365; i++) {
    const d = new Date(Date.UTC(2026, 0, 4 + i));
    if (d.getUTCDay() === 0 && week.length) {
      weeks.push(week);
      week = [];
    }
    week.push({ date: d.toISOString().slice(0, 10), contributionCount: i % 3 });
  }
  if (week.length) weeks.push(week);
  return { weeks: weeks.map((w) => ({ contributionDays: w })) };
};

// must be rejected
await attempt('empty weeks array', { weeks: [] }, true);
await attempt('only 3 weeks', { weeks: full().weeks.slice(0, 3) }, true);
await attempt('weeks present but days missing', { weeks: [{}, {}, {}] }, true);
await attempt('weeks null', { weeks: null }, true);
await attempt('calendar object empty', {}, true);

// must be accepted
await attempt('full year of data', full(), false);

if (existsSync(OUT)) unlinkSync(OUT);
console.log(failures ? `\n${failures} FAILURES` : '\nOK: guard rejects bad data and preserves the file');
if (failures) process.exit(1);
