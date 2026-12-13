import { readFileSync } from 'node:fs';

const file = process.argv[2] || 'assets/cat-contribution.svg';
const s = readFileSync(file, 'utf8');

const count = (re) => (s.match(re) || []).length;

console.log('file            :', file);
console.log('bytes           :', s.length);
console.log('rects           :', count(/<rect/g));
console.log('animate         :', count(/<animate /g));
console.log('animateMotion   :', count(/<animateMotion/g));
console.log('animateTransform:', count(/<animateTransform/g));
console.log('route points    :', count(/ L /g) + 1);

// --- structural sanity ------------------------------------------------
const problems = [];

// tag balance
const opens = {};
for (const m of s.matchAll(/<([a-zA-Z][\w:-]*)(\s[^>]*?)?(\/?)>/g)) {
  const [, tag, , selfClose] = m;
  if (selfClose) continue;
  opens[tag] = (opens[tag] || 0) + 1;
}
for (const m of s.matchAll(/<\/([a-zA-Z][\w:-]*)>/g)) {
  opens[m[1]] = (opens[m[1]] || 0) - 1;
}
for (const [tag, n] of Object.entries(opens)) {
  if (n !== 0) problems.push(`unbalanced <${tag}> (${n})`);
}

// keyTimes must be 0..1, strictly ascending, matching values count
for (const m of s.matchAll(/<animate\b[^>]*>/g)) {
  const el = m[0];
  const kt = /keyTimes="([^"]*)"/.exec(el);
  const vals = /values="([^"]*)"/.exec(el);
  if (!kt) continue;
  const times = kt[1].split(';').map(Number);
  if (times.some((t) => Number.isNaN(t) || t < 0 || t > 1)) {
    problems.push(`keyTimes out of range: ${kt[1]}`);
  }
  for (let i = 1; i < times.length; i++) {
    if (times[i] < times[i - 1]) problems.push(`keyTimes not ascending: ${kt[1]}`);
  }
  if (vals && vals[1].split(';').length !== times.length) {
    problems.push(`values/keyTimes length mismatch: ${el.slice(0, 90)}`);
  }
}

// every rect inside the card bounds
const w = Number(/<svg[^>]*width="(\d+)"/.exec(s)?.[1]);
const h = Number(/<svg[^>]*height="(\d+)"/.exec(s)?.[1]);
for (const m of s.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
  const [, x, y, rw, rh] = m.map(Number);
  if (x < 0 || y < 0 || x + rw > w + 0.5 || y + rh > h + 0.5) {
    problems.push(`rect overflows canvas: x=${x} y=${y} w=${rw} h=${rh} (canvas ${w}x${h})`);
  }
}

console.log('canvas          :', `${w}x${h}`);

if (problems.length) {
  console.log('\nPROBLEMS:');
  for (const p of [...new Set(problems)].slice(0, 12)) console.log('  -', p);
  process.exit(1);
} else {
  console.log('\nOK: structure looks valid.');
}
