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
    Object.assign(entry, await page.evaluate(({ min, name }) => {
      const small = [];
      const problems = [];
      const truncated = [];
      let blurred = 0;
      let nav;
      let firstAppliance;
      const blocks = [];
      const walk = (root) => {
        for (const el of root.querySelectorAll('*')) {
          if (el.shadowRoot) walk(el.shadowRoot);
          const style = getComputedStyle(el);
          const box0 = el.getBoundingClientRect();
          if (el.localName === 'nav') nav = box0;
          if (el.localName === 'habib-camera-card') {
            const picture = el.shadowRoot.querySelector('img, .blank');
            if (picture && picture.getBoundingClientRect().width < box0.width * 0.85) problems.push('camera picture does not fill its card');
          }
          // Top-level cards and the glance line must never sit on top of each other.
          if (((el.localName === 'habib-glass-surface' && !el.hasAttribute('nested')) || el.matches('.row.wide')) && box0.width && box0.height) {
            blocks.push({ box: box0, label: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 20) || el.localName });
          }
          if (el.localName === 'habib-appliance-card' && !firstAppliance) firstAppliance = box0;
          if (el.scrollWidth - el.clientWidth > 1 && el.clientWidth > 1 /* 1px = screen-reader-only text */ && !['HTML', 'BODY', 'INPUT'].includes(el.tagName)) {
            if (style.textOverflow === 'ellipsis') truncated.push(el.textContent.trim().slice(0, 30));
            else if (style.overflowX !== 'visible') problems.push(`clipped sideways: ${el.localName}.${el.className}`);
          }
          if (el.localName === 'dialog' && el.open) {
            const alpha = Number((style.backgroundColor.match(/[\d.]+/g) ?? [])[3] ?? 1);
            if (alpha < 0.95) problems.push(`sheet is see-through (alpha ${alpha})`);
          }
          if (el.localName === 'habib-glass-surface' && (style.backdropFilter || style.webkitBackdropFilter || 'none') !== 'none') blurred++;
          if (el.matches('button, input')) {
            const box = el.getBoundingClientRect();
            if (box.width && box.height && box.height < min - 0.5) small.push(`${el.localName} ${(el.textContent || el.type).trim().slice(0, 30)} ${Math.round(box.width)}x${Math.round(box.height)}`);
          }
        }
      };
      walk(document);
      const page = document.documentElement;
      for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
          const a = blocks[i].box;
          const b = blocks[j].box;
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) problems.push(`cards overlap: ${blocks[i].label} / ${blocks[j].label}`);
        }
      }
      if (name.startsWith('07') && new Set(blocks.map((b) => Math.round(b.box.left))).size < 3) problems.push('the wide screen uses fewer than 3 columns');
      // Phones: the tab dock floats at the bottom (DESIGN_SPEC 3.1).
      if (innerWidth < 900 && nav && /waqar|maham/.test(name)) {
        if (nav.top < innerHeight / 2) problems.push(`dock is not at the bottom (top ${Math.round(nav.top)} of ${innerHeight})`);
        if (nav.height > 80) problems.push(`dock wraps (height ${Math.round(nav.height)})`);
      }
      if (name === '07-waqar-mac-home' && !(firstAppliance && firstAppliance.top < innerHeight)) problems.push('appliances are below the first screen');
      if (page.scrollWidth > innerWidth) problems.push('page scrolls sideways');
      if (name.includes('kiosk') && page.scrollHeight > innerHeight) problems.push('the tablet page scrolls');
      return { overflowY: page.scrollHeight - innerHeight, blurredSurfaces: blurred, smallTargets: small.filter((s) => !s.includes('checkbox')).slice(0, 12), truncated, problems };
    }, { min: shot.kiosk ? 56 : 44, name: shot.name }));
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
if (report.some((r) => r.failed || r.problems?.length || r.errors.length || r.smallTargets?.length)) process.exit(1);
