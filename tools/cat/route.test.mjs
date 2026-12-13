// Property test for the route solver.
//
// A route is only valid if it is a Hamiltonian path over the grid AND every
// consecutive pair is orthogonally adjacent. If backbite ever breaks this, the
// cat teleports between cells instead of walking.
import { buildRoute } from './svg.mjs';

const ROWS = 7;
let failures = 0;

function check(cols, seed) {
  const route = buildRoute(cols, seed);
  const problems = [];

  // 1. exactly cols*ROWS cells
  if (route.length !== cols * ROWS) {
    problems.push(`length ${route.length} != ${cols * ROWS}`);
  }

  // 2. every cell exactly once
  const seen = new Set();
  for (const p of route) {
    const k = p.c + ',' + p.r;
    if (seen.has(k)) problems.push(`duplicate cell ${k}`);
    seen.add(k);
    if (p.c < 0 || p.c >= cols || p.r < 0 || p.r >= ROWS) problems.push(`out of bounds ${k}`);
  }
  if (seen.size !== cols * ROWS) problems.push(`visited ${seen.size} unique cells`);

  // 3. consecutive steps are adjacent (manhattan distance exactly 1)
  let maxStep = 0;
  for (let i = 1; i < route.length; i++) {
    const d =
      Math.abs(route[i].c - route[i - 1].c) + Math.abs(route[i].r - route[i - 1].r);
    maxStep = Math.max(maxStep, d);
    if (d !== 1) {
      problems.push(`step ${i} jumps ${d} cells (${JSON.stringify(route[i - 1])} -> ${JSON.stringify(route[i])})`);
      break;
    }
  }

  // 4. determinism: same seed => same route
  const again = buildRoute(cols, seed);
  for (let i = 0; i < route.length; i++) {
    if (route[i].c !== again[i].c || route[i].r !== again[i].r) {
      problems.push(`non-deterministic at ${i}`);
      break;
    }
  }

  const status = problems.length ? 'FAIL' : 'ok  ';
  if (problems.length) failures++;
  console.log(`${status} cols=${String(cols).padEnd(3)} seed=${String(seed).padEnd(12)} len=${String(route.length).padEnd(4)} maxStep=${maxStep}`);
  for (const p of problems.slice(0, 3)) console.log('       -', p);
}

// the real case plus a spread of edge cases
check(53, 20260267);
check(53, 1);
check(53, 999999);
check(2, 42);
check(3, 42);
check(4, 7);
check(10, 12345);
for (let s = 1; s <= 25; s++) check(53, s * 7919);

console.log(failures ? `\n${failures} FAILURES` : '\nOK: all routes are valid Hamiltonian paths');
if (failures) process.exit(1);
