import { writeFileSync } from 'node:fs';

const urls = {
  stats:
    'https://github-readme-stats.vercel.app/api?username=afs-satria&show_icons=true&hide_border=false&border_color=111111&border_radius=0&bg_color=FFFDF5&title_color=111111&text_color=111111&icon_color=E64980&count_private=true',
  langs:
    'https://github-readme-stats.vercel.app/api/top-langs/?username=afs-satria&layout=compact&hide_border=false&border_color=111111&border_radius=0&bg_color=FFFDF5&title_color=111111&text_color=111111&langs_count=6',
  streak:
    'https://streak-stats.demolab.com?user=afs-satria&hide_border=false&border=111111&border_radius=0&background=FFFDF5&stroke=111111&ring=E64980&fire=FF922B&currStreakLabel=111111&sideLabels=111111&currStreakNum=111111&sideNums=111111&dates=111111',
};

for (const [name, url] of Object.entries(urls)) {
  const res = await fetch(url, { headers: { 'User-Agent': 'readme-check' } });
  const body = await res.text();
  console.log(`\n== ${name} == status=${res.status} bytes=${body.length} type=${res.headers.get('content-type')}`);
  if (!res.ok) {
    console.log('  BODY:', body.slice(0, 300));
    continue;
  }
  const checks = ['#111111', '#FFFDF5', '#E64980', '#FF922B', 'rx="0"', 'rx="4"', 'rx="5"'];
  for (const c of checks) {
    const n = body.split(c).length - 1;
    if (n) console.log(`  ${c.padEnd(9)} x${n}`);
  }
  writeFileSync(`assets/_remote_${name}.svg`, body);
}
