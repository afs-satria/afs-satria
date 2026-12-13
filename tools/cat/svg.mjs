/**
 * Neubrutalism contribution-graph renderer: a cat walks the grid and eats
 * every cell. Pure SVG + SMIL (no JS at render time), GitHub-safe.
 *
 * Design rules (neo-brutalism):
 *   - flat bright fills, no gradients
 *   - thick black borders on everything
 *   - hard offset shadow (no blur)
 *   - heavy uppercase type
 */

const INK = '#111111';
const PAPER = '#FFFDF5';
const EMPTY = '#E7E3D8';

// level 0 = empty, 1..4 = increasing activity
const LEVELS = [EMPTY, '#FFF3B0', '#FFD43B', '#FF922B', '#E64980'];

const FONT = 'font-family="-apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"';

// geometry
const CELL = 10.4;
const GAP = 2.9;
const PITCH = CELL + GAP;
const PAD = 22;
const SHADOW = 7;
const TITLE_H = 34;
const MONTH_H = 30;
const LEGEND_H = 22;
const ROWS = 7;

const SECONDS_PER_CELL = 0.1;
const CAT_HEIGHT = PITCH * 2.7; // ~2.7 rows tall, readable at any scale

/* ------------------------------------------------------------------ */
/* path building: serpentine seed + backbite shuffle -> organic route  */
/* ------------------------------------------------------------------ */

const key = (p) => p.c + ',' + p.r;

function neighbours(p, cols) {
  const out = [];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dc, dr] of dirs) {
    const c = p.c + dc;
    const r = p.r + dr;
    if (c >= 0 && c < cols && r >= 0 && r < ROWS) out.push({ c, r });
  }
  return out;
}

function reverseRange(arr, i, j) {
  while (i < j) {
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
    i++;
    j--;
  }
}

export function buildRoute(cols, seed = 1) {
  // deterministic PRNG so a re-run with the same data keeps a stable route
  let s = seed >>> 0 || 1;
  const rnd = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };

  // 1. serpentine seed: a valid hamiltonian path over the whole grid
  const path = [];
  for (let c = 0; c < cols; c++) {
    const col = [];
    for (let r = 0; r < ROWS; r++) col.push({ c, r });
    if (c % 2 === 1) col.reverse();
    path.push(...col);
  }

  const idx = new Map();
  path.forEach((p, i) => idx.set(key(p), i));

  // 2. backbite: rewire the two ends until the route looks random
  const n = path.length;
  const iters = n * 4;
  for (let it = 0; it < iters; it++) {
    const atStart = rnd() < 0.5;
    const endPos = atStart ? 0 : n - 1;
    const cand = neighbours(path[endPos], cols);
    if (!cand.length) continue;
    const pick = cand[Math.floor(rnd() * cand.length)];
    const j = idx.get(key(pick));
    if (j === undefined) continue;
    if (Math.abs(j - endPos) <= 1) continue; // already adjacent in path

    if (atStart) {
      reverseRange(path, 0, j - 1);
      for (let k = 0; k <= j - 1; k++) idx.set(key(path[k]), k);
    } else {
      reverseRange(path, j + 1, n - 1);
      for (let k = j + 1; k < n; k++) idx.set(key(path[k]), k);
    }
  }

  return path;
}

/* ------------------------------------------------------------------ */
/* cat sprite, drawn top-down so it reads correctly in every direction */
/* ------------------------------------------------------------------ */

