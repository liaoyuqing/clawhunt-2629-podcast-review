import { chromium } from 'playwright';
const origin = process.env.APP_ORIGIN;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
const out = {};
await p.goto(origin + '/podcast/episodes/ep-2629/review', { waitUntil: 'networkidle' });
await p.waitForSelector('[data-testid="risk-item-r01"]');
await p.waitForTimeout(400);
out.layout = await p.evaluate(() => {
  const box = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
  return {
    viewport: { w: innerWidth, h: innerHeight },
    docScrollWidth: document.documentElement.scrollWidth,
    docScrollHeight: document.documentElement.scrollHeight,
    header: box('.page-head'),
    leftCol: box('.left-col'),
    player: box('.player'),
    transcriptPanel: box('.left-col > .panel'),
    rightPanel: box('.review-grid > .panel:last-child'),
    openBadge: box('[data-testid="open-count"]'),
    notice: box('[data-testid="ai-notice"]'),
    transcriptBody: box('[data-testid="transcript"]'),
    lastRiskItem: box('[data-testid="risk-item-r08"]'),
  };
});
out.text = await p.evaluate(() => ({
  title: document.title,
  open: document.querySelector('[data-testid="open-count"]')?.textContent,
  badgeCount: document.querySelectorAll('[data-testid^="risk-item-"]').length,
  transcriptHeight: document.querySelector('[data-testid="transcript"]')?.clientHeight,
  transcriptScrollHeight: document.querySelector('[data-testid="transcript"]')?.scrollHeight,
}));
await b.close();
console.log(JSON.stringify(out, null, 2));
