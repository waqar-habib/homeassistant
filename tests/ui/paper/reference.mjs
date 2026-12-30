// Draws the tablet's standard pages (docs/design/paper/tablet-standard.json) with made-up data, saves the reference pictures and prints where
// everything sits. No Home Assistant is contacted. Usage: PW=<folder with playwright-core> CHROMIUM=<path> node tests/ui/paper/reference.mjs [folder] [geometry.json]
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, extname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..'), out = process.argv[2] || join(root, 'docs/design/paper'), dump = process.argv[3];
const pw = createRequire(join(resolve(process.env.PW || '.'), 'x.js'))(process.env.CHROMIUM ? 'playwright-core' : 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404).end(); }
}).listen(0);
await new Promise((r) => server.once('listening', r));
const standard = JSON.parse(await readFile(join(root, 'docs/design/paper/tablet-standard.json'), 'utf8'));
const url = `http://localhost:${server.address().port}/tests/ui/paper/harness.html?user=820%20Kiosk&zoom=1.1&saved=${encodeURIComponent(JSON.stringify({ habib_paper: standard }))}`;
const browser = await pw.chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ['--no-sandbox', '--disable-gpu'] } : {});
await mkdir(out, { recursive: true });
const geometry = {};
for (const [name, id] of [['home', 'today'], ['favorites', 'favorites'], ['climate', 'climate'], ['lights', 'rooms'], ['security', 'security'], ['outside', 'outside'], ['house', 'house'], ['appliances', 'appliances'], ['arrange', 'favorites']]) {
  const page = await (await browser.newContext({ viewport: { width: 1138, height: 711 }, deviceScaleFactor: 1.25 })).newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.clock.setFixedTime(new Date('2026-12-29T20:40:00'));
  await page.goto(url);
  await page.waitForFunction(() => window.ready);
  await page.evaluate(([to, edit]) => { window.card.go(to); if (edit) window.card.arrange(true); }, [id, name === 'arrange']);
  await page.waitForTimeout(1500);
  geometry[name] = await page.evaluate(() => {
    const r = window.card.shadowRoot, box = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
    const one = (s) => (r.querySelector(s) ? box(r.querySelector(s)) : null), many = (s) => [...r.querySelectorAll(s)].map(box);
    return { header: one('.top'), title: one('.title'), pills: many('.pills .chip'), nav: many('.nav .chip, .nav .pill'), board: one('.board'), rail: one('.rail'), clock: one('.rail .clock'), tabs: one('.rail .tabs'), tabButtons: many('.rail .tabs button').length ? many('.rail .tabs button')[0] : null, tools: one('.rail .tools'), add: one('.rail .add'),
      widgets: [...r.querySelectorAll('.board article[data-module]')].map((a) => ({ id: a.dataset.module, box: box(a), shade: a.dataset.shade ?? null, k: a.parentElement.classList.contains('slot') ? a.style.getPropertyValue('--s') : r.querySelector('.board').style.getPropertyValue('--s'), dense: a.classList.contains('dense') || r.querySelector('.board').classList.contains('dense'), showAll: !!a.querySelector('.rest') })) };
  });
  await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 80 });
  if (errors.length) { console.error(name, errors); process.exitCode = 1; }
  await page.context().close();
}
if (dump) await writeFile(dump, JSON.stringify(geometry, null, 1));
for (const [name, g] of Object.entries(geometry)) console.log(name, 'board', JSON.stringify(g.board), '\n ', g.widgets.map((w) => `${w.id}[${w.box.map(Math.round)}] s${w.shade} k${w.k}${w.dense ? ' dense' : ''}${w.showAll ? ' ShowAll' : ''}`).join('\n  '));
const g = geometry.home; console.log('chrome', JSON.stringify({ header: g.header, title: g.title, pills: g.pills, nav: g.nav, rail: g.rail, clock: g.clock, tabs: g.tabs, tab: g.tabButtons, tools: g.tools, add: g.add }));
await browser.close(); server.close();