function catSprite(height) {
  // drawn in a 26-unit tall local box, centred on (0,0) in the body
  const s = height / 26;
  const body = '#FF922B';
  const inner = '#FFB3C1';

  return `<g transform="scale(${s.toFixed(4)})">
    <g>
      <animateTransform attributeName="transform" type="translate"
        values="0 -0.9; 0 0.9; 0 -0.9" dur="0.42s" repeatCount="indefinite" />
      <g>
        <animateTransform attributeName="transform" type="rotate"
          values="-9 3.5 7.5; 9 3.5 7.5; -9 3.5 7.5" dur="0.9s" repeatCount="indefinite" />
        <path d="M 3.5 7.5 C 8.5 9.5, 10.6 5.5, 9.0 1.5" fill="none"
          stroke="${INK}" stroke-width="3.6" stroke-linecap="round" />
        <path d="M 3.5 7.5 C 8.5 9.5, 10.6 5.5, 9.0 1.5" fill="none"
          stroke="${body}" stroke-width="2" stroke-linecap="round" />
      </g>

      <ellipse cx="-3.4" cy="8.9" rx="1.6" ry="1.05" fill="${body}" stroke="${INK}" stroke-width="1" />
      <ellipse cx="3.4" cy="8.9" rx="1.6" ry="1.05" fill="${body}" stroke="${INK}" stroke-width="1" />

      <ellipse cx="0" cy="3.4" rx="5.4" ry="6" fill="${body}" stroke="${INK}" stroke-width="1.2" />
      <path d="M -3.6 2.1 L 3.6 2.1" stroke="${INK}" stroke-width="0.9" opacity="0.5" stroke-linecap="round" />
      <path d="M -3.2 4.4 L 3.2 4.4" stroke="${INK}" stroke-width="0.9" opacity="0.5" stroke-linecap="round" />

      <path d="M -4.6 -7.4 L -6.2 -12.1 L -1.5 -9.2 Z" fill="${body}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M 4.6 -7.4 L 6.2 -12.1 L 1.5 -9.2 Z" fill="${body}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M -4.3 -8.2 L -5.4 -10.7 L -2.5 -9.3 Z" fill="${inner}" />
      <path d="M 4.3 -8.2 L 5.4 -10.7 L 2.5 -9.3 Z" fill="${inner}" />

      <circle cx="0" cy="-4.6" r="5.2" fill="${body}" stroke="${INK}" stroke-width="1.2" />

      <path d="M -2.5 -2.9 L -6.4 -3.7" stroke="${INK}" stroke-width="0.7" stroke-linecap="round" opacity="0.75" />
      <path d="M -2.5 -2.2 L -6.2 -1.7" stroke="${INK}" stroke-width="0.7" stroke-linecap="round" opacity="0.75" />
      <path d="M 2.5 -2.9 L 6.4 -3.7" stroke="${INK}" stroke-width="0.7" stroke-linecap="round" opacity="0.75" />
      <path d="M 2.5 -2.2 L 6.2 -1.7" stroke="${INK}" stroke-width="0.7" stroke-linecap="round" opacity="0.75" />

      <ellipse cx="0" cy="-2.6" rx="2.5" ry="1.9" fill="${PAPER}" stroke="${INK}" stroke-width="0.85" />
      <path d="M -0.85 -3.3 L 0.85 -3.3 L 0 -2.35 Z" fill="${inner}" stroke="${INK}" stroke-width="0.55" stroke-linejoin="round" />

      <ellipse cx="-2.1" cy="-5.7" rx="0.95" ry="0.95" fill="${INK}">
        <animate attributeName="ry" values="0.95;0.95;0.08;0.95" keyTimes="0;0.9;0.94;1" dur="4.6s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="2.1" cy="-5.7" rx="0.95" ry="0.95" fill="${INK}">
        <animate attributeName="ry" values="0.95;0.95;0.08;0.95" keyTimes="0;0.9;0.94;1" dur="4.6s" repeatCount="indefinite" />
      </ellipse>
    </g>
  </g>`;
}

/* ------------------------------------------------------------------ */
/* main render                                                         */
/* ------------------------------------------------------------------ */

/**
 * @param {Array<Array<{date: string, count: number, level: number}>>} weeks
 * @param {{user?: string}} opts
 */
