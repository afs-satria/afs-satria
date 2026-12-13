// Renders the cat sprite alone at large scale, so the drawing can be checked.
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('assets/cat-contribution.svg', 'utf8');

// the sprite is the last <g> before </svg>
const m = /<g transform="rotate\(90\)">([\s\S]*?)<\/g>\s*<\/g>\s*<\/svg>/.exec(src);
if (!m) throw new Error('could not extract cat sprite');
const sprite = m[1];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="-26 -30 52 52">
  <rect x="-26" y="-30" width="52" height="52" fill="#FFFDF5"/>
  <g stroke="#111111" stroke-width="0.15" opacity="0.10">
    ${Array.from({ length: 13 }, (_, i) => `<path d="M ${-26 + i * 4} -30 V 22" />`).join('')}
    ${Array.from({ length: 14 }, (_, i) => `<path d="M -26 ${-30 + i * 4} H 26" />`).join('')}
  </g>
  <g>${sprite}</g>
</svg>`;
writeFileSync('assets/_cat-zoom.svg', svg);
console.log('wrote assets/_cat-zoom.svg', sprite.length, 'bytes of sprite');
