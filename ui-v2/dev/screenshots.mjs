// Screenshots of the mock harness plus a few layout checks. Run in CI (needs Playwright browsers).
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, webkit } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'warn' });
await server.listen();
mkdirSync('screens', { recursive: true });

// Sizes are CSS pixels. The Redmi Pad 2 viewport has not been measured yet, so two likely values are used.
const PHONE = [430, 932];
const MAHAM = [440, 956];
const MAC = [1440, 900];
const shots = [
  { name: '01-kiosk-1280x800', engine: chromium, size: [1280, 800], query: 'user=kiosk', kiosk: true },
  { name: '02-kiosk-1098x686', engine: chromium, size: [1098, 686], query: 'user=kiosk', kiosk: true },
  { name: '03-kiosk-doorbell', engine: chromium, size: [1280, 800], query: 'user=kiosk&ring=1', kiosk: true },
  { name: '04-kiosk-cameras', engine: chromium, size: [1280, 800], query: 'user=kiosk', tab: 'cameras', kiosk: true },
  { name: '05-waqar-iphone-home', engine: webkit, size: PHONE, query: 'user=waqar', full: true },
  { name: '06-waqar-iphone-rooms', engine: webkit, size: PHONE, query: 'user=waqar', tab: 'rooms' },
  { name: '07-waqar-mac-home', engine: webkit, size: MAC, query: 'user=waqar' },
  { name: '08-waqar-mac-light', engine: webkit, size: MAC, query: 'user=waqar&dark=0' },
  { name: '09-waqar-garage-confirm', engine: webkit, size: PHONE, query: 'user=waqar', tab: 'security', click: '[data-entity="cover.garage_door"] [data-action="open-sheet"]' },
  { name: '10-maham-calendar', engine: webkit, size: MAHAM, query: 'user=maham' },
  { name: '11-maham-lights', engine: webkit, size: MAHAM, query: 'user=maham', tab: 'lights' },
  { name: '12-maham-nursery-armed', engine: webkit, size: MAHAM, query: 'user=maham', tab: 'lights', click: '[data-entity="light.nursery_lights"] [data-action="toggle"]' },
  { name: '13-maham-groceries-light', engine: webkit, size: MAHAM, query: 'user=maham&dark=0', tab: 'groceries' },
  { name: '14-guest', engine: webkit, size: PHONE, query: 'user=stranger', full: true },
  { name: '15-reduce-transparency', engine: webkit, size: PHONE, query: 'user=waqar', click: '[data-action="reduce-transparency"]' },
];

const report = [];
for (const shot of shots) {
  const browser = await shot.engine.launch();
  const context = await browser.newContext({ viewport: { width: shot.size[0], height: shot.size[1] }, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const entry = { name: shot.name, errors };
  try {
    await page.goto(`http://localhost:5199/?${shot.query}`);
    await page.locator('.lg-root').waitFor();
    if (shot.tab) await page.locator(`[data-tab="${shot.tab}"]`).click();
    if (shot.click) await page.locator(shot.click).first().click();
    await page.waitForTimeout(600);
    Object.assign(entry, await page.evaluate((min) => {
      const small = [];
      let blurred = 0;
      const walk = (root) => {
        for (const el of root.querySelectorAll('*')) {
          if (el.shadowRoot) walk(el.shadowRoot);
          const style = getComputedStyle(el);
          if (el.localName === 'habib-glass-surface' && (style.backdropFilter || style.webkitBackdropFilter || 'none') !== 'none') blurred++;
          if (el.matches('button, input')) {
            const box = el.getBoundingClientRect();
            if (box.width && box.height && box.height < min - 0.5) small.push(`${el.localName} ${(el.textContent || el.type).trim().slice(0, 30)} ${Math.round(box.width)}x${Math.round(box.height)}`);
          }
        }
      };
      walk(document);
      const page = document.documentElement;
      return { overflowX: page.scrollWidth - innerWidth, overflowY: page.scrollHeight - innerHeight, blurredSurfaces: blurred, smallTargets: small.slice(0, 12) };
    }, shot.kiosk ? 56 : 44));
    await page.screenshot({ path: `screens/${shot.name}.jpg`, type: 'jpeg', quality: 70, fullPage: Boolean(shot.full) });
  } catch (error) {
    entry.failed = String(error).slice(0, 300);
  }
  report.push(entry);
  await browser.close();
}
await server.close();
writeFileSync('screens/report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.some((r) => r.failed)) process.exit(1);
