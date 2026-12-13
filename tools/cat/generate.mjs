#!/usr/bin/env node
/**
 * Generates assets/cat-contribution.svg from a real GitHub contribution
 * calendar, or from a synthetic one with --demo.
 *
 *   node tools/cat/generate.mjs --user afs-satria --out assets/cat-contribution.svg
 *   node tools/cat/generate.mjs --demo
 *
 * Requires GITHUB_TOKEN in the environment unless --demo is passed.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { render } from './svg.mjs';

const argv = process.argv.slice(2);
const flag = (name, fallback = undefined) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};
const has = (name) => argv.includes('--' + name);

const DEMO = has('demo');
const USER = flag('user', process.env.GITHUB_REPOSITORY_OWNER || 'afs-satria');
const OUT = resolve(flag('out', 'assets/cat-contribution.svg'));

/* ------------------------------------------------------------------ */

function toWeeks(weekDays) {
  // GitHub's contributionCalendar gives weeks whose first/last entry may be
  // partial, so we cannot just chunk a flat list by 7 — that would shift rows.
  // Align every day to its real weekday (0 = Sunday) instead, and pad gaps.
  const all = weekDays.flat();
  const nonzero = all.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) =>
    nonzero.length ? nonzero[Math.min(nonzero.length - 1, Math.floor(nonzero.length * p))] : 0;
  const t1 = q(0.25);
  const t2 = q(0.5);
  const t3 = q(0.75);
  const level = (c) => {
    if (c <= 0) return 0;
    if (c <= t1) return 1;
    if (c <= t2) return 2;
    if (c <= t3) return 3;
    return 4;
  };
  const blank = { date: '', count: 0, level: 0 };

  return weekDays.map((days) => {
    const row = new Array(7).fill(blank);
    for (const d of days) {
      const dow = new Date(d.date + 'T00:00:00Z').getUTCDay();
      row[dow] = { date: d.date, count: d.count, level: level(d.count) };
    }
    return row;
  });
}

async function fetchReal(username) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('GITHUB_TOKEN is not set. Run with --demo for a synthetic graph.');
  }
  const query = `
    query ($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            weeks {
              contributionDays { date contributionCount }
            }
          }
        }
      }
    }`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'cat-contribution-graph',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });
  if (!res.ok) {
    throw new Error(`GitHub GraphQL ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error('GitHub GraphQL error: ' + JSON.stringify(json.errors));
  }
  const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new Error(`No contribution calendar for "${username}"`);
  if (!Array.isArray(cal.weeks)) {
    throw new Error(
      `Contribution calendar for "${username}" has no weeks array. Refusing to overwrite the existing SVG.`,
    );
  }

  // keep GitHub's own week grouping (first/last week may be partial)
  const weeks = cal.weeks
    .filter((w) => Array.isArray(w?.contributionDays))
    .map((w) =>
      w.contributionDays
        .filter((d) => d && typeof d.date === 'string')
        .map((d) => ({ date: d.date, count: Number(d.contributionCount) || 0 })),
    )
    .filter((w) => w.length > 0);

  // Guard: a truncated or rate-limited response must never overwrite a good
  // graph with a near-empty one. A real calendar is ~53 weeks / ~365 days.
  const dayCount = weeks.reduce((a, w) => a + w.length, 0);
  if (weeks.length < 50 || dayCount < 350) {
    throw new Error(
      `Suspicious contribution calendar: ${weeks.length} weeks / ${dayCount} days. ` +
        'Refusing to overwrite the existing SVG.',
    );
  }

  return weeks;
}

function demoWeeks() {
  // deterministic pseudo-random year, so the preview is stable across runs
  let s = 123456789;
  const rnd = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  // 52 weeks back, aligned to the Sunday that starts that week
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 364 - today.getUTCDay());

  // walk day by day and group exactly like GitHub does: a new week each Sunday,
  // which naturally leaves the first and last week partial
  const weeks = [];
  let current = [];
  for (let d = new Date(start); d <= today; d.setUTCDate(d.getUTCDate() + 1)) {
    const dow = d.getUTCDay();
    if (dow === 0 && current.length) {
      weeks.push(current);
      current = [];
    }
    const active = dow !== 0 && rnd() > 0.28;
    let count = 0;
    if (active) count = 1 + Math.floor(rnd() * (rnd() > 0.85 ? 14 : 5));
    // a recent streak so the tail of the graph looks alive
    const daysLeft = Math.round((today - d) / 86400000);
    if (daysLeft < 9) count = Math.max(count, 2 + Math.floor(rnd() * 6));
    current.push({ date: d.toISOString().slice(0, 10), count });
  }
  if (current.length) weeks.push(current);
  return weeks;
}

/* ------------------------------------------------------------------ */

const weekDays = DEMO ? demoWeeks() : await fetchReal(USER);
const weeks = toWeeks(weekDays);
const svg = render(weeks, { user: USER });

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg, 'utf8');

const contribs = weekDays.flat().reduce((a, d) => a + d.count, 0);
console.log(
  `wrote ${OUT}\n  weeks=${weeks.length} cells=${weeks.length * 7} contributions=${contribs} ` +
  `source=${DEMO ? 'demo' : 'github:' + USER} bytes=${Buffer.byteLength(svg)}`,
);
