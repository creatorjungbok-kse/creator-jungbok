// 휴대폰(390px)과 PC(1440px)에서 페이지가 화면 밖으로 넘치는지 검사한다.
// 사용: dist를 띄운 뒤  node tools/test-mobile-overflow.mjs http://localhost:4321
// (playwright가 필요해요. 없으면 NODE_PATH에 전역 설치 경로를 넣어 실행)
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.argv[2] ?? 'http://localhost:4321';
const xml = readFileSync('dist/sitemap-main.xml', 'utf8') + readFileSync('dist/sitemap-benefits.xml', 'utf8');
const paths = [...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
const browser = await chromium.launch();
let fail = 0;
for (const [name, viewport] of [['모바일', { width: 390, height: 844 }], ['PC', { width: 1440, height: 900 }]]) {
  const page = await browser.newPage({ viewport });
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: 'load' });
    const bad = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth <= vw + 1) return null;
      const el = [...document.querySelectorAll('main *')].find((e) => e.getBoundingClientRect().right > vw + 2 && !e.closest('table, pre, [class*="table-wrap"]'));
      return el ? `${el.tagName}.${String(el.className).slice(0, 40)}` : 'page';
    });
    if (bad) { fail++; console.log(`not ok - ${name} ${p}: 화면 밖으로 넘침 (${bad})`); }
  }
  await page.close();
}
await browser.close();
console.log(`# pages ${paths.length} x2, fail ${fail}`);
process.exit(fail ? 1 : 0);
