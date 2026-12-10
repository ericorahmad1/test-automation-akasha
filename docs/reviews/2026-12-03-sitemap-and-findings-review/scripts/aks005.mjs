import { createRequire } from 'node:module';
import { join } from 'node:path';
const [projectDir, outDir] = process.argv.slice(2);
const { chromium } = createRequire(join(projectDir, 'package.json'))('@playwright/test');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 AkashaQA/1.0';
const browser = await chromium.launch();
const out = [];
for (let attempt = 1; attempt <= 2; attempt++) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, userAgent: UA });
  const page = await ctx.newPage();
  await page.goto('https://www.akashayogaacademy.com/challenge-page/33418045-401b-4a21-91fa-b3185daf7a5b', { waitUntil: 'load', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  const link = page.locator('a').filter({ hasText: /go to the app/i }).first();
  const href = await link.getAttribute('href');
  const responses = [];
  page.on('response', (r) => { if (r.request().isNavigationRequest() && r.frame() === page.mainFrame()) responses.push(`${r.status()} ${r.url().slice(0, 120)}`); });
  const [popup] = await Promise.all([page.waitForEvent('popup', { timeout: 8000 }).catch(() => null), link.click()]);
  const target = popup ?? page;
  await target.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
  await target.waitForTimeout(3000);
  const text = (await target.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
  await target.screenshot({ path: join(outDir, 'screenshots', `AKS-005-click-attempt${attempt}.png`) });
  out.push({ attempt, href, openedInNewTab: !!popup, finalUrl: target.url(), navigations: responses, text });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 2));
await browser.close();
