import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/main';
import type { MockHass } from '../dev/mock-hass';
import { deep, deepAll, mockHass, mount, settle } from './helpers';

beforeEach(() => { localStorage.clear(); document.body.innerHTML = ''; history.replaceState(null, '', '/'); });
afterEach(() => vi.useRealTimers());

const DING = 'event.outdoor_front_door_ding';
const entities = (root: Element) => deepAll(root, '[data-entity]').map((n) => n.getAttribute('data-entity')!);
async function open(card: Element, tab: string) {
  deep<HTMLButtonElement>(card, `[data-tab="${tab}"]`)!.click();
  await settle(card);
}
const textOf = (root: Element) => {
  const out: string[] = [];
  const walk = (n: Node) => {
    if (n.nodeType === 3) out.push(n.textContent ?? '');
    if ((n as Element).shadowRoot) walk((n as Element).shadowRoot!);
    if ((n as Element).localName !== 'style') n.childNodes.forEach(walk);
  };
  walk(root);
  return out.join(' ').replace(/\s+/g, ' ');
};
async function push(card: any, hass: MockHass, id: string, state: string) {
  hass.states = { ...hass.states, [id]: { ...hass.states[id], state } };
  card.hass = { ...hass };
  await settle(card);
}
const kiosk = () => mockHass({ user: 'kiosk' });
const popupOpen = (card: Element) => deep(card, 'habib-doorbell-popup')!.shadowRoot!.querySelector('dialog')!.hasAttribute('open');

describe('kiosk home', () => {
  it('has a rail with home, cameras and media', async () => {
    const card = await mount(kiosk());
    expect(deepAll(card, '[data-tab]').map((n) => n.getAttribute('data-tab'))).toEqual(['home', 'cameras', 'media']);
  });
  it('shows scenes, room lights, groceries, calendar, status, weather and next prayer', async () => {
    const card = await mount(kiosk());
    const seen = entities(card);
    for (const id of ['scene.turn_off_lights', 'light.living_room_lights', 'light.outdoor_lights', 'weather.forecast_home', 'sensor.next_prayer']) expect(seen, id).toContain(id);
    const text = textOf(card);
    for (const part of ['Milk', 'No calendar connected', 'On battery 49%', 'Idle', 'Fajr']) expect(text, part).toContain(part);
  });
  it('has nothing from the Nursery', async () => {
    const card = await mount(kiosk());
    expect(entities(card).filter((e) => /nursery|story_time|noor/.test(e))).toEqual([]);
  });
  it('shows doors and climate as status only', async () => {
    const card = await mount(kiosk());
    expect(entities(card)).toContain('lock.living_room_front_door');
    expect(deep(card, '[data-action="open-sheet"]')).toBeNull();
    expect(deepAll(card, 'habib-climate-capsule')).toHaveLength(2);
    expect(deepAll(card, 'habib-climate-capsule input')).toHaveLength(0);
  });
  it('lists only appliances that are running or done', async () => {
    const card = await mount(kiosk());
    const shown = entities(card).filter((e) => /laundry|kitchen_(dishwasher|oven|microwave)|litter/.test(e));
    expect(shown).toEqual(['sensor.laundry_dryer_current_status']);
  });
  it('gets the forecast by subscription and shows three days', async () => {
    const hass = kiosk();
    const card = await mount(hass);
    expect(hass.subscriptions.map((s) => s.msg.type)).toContain('weather/subscribe_forecast');
    expect(deepAll(card, '[data-role="forecast-day"]')).toHaveLength(3);
  });
  it('flags the daytime wake setting when it is off', async () => {
    const card = await mount(mockHass({ user: 'kiosk', states: { 'input_boolean.kiosk_sustained_wake': { state: 'off' } } }));
    expect(textOf(card)).toContain('Day wake off');
  });
  it('tells a tablet held upright to turn', async () => {
    const card = await mount(kiosk());
    expect(deep(card, '[data-role="rotate"]')!.textContent).toContain('landscape');
  });
});

describe('kiosk parity slots (Q7)', () => {
  it('shows both cameras on their tab', async () => {
    const card = await mount(kiosk());
    await open(card, 'cameras');
    expect(entities(card)).toEqual(expect.arrayContaining(['camera.outdoor_front_door_live_view', 'camera.garage_door_camera']));
  });
  it('controls volume and opens the media browser', async () => {
    const card = await mount(kiosk());
    await open(card, 'media');
    expect(entities(card)).toContain('media_player.living_room_homepod');
    const moved = vi.fn();
    window.addEventListener('location-changed', moved, { once: true });
    deep<HTMLButtonElement>(card, '[data-action="browse-media"]')!.click();
    expect(location.pathname).toBe('/media-browser/browser');
    expect(moved).toHaveBeenCalled();
  });
});

describe('doorbell pop-up', () => {
  it('stays closed for an old ring', async () => {
    expect(popupOpen(await mount(kiosk()))).toBe(false);
  });
  it('opens on a ring, on any tab, closes on Dismiss and does not reopen for the same ring', async () => {
    const hass = kiosk();
    const card = await mount(hass);
    await open(card, 'media');
    const ring = new Date().toISOString();
    await push(card, hass, DING, ring);
    expect(popupOpen(card)).toBe(true);
    deep<HTMLButtonElement>(card, '[data-action="dismiss-doorbell"]')!.click();
    await settle(card);
    expect(popupOpen(card)).toBe(false);
    await push(card, hass, 'weather.forecast_home', 'sunny');
    expect(popupOpen(card)).toBe(false);
  });
  it('closes by itself after 60 seconds', async () => {
    const hass = kiosk();
    const card = await mount(hass);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await push(card, hass, DING, new Date().toISOString());
    expect(popupOpen(card)).toBe(true);
    vi.advanceTimersByTime(60_100);
    await settle(card);
    expect(popupOpen(card)).toBe(false);
  });
  it('ignores the entity going unavailable', async () => {
    const hass = kiosk();
    const card = await mount(hass);
    await push(card, hass, DING, 'unavailable');
    expect(popupOpen(card)).toBe(false);
  });
});
