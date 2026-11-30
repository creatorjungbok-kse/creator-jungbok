// 본문 카드가 PC용·모바일용으로 나뉘어 있는지 검사한다.
// 카드(…-card-N…)는 <picture>(PC는 source, 모바일은 img)로 넣어야 한다. 모든 글에 적용.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const root = 'src/content/articles';
let fail = 0, n = 0;
for (const cat of readdirSync(root)) {
  for (const f of readdirSync(join(root, cat)).filter((x) => x.endsWith('.md'))) {
    const t = readFileSync(join(root, cat, f), 'utf8');
    if (/!\[[^\]]*\]\(\/images\/articles\/[^)]*-card-\d[^)]*\)/.test(t)) { fail++; console.log(`not ok - ${cat}/${f}: 마크다운 카드 이미지(PC/모바일 분리 안 됨)`); }
    for (const m of t.matchAll(/(<picture>\s*<source[^>]*srcset="([^"]+)"[^>]*>\s*)?<img src="(\/images\/articles\/[^"]*-card-\d[^"]*)"/g)) {
      n++;
      if (!m[1]) { fail++; console.log(`not ok - ${cat}/${f}: PC/모바일 카드 분리 안 됨 ${m[3]}`); continue; }
      for (const p of [m[2], m[3]]) if (!existsSync('public' + p)) { fail++; console.log(`not ok - ${cat}/${f}: 파일 없음 ${p}`); }
    }
  }
}
console.log(`# 카드 ${n}장 검사`);
console.log(`# fail ${fail}`);
process.exit(fail ? 1 : 0);
