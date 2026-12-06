import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const origin = process.env.APP_ORIGIN;
if (!origin) throw new Error('APP_ORIGIN is required: set it to the URL printed by "npm run preview".');

const outDir = path.resolve('docs/screenshots');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const page = await context.newPage();

const episode = '/podcast/episodes/ep-2629/review';

async function open(state) {
  await page.goto(origin + episode + (state ? '?scene=' + state : ''), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="risk-item-r01"]');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function shot(name) {
  const file = path.join(outDir, name);
  await page.screenshot({ path: file, fullPage: false });
  console.log('saved ' + name);
}

const results = [];

await open('');
await shot('01-default-open8-no-submit.png');
results.push({
  shot: '01-default-open8-no-submit.png',
  openCount: await page.locator('[data-testid="open-count"]').innerText(),
  submitVisible: await page.locator('[data-testid="submit-next"]').count(),
  hint: await page.locator('[data-testid="submit-blocked-hint"]').innerText(),
});

await open('playing');
await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-playing') === 'true');
await page.waitForTimeout(400);
await shot('02-ac1-playing-from-start-minus-3.png');
results.push({
  shot: '02-ac1-playing-from-start-minus-3.png',
  position: await page.locator('[data-testid="player-position"]').innerText(),
  range: await page.locator('[data-testid="player-range"]').innerText(),
});

await open('auth');
await page.waitForSelector('[data-testid="doc-required"]');
await shot('03-ac2-authorized-without-doc.png');
results.push({
  shot: '03-ac2-authorized-without-doc.png',
  required: await page.locator('[data-testid="doc-required"]').innerText(),
  confirmDisabled: await page.locator('[data-testid="confirm-decision"]').getAttribute('disabled'),
});

await open('done');
await page.waitForSelector('[data-testid="submit-next"]');
await page.waitForTimeout(300);
await shot('04-ac3-open0-submit-visible.png');
results.push({
  shot: '04-ac3-open0-submit-visible.png',
  openCount: await page.locator('[data-testid="open-count"]').innerText(),
  submitVisible: await page.locator('[data-testid="submit-next"]').count(),
});

await page.locator('[data-testid="submit-next"]').click();
await page.waitForSelector('[data-testid="submit-result"]');
await page.waitForTimeout(300);
await shot('05-ac3-submitted-next-step.png');
results.push({ shot: '05-ac3-submitted-next-step.png', result: await page.locator('[data-testid="submit-result"]').innerText() });

await open('select');
await page.waitForSelector('[data-testid="manual-quote"]');
await shot('06-manual-select-dialog.png');
results.push({ shot: '06-manual-select-dialog.png', quote: await page.locator('[data-testid="manual-quote"]').innerText() });

await open('manual-created');
await page.waitForSelector('[data-testid="toast"]');
await shot('07-manual-created-employee-mark.png');
results.push({
  shot: '07-manual-created-employee-mark.png',
  toast: await page.locator('[data-testid="toast"]').innerText(),
  openCount: await page.locator('[data-testid="open-count"]').innerText(),
  employeeMarks: await page.locator('mark.risk-mark[data-source="employee"]').count(),
});

await browser.close();
console.log(JSON.stringify(results, null, 2));
