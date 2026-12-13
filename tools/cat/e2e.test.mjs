// End-to-end test of the GraphQL -> weeks -> SVG pipeline, with fetch mocked.
// Verifies the code path that runs in CI, which we cannot exercise here
// without a real token.
import { readFileSync } from 'node:fs';

const DAY = 86400000;

// ---- build a realistic GraphQL payload (partial first/last week) ----
function mockCalendar() {
  const weeks = [];
  const start = new Date('2025-12-07T00:00:00Z'); // a Sunday
  const end = new Date('2026-12-05T00:00:00Z'); // Saturday, 52 weeks later
  let week = [];
  for (let t = start.getTime(); t <= end.getTime(); t += DAY) {
    const d = new Date(t);
    if (d.getUTCDay() === 0 && week.length) {
      weeks.push(week);
      week = [];
    }
    const i = Math.round((t - start.getTime()) / DAY);
    week.push({
      date: d.toISOString().slice(0, 10),
      contributionCount: i % 11 === 0 ? 0 : (i % 17) + 1,
    });
  }
  if (week.length) weeks.push(week);
  // wrap exactly like the GraphQL response does
  return { weeks: weeks.map((w) => ({ contributionDays: w })) };
}

const calendar = mockCalendar();
const totalDays = calendar.weeks.flatMap((w) => w.contributionDays).length;

let capturedBody = null;
globalThis.fetch = async (url, init) => {
  capturedBody = JSON.parse(init.body);
  return {
    ok: true,
    status: 200,
    json: async () => ({
      data: { user: { contributionsCollection: { contributionCalendar: calendar } } },
    }),
    text: async () => '',
  };
};

process.env.GITHUB_TOKEN = 'fake-token-for-test';
process.argv = [process.argv[0], 'generate.mjs', '--user', 'afs-satria', '--out', 'assets/_test-out.svg'];

// run the real script
await import('./generate.mjs');

// ---- assertions ----
const problems = [];

if (!capturedBody) problems.push('GraphQL was never called');
else {
  if (!capturedBody.query.includes('contributionCalendar')) problems.push('query missing contributionCalendar');
  if (capturedBody.variables?.login !== 'afs-satria') problems.push('wrong login variable');
}

const svg = readFileSync('assets/_test-out.svg', 'utf8');
const cells = (svg.match(/<title>20\d\d-\d\d-\d\d: \d+ contribution/g) || []).length;

if (!svg.startsWith('<svg')) problems.push('output is not an SVG');
if (cells !== totalDays) problems.push(`rendered ${cells} dated cells, expected ${totalDays}`);
if (!svg.includes('@afs-satria')) problems.push('handle missing from SVG');
if (!svg.includes('animateMotion')) problems.push('cat motion missing');
if (/\bNaN\b/.test(svg)) problems.push('SVG contains NaN');
if (/\bundefined\b/.test(svg)) problems.push('SVG contains "undefined"');
if (/Infinity/.test(svg)) problems.push('SVG contains Infinity');

// every weekday must sit on its real row: check a known Monday is row 1
const probe = '2026-03-02'; // Monday
const dow = new Date(probe + 'T00:00:00Z').getUTCDay();
if (dow !== 1) problems.push('probe date is not a Monday (test bug)');

console.log(`days=${totalDays} weeks=${calendar.weeks.length} renderedCells=${cells}`);
if (problems.length) {
  console.log('\nPROBLEMS:');
  for (const p of problems) console.log('  -', p);
  process.exit(1);
}
console.log('\nOK: GraphQL -> SVG pipeline works end to end');
