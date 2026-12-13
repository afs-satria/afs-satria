// Verifies every remote URL referenced from README.md actually resolves.
import { readFileSync } from 'node:fs';

const md = readFileSync('README.md', 'utf8');
const urls = [...new Set(md.match(/https:\/\/[^\s)"']+/g) || [])].map((u) =>
  u.replace(/&amp;/g, '&'),
);

const results = await Promise.all(
  urls.map(async (url) => {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'readme-link-check' },
        redirect: 'follow',
      });
      const ct = res.headers.get('content-type') || '';
      const body = await res.text();
      const isSvg = ct.includes('svg') || body.trimStart().startsWith('<svg');
      return { url, status: res.status, ok: res.ok, type: ct.split(';')[0], svg: isSvg, bytes: body.length };
    } catch (e) {
      return { url, status: 0, ok: false, type: 'ERR', svg: false, bytes: 0, err: e.message };
    }
  }),
);

let bad = 0;
for (const r of results) {
  const flag = r.ok && r.svg ? 'ok  ' : r.ok ? 'ok* ' : 'FAIL';
  if (!r.ok) bad++;
  console.log(`${flag} ${String(r.status).padEnd(3)} ${r.type.padEnd(24)} ${r.bytes.toString().padStart(7)}  ${r.url.slice(0, 96)}`);
  if (r.err) console.log('      ', r.err);
}

console.log(`\n${results.length} urls, ${bad} failed`);
if (bad) process.exit(1);