export function render(weeks, opts = {}) {
  const cols = weeks.length;
  const gridW = cols * PITCH - GAP;
  const gridH = ROWS * PITCH - GAP;
  const cardW = gridW + PAD * 2;
  const cardH = PAD + TITLE_H + MONTH_H + gridH + LEGEND_H + PAD;
  const W = cardW + SHADOW;
  const H = cardH + SHADOW;
  const gridX = PAD;
  const gridY = PAD + TITLE_H + MONTH_H;

  const center = (c, r) => ({
    x: gridX + c * PITCH + CELL / 2,
    y: gridY + r * PITCH + CELL / 2,
  });

  // ---- month labels -------------------------------------------------
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let monthSvg = '';
  let lastMonth = -1;
  let lastLabelCol = -99;
  for (let c = 0; c < cols; c++) {
    const first = weeks[c][0];
    if (!first || !first.date) continue;
    const m = new Date(first.date + 'T00:00:00Z').getUTCMonth();
    if (m === lastMonth) continue;
    lastMonth = m;
    if (c - lastLabelCol < 3) continue;
    lastLabelCol = c;
    const x = gridX + c * PITCH;
    monthSvg += `<text x="${x.toFixed(1)}" y="${(gridY - 20).toFixed(1)}" ${FONT} font-size="9.5" font-weight="800" fill="${INK}" letter-spacing="0.6">${MONTHS[m].toUpperCase()}</text>\n`;
  }

  // ---- route (built before cells so fade timing follows the cat) -----
  const total = cols * ROWS;
  const DUR = total * SECONDS_PER_CELL;
  const fadeFrac = (0.45 / SECONDS_PER_CELL) / total; // fade lasts ~0.45s
  const route = buildRoute(cols, 20260214 + cols);
  const visitOrder = new Map();
  route.forEach((p, i) => visitOrder.set(p.c + ',' + p.r, i));

  // animateMotion with calcMode="paced" walks N points as N-1 equal segments,
  // so point i is reached at i/(N-1) of the duration — not i/N.
  const segments = Math.max(1, total - 1);

  // ---- cells --------------------------------------------------------
  let cellsSvg = '';
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < ROWS; r++) {
      const day = weeks[c][r];
      const lvl = day ? Math.max(0, Math.min(4, day.level | 0)) : 0;
      const x = gridX + c * PITCH;
      const y = gridY + r * PITCH;
      const i = visitOrder.get(c + ',' + r) ?? c * ROWS + r;
      const t0 = Math.max(Math.min(i / segments, 0.998), 0.00005);
      const t1 = Math.min(0.9995, t0 + fadeFrac);
      const kt = `0;${t0.toFixed(6)};${t1.toFixed(6)};0.9999;1`;
      const title = day ? `${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}` : '';
      cellsSvg += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${CELL}" height="${CELL}" rx="1.6" fill="${LEVELS[lvl]}" stroke="${INK}" stroke-width="0.7">`
        + `<title>${title}</title>`
        + `<animate attributeName="opacity" dur="${DUR.toFixed(2)}s" repeatCount="indefinite" values="1;1;0;0;1" keyTimes="${kt}" />`
        + `</rect>\n`;
    }
  }

  // ---- cat route ----------------------------------------------------
  const pts = route.map((p) => {
    const c = center(p.c, p.r);
    return `${c.x.toFixed(2)} ${c.y.toFixed(2)}`;
  });
  const pathD = 'M ' + pts[0] + ' L ' + pts.slice(1).join(' L ');

  // ---- legend -------------------------------------------------------
  const legendY = gridY + gridH + 13;
  let legendSvg = `<text x="${gridX}" y="${legendY + 8}" ${FONT} font-size="10" font-weight="900" fill="${INK}" letter-spacing="0.8">LESS</text>`;
  let lx = gridX + 40;
  for (let i = 0; i < 5; i++) {
    legendSvg += `<rect x="${lx}" y="${legendY}" width="11" height="11" rx="1.6" fill="${LEVELS[i]}" stroke="${INK}" stroke-width="0.9" />`;
    lx += 15;
  }
  legendSvg += `<text x="${lx + 4}" y="${legendY + 8}" ${FONT} font-size="10" font-weight="900" fill="${INK}" letter-spacing="0.8">MORE</text>`;

  const user = (opts.user || '').replace(/[<>&]/g, '');
  const handle = user ? `@${user}` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(0)}" height="${H.toFixed(0)}" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Cat eating the GitHub contribution graph of ${user}">
  <title>Cat eats contributions</title>
  <rect x="0" y="0" width="${W.toFixed(0)}" height="${H.toFixed(0)}" fill="${PAPER}" />
  <rect x="${SHADOW}" y="${SHADOW}" width="${cardW.toFixed(0)}" height="${cardH.toFixed(0)}" fill="${INK}" />
  <rect x="0" y="0" width="${cardW.toFixed(0)}" height="${cardH.toFixed(0)}" fill="${PAPER}" stroke="${INK}" stroke-width="3" />

  <rect x="${PAD - 6}" y="${PAD - 4}" width="${Math.min(gridW * 0.42, 260).toFixed(0)}" height="20" rx="2" fill="#FFD93D" stroke="${INK}" stroke-width="1.6" />
  <text x="${PAD}" y="${PAD + 11}" ${FONT} font-size="12.5" font-weight="900" fill="${INK}" letter-spacing="1.1">CAT EATS MY CONTRIBUTIONS</text>
  ${handle ? `<text x="${(cardW - PAD).toFixed(0)}" y="${PAD + 11}" text-anchor="end" ${FONT} font-size="11" font-weight="800" fill="${INK}" letter-spacing="0.6">${handle}</text>` : ''}

${monthSvg}
${cellsSvg}
${legendSvg}

  <g>
    <animateMotion dur="${DUR.toFixed(2)}s" repeatCount="indefinite" calcMode="paced" rotate="auto" path="${pathD}" />
    <g transform="rotate(90)">
      ${catSprite(CAT_HEIGHT)}
    </g>
  </g>
</svg>
`;
}
