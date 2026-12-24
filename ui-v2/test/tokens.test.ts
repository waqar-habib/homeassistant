import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrast, over, parse, rgba, tokens, type Env, type RGB } from './css';

const rules = parse(readFileSync('src/styles/tokens.css', 'utf8'));
const t = (env: Env) => tokens(rules, env);

const ENVS: Env[] = [
  { mode: 'dark', tier: 'full' },
  { mode: 'light', tier: 'full' },
  { mode: 'dark', tier: 'lite', device: 'kiosk' },
  { mode: 'dark', tier: 'solid' },
  { mode: 'light', tier: 'solid' },
];

// Text sits on: the canvas, a card, a tile inside a card, the nav bar and a raised sheet.
function surfaces(env: Env): Record<string, RGB> {
  const v = t(env);
  const out: Record<string, RGB> = {};
  for (const canvasName of ['--lg-canvas-a', '--lg-canvas-b']) {
    const canvas = rgba(v[canvasName])[0];
    const card = over(v['--lg-surface-glass'], canvas);
    out[`${canvasName} canvas`] = canvas;
    out[`${canvasName} card`] = card;
    out[`${canvasName} tile`] = over(v['--lg-surface-tile'], card);
    out[`${canvasName} nav`] = over(v['--lg-surface-nav'], canvas);
    out[`${canvasName} sheet`] = over(v['--lg-surface-raised'], canvas);
  }
  return out;
}

const TEXT = ['--lg-text-primary', '--lg-text-secondary', '--lg-text-lighting', '--lg-text-climate', '--lg-text-heat', '--lg-text-security', '--lg-text-alert'];

describe('contrast (WCAG AA, 4.5:1)', () => {
  for (const env of ENVS) {
    it(`${env.mode} ${env.tier}: every text token passes on every surface`, () => {
      const fails: string[] = [];
      for (const [where, bg] of Object.entries(surfaces(env))) {
        for (const name of TEXT) {
          const ratio = contrast(rgba(t(env)[name])[0], bg);
          if (ratio < 4.5) fails.push(`${name} on ${where}: ${ratio.toFixed(2)}`);
        }
      }
      expect(fails).toEqual([]);
    });
    it(`${env.mode} ${env.tier}: text on an active tile and on the alert fill passes`, () => {
      const v = t(env);
      const card = over(v['--lg-surface-glass'], rgba(v['--lg-canvas-a'])[0]);
      const on = over(v['--lg-surface-tile-on'], card);
      expect(contrast(rgba(v['--lg-text-primary'])[0], on)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rgba(v['--lg-on-alert'])[0], rgba(v['--lg-accent-alert'])[0])).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe('tiers', () => {
  it('full tier uses the spec blur and radius', () => {
    const v = t({ mode: 'dark', tier: 'full' });
    expect(v['--lg-blur-nav']).toBe('blur(28px) saturate(180%)');
    expect(v['--lg-blur-card']).toBe('blur(16px) saturate(140%)');
    expect(v['--lg-radius-card']).toBe('20px');
    expect(v['--lg-surface-glass']).toBe('rgba(255, 255, 255, 0.08)');
  });
  it('lite (Redmi Pad 2) drops card blur, caps nav blur and uses opaque-ish surfaces', () => {
    const v = t({ mode: 'dark', tier: 'lite', device: 'kiosk' });
    expect(v['--lg-blur-card']).toBe('none');
    expect(v['--lg-blur-nav']).toBe('blur(8px)');
    expect(v['--lg-surface-glass']).toBe('rgba(20, 28, 45, 0.88)');
    expect(v['--lg-surface-nav']).toBe('rgba(15, 23, 42, 0.94)');
    expect(v['--lg-radius-card']).toBe('16px');
    expect(v['--lg-target']).toBe('56px');
  });

  const noGlass: [string, Env][] = [
    ['solid tier', { mode: 'dark', tier: 'solid' }],
    ['.reduce-transparency class', { mode: 'dark', tier: 'full', reduceClass: true }],
    ['prefers-reduced-transparency', { mode: 'dark', tier: 'full', prefersReduced: true }],
    ['reduce class on the kiosk', { mode: 'dark', tier: 'lite', device: 'kiosk', reduceClass: true }],
  ];
  for (const [name, env] of noGlass) {
    it(`${name} removes every blur and makes surfaces opaque`, () => {
      const v = t(env);
      for (const b of ['--lg-blur-nav', '--lg-blur-card', '--lg-blur-sheet']) expect(v[b]).toBe('none');
      for (const s of ['--lg-surface-glass', '--lg-surface-nav', '--lg-surface-raised', '--lg-surface-tile']) {
        expect(rgba(v[s])[1], s).toBe(1);
      }
    });
  }
  it('light mode reduced transparency is white', () => {
    expect(t({ mode: 'light', tier: 'full', reduceClass: true })['--lg-surface-glass']).toBe('#FFFFFF');
  });
});
