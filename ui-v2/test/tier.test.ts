import { describe, expect, it } from 'vitest';
import { resolveMode, resolveTier, runningBuild } from '../src/core/tier';

const base = { reduceToggle: false, prefersReduced: false, supportsBlur: true };

describe('resolveTier', () => {
  it('defaults to full', () => expect(resolveTier(base)).toBe('full'));
  it('uses the persona tier (kiosk)', () => expect(resolveTier({ ...base, personaTier: 'lite' })).toBe('lite'));
  it('the in-app toggle beats the persona tier', () =>
    expect(resolveTier({ ...base, personaTier: 'lite', reduceToggle: true })).toBe('solid'));
  it('the OS preference gives solid', () => expect(resolveTier({ ...base, prefersReduced: true })).toBe('solid'));
  it('no backdrop-filter support gives solid', () => expect(resolveTier({ ...base, supportsBlur: false })).toBe('solid'));
});

describe('resolveMode', () => {
  it('follows the HA theme', () => {
    expect(resolveMode(false, 'full')).toBe('light');
    expect(resolveMode(true, 'full')).toBe('dark');
    expect(resolveMode(undefined, 'full')).toBe('dark');
  });
  it('kiosk tier is always dark', () => expect(resolveMode(false, 'lite')).toBe('dark'));
});

describe('runningBuild', () => {
  it('reads the hash from the bundle file name', () =>
    expect(runningBuild('http://ha.local:8123/local/ui-v2/habib-ui.Ab3_x-9Z.js')).toBe('Ab3_x-9Z'));
  it('is empty in the dev server', () => expect(runningBuild('http://localhost:5173/src/main.ts')).toBe(''));
});
