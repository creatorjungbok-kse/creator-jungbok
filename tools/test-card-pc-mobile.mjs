// 본문 카드가 PC용·모바일용으로 나뉘어 있는지 검사한다.
// 카드(…-card-N…)는 <picture>(PC는 source, 모바일은 img)로 넣어야 한다.
// 2026-11-29 이후 글은 실패 처리, 그 전 글은 아직 바꾸는 중이라 목록만 보여 준다.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = 'src/content/articles';
let fail = 0, todo = [];
for (const cat of readdirSync(root)) {
  for (const f of readdirSync(join(root, cat)).filter((x) => x.endsWith('.md'))) {
    const t = readFileSync(join(root, cat, f), 'utf8');
    const date = (t.match(/^datePublished:\s*(\S+)/m) || [])[1] || '';
    const imgs = [...t.matchAll(/(<picture>\s*<source[^>]*>\s*)?<img src="\/images\/articles\/[^"]*-card-\d[^"]*"/g)];
    const bare = imgs.filter((m) => !m[1]).length;
    if (!bare) continue;
    if (date >= '2026-11-29') { fail++; console.log(`not ok - ${cat}/${f}: PC/모바일 카드 분리 안 됨 ${bare}장`); }
    else todo.push(`${cat}/${f}(${bare})`);
  }
}
console.log(`# 아직 바꿀 예전 글 ${todo.length}편`);
console.log(`# fail ${fail}`);
process.exit(fail ? 1 : 0);
