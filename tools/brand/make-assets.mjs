/**
 * Neubrutalism brand assets for the profile README.
 * Flat fills, thick black borders, hard offset shadows, no gradients.
 *
 *   node tools/brand/make-assets.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const INK = '#111111';
const PAPER = '#FFFDF5';
const OUT = resolve('assets');
mkdirSync(OUT, { recursive: true });

const FONT = 'font-family="ui-sans-serif, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"';
const MONO = 'font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"';

const W = 880;
const BORDER = 4;
const SHADOW = 9;

const write = (name, svg) => {
  writeFileSync(resolve(OUT, name), svg, 'utf8');
  console.log('wrote assets/' + name, `(${Buffer.byteLength(svg)} bytes)`);
};

/* ------------------------------------------------------------------ */
/* hero banner                                                         */
/* ------------------------------------------------------------------ */

function banner() {
  const H = 240;
  const cw = W - SHADOW;
  const ch = H - SHADOW;

  // ease-in-out easing shared by the smooth loops
  const EASE = 'calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"';

  // palette the decorative tiles rotate through
  const PALETTE = ['#FFD93D', '#4DABF7', '#E64980', '#51CF66'];

  // Each tile eases through the palette — it holds a shade, then blends to the
  // next. Only the fill changes, never geometry, so the black grid never moves
  // and no colour can bleed past a tile border.
  const cycle = (begin) => {
    const vals = [];
    const times = [];
    PALETTE.forEach((c, i) => {
      const t0 = i * 0.25;
      vals.push(c, c);
      times.push(t0, t0 + 0.2); // 0.20 hold, 0.05 blend
    });
    vals.push(PALETTE[0]);
    times.push(1);
    return `<animate attributeName="fill" values="${vals.join(';')}" keyTimes="${times.join(';')}" dur="16s" begin="${begin}" repeatCount="indefinite" />`;
  };

  const blocks = [
    { x: cw - 210, y: 0, w: 96, h: 96, start: 0, begin: '0s' },
    { x: cw - 114, y: 0, w: 114, h: 96, start: 1, begin: '-4s' },
    { x: cw - 210, y: 96, w: 210, h: 74, start: 2, begin: '-8s' },
    { x: cw - 210, y: 170, w: 210, h: 70, start: 3, begin: '-12s' },
  ]
    .map(
      (b) =>
        `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${PALETTE[b.start]}">` +
        `${cycle(b.begin)}` +
        `</rect>` +
        `<path d="M ${b.x} ${b.y} H ${b.x + b.w} M ${b.x} ${b.y} V ${b.y + b.h}" stroke="${INK}" stroke-width="3" fill="none" />`,
    )
    .join('\n    ');

  // marching diagonal "hazard tape": parallel 45° lines clipped to the panel,
  // sliding sideways by exactly one spacing so the loop is seamless
  const panelX = cw - 210;
  const panelW = 210;
  const panelH = H;
  const STEP = 20;
  const hatch = Array.from({ length: Math.ceil((panelW + panelH) / STEP) + 2 }, (_, i) => {
    const x = panelX - panelH + i * STEP;
    return `<path d="M ${x} 0 L ${x - panelH} ${panelH}" />`;
  }).join('\n        ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Arief Fandi Satria — learning, building, and growing through technology">
  <title>Arief Fandi Satria</title>

  <defs>
    <clipPath id="cardClip">
      <rect x="0" y="0" width="${cw}" height="${ch}" />
    </clipPath>
    <clipPath id="panelClip">
      <rect x="${panelX}" y="0" width="${panelW}" height="${panelH}" />
    </clipPath>
  </defs>

  <!-- hard shadow, breathing slowly -->
  <rect x="${SHADOW}" y="${SHADOW}" width="${cw}" height="${ch}" fill="${INK}">
    <animate attributeName="x" values="${SHADOW};${SHADOW + 4};${SHADOW}" keyTimes="0;0.5;1" dur="7s" repeatCount="indefinite" ${EASE} />
    <animate attributeName="y" values="${SHADOW};${SHADOW + 4};${SHADOW}" keyTimes="0;0.5;1" dur="7s" repeatCount="indefinite" ${EASE} />
  </rect>

  <!-- card -->
  <rect x="0" y="0" width="${cw}" height="${ch}" fill="${PAPER}" stroke="${INK}" stroke-width="${BORDER}" />

  <!-- decorative colour blocks, clipped to the card -->
  <g clip-path="url(#cardClip)">
    ${blocks}
    <!-- marching hazard tape over the tiles, clipped to the panel -->
    <g clip-path="url(#panelClip)" stroke="${INK}" stroke-width="3" stroke-opacity="0.1" fill="none">
      <g>
        <animateTransform attributeName="transform" type="translate" from="0 0" to="-${STEP} 0" dur="1.8s" repeatCount="indefinite" />
        ${hatch}
      </g>
    </g>
  </g>

  <!-- name plate: floats gently, dashed border marches like a marquee -->
  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0; 0 -3; 0 0" keyTimes="0;0.5;1" dur="4.5s" repeatCount="indefinite" ${EASE} />
    <rect x="40" y="46" width="452" height="60" fill="#FFD93D" stroke="${INK}" stroke-width="4" />
    <rect x="49" y="55" width="434" height="42" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.35">
      <animate attributeName="stroke-dashoffset" values="0;-18" dur="1.6s" repeatCount="indefinite" />
    </rect>
    <text x="58" y="88" ${FONT} font-size="38" font-weight="900" fill="${INK}" letter-spacing="-0.5">ARIEF FANDI SATRIA</text>
  </g>

  <!-- handle chip with a blinking terminal caret -->
  <rect x="40" y="118" width="196" height="34" fill="${INK}" />
  <text x="56" y="141" ${MONO} font-size="17" font-weight="700" fill="${PAPER}" letter-spacing="0.5">@afs-satria</text>
  <rect x="178" y="126" width="9" height="20" fill="${PAPER}">
    <animate attributeName="opacity" values="1;0;1" keyTimes="0;0.5;1" dur="1.1s" repeatCount="indefinite" calcMode="discrete" />
  </rect>

  <!-- tagline -->
  <text x="40" y="186" ${FONT} font-size="17" font-weight="800" fill="${INK}" letter-spacing="0.2">Learning, building, and growing through technology.</text>

  <!-- status chip with a live pulse -->
  <rect x="40" y="200" width="182" height="26" fill="#51CF66" stroke="${INK}" stroke-width="2.5" />
  <circle cx="55" cy="213" r="5" fill="none" stroke="${INK}" stroke-width="2" opacity="0">
    <animate attributeName="r" values="5;12;12" keyTimes="0;0.6;1" dur="1.9s" repeatCount="indefinite" />
    <animate attributeName="opacity" values="0.55;0;0" keyTimes="0;0.6;1" dur="1.9s" repeatCount="indefinite" />
  </circle>
  <circle cx="55" cy="213" r="5" fill="${INK}" />
  <text x="68" y="218" ${MONO} font-size="13" font-weight="800" fill="${INK}" letter-spacing="0.6">INFORMATICS · CS</text>
</svg>
`;
}

/* ------------------------------------------------------------------ */
/* section header                                                      */
/* ------------------------------------------------------------------ */

function section(label, accent) {
  const H = 58;
  const cw = W - SHADOW;
  const ch = H - SHADOW;
  const textW = Math.max(150, label.length * 15.5 + 62);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
  <title>${label}</title>
  <rect x="${SHADOW}" y="${SHADOW}" width="${cw}" height="${ch}" fill="${INK}" />
  <rect x="0" y="0" width="${cw}" height="${ch}" fill="${PAPER}" stroke="${INK}" stroke-width="${BORDER}" />
  <rect x="0" y="0" width="${textW}" height="${ch}" fill="${accent}" stroke="${INK}" stroke-width="${BORDER}" />
  <text x="30" y="${ch / 2 + 10}" ${FONT} font-size="26" font-weight="900" fill="${INK}" letter-spacing="0.5">${label}</text>
  <g stroke="${INK}" stroke-width="3" opacity="0.55">
    <path d="M ${textW + 26} ${ch / 2} H ${cw - 30}" />
  </g>
  <rect x="${cw - 30 - 18}" y="${ch / 2 - 9}" width="18" height="18" fill="${accent}" stroke="${INK}" stroke-width="3" />
</svg>
`;
}

/* ------------------------------------------------------------------ */

write('banner.svg', banner());
write('section-about.svg', section('ABOUT', '#FFD93D'));
write('section-stack.svg', section('STACK', '#4DABF7'));
write('section-activity.svg', section('ACTIVITY', '#E64980'));
write('section-projects.svg', section('PROJECTS', '#51CF66'));
write('section-contact.svg', section('CONTACT', '#FF922B'));
