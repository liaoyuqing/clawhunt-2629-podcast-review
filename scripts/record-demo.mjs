import { chromium } from 'playwright';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const origin = process.env.APP_ORIGIN;
if (!origin) throw new Error('APP_ORIGIN is required: set it to the URL printed by "npm run preview".');

const mediaDir = path.resolve('docs/media');
await mkdir(mediaDir, { recursive: true });

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: mediaDir, size: { width: 1280, height: 800 } },
  locale: 'zh-CN',
});
const page = await context.newPage();

await page.goto(origin + '/podcast/episodes/ep-2629/review', { waitUntil: 'networkidle' });
await page.waitForSelector('[data-testid="risk-play-r01"]');
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);

const before = await page.evaluate(() => ({
  position: document.querySelector('[data-testid="player-position"]')?.textContent,
  range: document.querySelector('[data-testid="player-range"]')?.textContent,
}));

await page.locator('[data-testid="risk-play-r01"]').click();
await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-playing') === 'true');

const samples = [];
const started = Date.now();
while (Date.now() - started < 15000) {
  const sample = await page.evaluate(() => ({
    position: document.querySelector('[data-testid="player-position"]')?.textContent ?? '',
    playing: document.querySelector('[data-testid="player-position"]')?.getAttribute('data-playing'),
    caption: document.querySelector('[data-testid="player-range"]')?.textContent ?? '',
  }));
  samples.push({ t: Date.now() - started, ...sample });
  if (sample.playing === 'false') break;
  await page.waitForTimeout(700);
}

await page.waitForTimeout(1200);
const video = page.video();
await context.close();
await browser.close();

const generated = await video.path();
const target = path.join(mediaDir, 'ac1-playback-12s-to-18s.webm');
await rm(target, { force: true });
await rename(generated, target);
const info = await stat(target);

console.log(JSON.stringify({ before, samples, video: path.relative(process.cwd(), target), bytes: info.size }, null, 2));
