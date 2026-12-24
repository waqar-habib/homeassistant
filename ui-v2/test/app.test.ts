import { beforeEach, describe, expect, it } from 'vitest';
import '../src/main';
import type { HabibAppCard } from '../src/host/habib-card';
import { deep, mount, mockHass } from './helpers';

beforeEach(() => { localStorage.clear(); document.body.innerHTML = ''; });

describe('Lovelace card host', () => {
  it('registers itself for the card picker', () => {
    expect(customElements.get('habib-app-card')).toBeDefined();
    expect((window as any).customCards.map((c: any) => c.type)).toContain('habib-app-card');
  });
  it('rejects a missing or foreign config so HA shows an error card', () => {
    const card = document.createElement('habib-app-card') as HabibAppCard;
    expect(() => card.setConfig(undefined as any)).toThrow();
    expect(() => card.setConfig({ type: 'custom:other' } as any)).toThrow();
  });
  it('renders the shell inside and forwards hass', async () => {
    const card = await mount(mockHass());
    const app = card.shadowRoot!.querySelector('habib-app') as any;
    expect(app).toBeTruthy();
    expect(app.hass).toBeDefined();
    expect(deep(app, '.lg-root')!.getAttribute('data-tier')).toBeTruthy();
  });
});

describe('shell', () => {
  it('follows the HA light or dark theme', async () => {
    const card = await mount(mockHass({ darkMode: false }));
    expect(deep(card, '.lg-root')!.getAttribute('data-mode')).toBe('light');
  });
  it('the Reduce Transparency toggle sets the class and survives a reload', async () => {
    let card = await mount(mockHass());
    const button = deep<HTMLButtonElement>(card, '[data-action="reduce-transparency"]')!;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    await (deep(card, 'habib-app') as any).updateComplete;
    expect(deep(card, '.lg-root')!.classList.contains('reduce-transparency')).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    document.body.innerHTML = '';
    card = await mount(mockHass());
    expect(deep(card, '.lg-root')!.classList.contains('reduce-transparency')).toBe(true);
  });
});
