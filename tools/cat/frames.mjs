// Static frame verification.
//
// SMIL animations cannot be seeked from inside an <img>-embedded SVG (scripts
// are disabled there), so instead we strip the <animateMotion> and hard-place
// the cat at a chosen fraction along the route, with the rotation the real
// animation would apply. This lets us verify position + orientation.
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('assets/cat-contribution.svg', 'utf8');

// --- pull the route out of the generated SVG --------------------------
const motion = /<animateMotion[^>]*path="([^"]*)"/.exec(src);
if (!motion) throw new Error('no animateMotion found');
const pts = motion[1]
  .replace(/^M\s*/, '')
  .split(/\s*L\s*/)
  .map((pair) => pair.trim().split(/\s+/).map(Number));
console.log('route points:', pts.length);

function at(fraction) {
  const n = pts.length;
  const d = fraction * (n - 1);
  const i = Math.min(n - 2, Math.max(0, Math.floor(d)));
  const t = d - i;
  const [x0, y0] = pts[i];
  const [x1, y1] = pts[i + 1];
  const x = x0 + (x1 - x0) * t;
  const y = y0 + (y1 - y0) * t;
  const deg = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return { x, y, deg };
}

const fractions = [0, 0.12, 0.28, 0.45, 0.63, 0.8, 0.95];
const frames = [];

for (const f of fractions) {
  const { x, y, deg } = at(f);
  // strip the motion, pin the outer group to the computed pose
  const out = src
    .replace(/<animateMotion[^>]*\/>\s*/, '')
    .replace(/(<g>)(\s*<g transform="rotate\(90\)">)/, `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg.toFixed(1)})">$2`);
  frames.push({ f, x, y, deg, svg: out });
}

for (const fr of frames) {
  writeFileSync(`assets/_frame_${String(fr.f).replace('.', '_')}.svg`, fr.svg);
  console.log(`f=${fr.f.toFixed(2)} -> (${fr.x.toFixed(1)}, ${fr.y.toFixed(1)}) ${fr.deg.toFixed(0)}deg`);
}

writeFileSync(
  'assets/_frames.html',
  `<!doctype html><meta charset="utf-8">
<style>html,body{margin:0;background:#8A8A8A;font:12px monospace}
.w{padding:8px;display:flex;flex-direction:column;gap:8px}
.f{display:flex;align-items:center;gap:8px;color:#fff}
img{background:#fff;display:block}</style>
<div class="w">${frames
    .map(
      (fr) =>
        `<div class="f"><b>${fr.f.toFixed(2)}</b><img src="_frame_${String(fr.f).replace('.', '_')}.svg" width="753"></div>`,
    )
    .join('')}</div>`,
);
