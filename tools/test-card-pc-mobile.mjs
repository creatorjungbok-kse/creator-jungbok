// 본문 카드가 PC용·모바일용으로 나뉘어 있는지 검사한다.
// 카드(…-card-N…)는 <picture>(PC는 source, 모바일은 img)로 넣어야 한다. 모든 글에 적용.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const roots = ['src/content/articles', 'src/content/benefits'];
let fail = 0, n = 0;
const files = [];
for (const root of roots) for (const e of readdirSync(root, { withFileTypes: true })) {
  if (e.isDirectory()) for (const f of readdirSync(join(root, e.name))) { if (f.endsWith('.md')) files.push([e.name, join(root, e.name, f)]); }
  else if (e.name.endsWith('.md')) files.push([root.split('/').pop(), join(root, e.name)]);
}
for (const [cat, p] of files) {
  {
    const f = p.split('/').pop();
    const t = readFileSync(p, 'utf8');
    if (/!\[[^\]]*\]\(\/images\/articles\/[^)]*-card-\d[^)]*\)/.test(t)) { fail++; console.log(`not ok - ${cat}/${f}: 마크다운 카드 이미지(PC/모바일 분리 안 됨)`); }
    for (const m of t.matchAll(/(<picture>\s*<source[^>]*srcset="([^"]+)"[^>]*>\s*)?<img src="(\/images\/articles\/[^"]*(?:-card-\d[^"]*|-m\.webp))"/g)) {
      n++;
      if (!m[1]) { fail++; console.log(`not ok - ${cat}/${f}: PC/모바일 카드 분리 안 됨 ${m[3]}`); continue; }
      for (const p of [m[2], m[3]]) if (!existsSync('public' + p)) { fail++; console.log(`not ok - ${cat}/${f}: 파일 없음 ${p}`); }
    }
  }
}
console.log(`# 카드 ${n}장 검사`);
console.log(`# fail ${fail}`);
process.exit(fail ? 1 : 0);
