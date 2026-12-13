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

  // decorative blocks, flat colours only
  const blocks = [
    { x: cw - 210, y: 0, w: 96, h: 96, fill: '#FFD93D' },
    { x: cw - 114, y: 0, w: 114, h: 96, fill: '#4DABF7' },
    { x: cw - 210, y: 96, w: 210, h: 74, fill: '#E64980' },
    { x: cw - 210, y: 170, w: 210, h: 70, fill: '#51CF66' },
  ]
    .map(
      (b) =>
        `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${b.fill}" />` +
        `<path d="M ${b.x} ${b.y} H ${b.x + b.w} M ${b.x} ${b.y} V ${b.y + b.h}" stroke="${INK}" stroke-width="3" fill="none" />`,
    )
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Arief Fandi Satria — building things, breaking things, encrypting things">
  <title>Arief Fandi Satria</title>

  <!-- hard shadow -->
  <rect x="${SHADOW}" y="${SHADOW}" width="${cw}" height="${ch}" fill="${INK}" />

  <!-- card -->
  <rect x="0" y="0" width="${cw}" height="${ch}" fill="${PAPER}" stroke="${INK}" stroke-width="${BORDER}" />

  <!-- decorative colour blocks, clipped to the card -->
  <g clip-path="url(#cardClip)">
    ${blocks}
  </g>
  <defs>
    <clipPath id="cardClip">
      <rect x="0" y="0" width="${cw}" height="${ch}" />
    </clipPath>
  </defs>

  <!-- name plate -->
  <rect x="40" y="46" width="452" height="60" fill="#FFD93D" stroke="${INK}" stroke-width="4" />
  <rect x="49" y="55" width="434" height="42" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.35" />
  <text x="58" y="88" ${FONT} font-size="38" font-weight="900" fill="${INK}" letter-spacing="-0.5">ARIEF FANDI SATRIA</text>

  <!-- handle chip -->
  <rect x="40" y="118" width="196" height="34" fill="${INK}" />
  <text x="56" y="141" ${MONO} font-size="17" font-weight="700" fill="${PAPER}" letter-spacing="0.5">@afs-satria</text>

  <!-- tagline -->
  <text x="40" y="186" ${FONT} font-size="17" font-weight="800" fill="${INK}" letter-spacing="0.2">Building things, breaking things, encrypting things.</text>

  <!-- status chip -->
  <rect x="40" y="200" width="238" height="26" fill="#51CF66" stroke="${INK}" stroke-width="2.5" />
  <circle cx="55" cy="213" r="5" fill="${INK}" />
  <text x="68" y="218" ${MONO} font-size="13" font-weight="800" fill="${INK}" letter-spacing="0.6">OPEN TO COLLABORATION</text>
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
