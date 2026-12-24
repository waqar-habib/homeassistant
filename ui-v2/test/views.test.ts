import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/main';
import { config, deep, deepAll, mockHass, mount, settle } from './helpers';

beforeEach(() => { localStorage.clear(); document.body.innerHTML = ''; history.replaceState(null, '', '/'); });
afterEach(() => vi.useRealTimers());

const entities = (root: Element) => [...new Set(deepAll(root, '[data-entity]').map((n) => n.getAttribute('data-entity')!))];
const tabs = (root: Element) => deepAll(root, '[data-tab]').map((n) => n.getAttribute('data-tab'));
async function open(card: Element, tab: string) {
  deep<HTMLButtonElement>(card, `[data-tab="${tab}"]`)!.click();
  await settle(card);
}
async function everything(card: Element) {
  const seen = new Set(entities(card));
  for (const tab of tabs(card)) {
    await open(card, tab!);
    entities(card).forEach((e) => seen.add(e));
  }
  return [...seen];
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

describe('Waqar (admin)', () => {
  it('has the five tabs and reaches lights, climate, security, appliances and overrides', async () => {
    const card = await mount(mockHass({ user: 'waqar' }));
    expect(tabs(card)).toEqual(['home', 'rooms', 'climate', 'security', 'system']);
    const all = await everything(card);
    for (const id of ['light.indoor_lights', 'light.study_floor_lamp', 'light.nursery_floor_lamp', 'climate.downstairs', 'cover.garage_door', 'lock.living_room_front_door', 'sensor.laundry_dryer_current_status', 'switch.adhan_pause', 'camera.outdoor_front_door_live_view']) {
      expect(all, id).toContain(id);
    }
  });
  it('puts the Nursery last on the Rooms tab', async () => {
    const card = await mount(mockHass({ user: 'waqar' }));
    await open(card, 'rooms');
    const rooms = deepAll(card, '[data-room]').map((n) => n.getAttribute('data-room'));
    expect(rooms.at(-1)).toBe('nursery');
  });
});

describe('Maham (family)', () => {
  it('has three tabs and opens on the calendar with its empty state', async () => {
    const card = await mount(mockHass({ user: 'maham' }));
    expect(tabs(card)).toEqual(['calendar', 'groceries', 'lights']);
    expect(textOf(card)).toContain('No calendar connected');
  });
  it('shows groceries and lights, and nothing about locks, garage, climate or appliances', async () => {
    const card = await mount(mockHass({ user: 'maham' }));
    await open(card, 'groceries');
    expect(textOf(card)).toContain('Milk');
    await open(card, 'lights');
    expect(deepAll(card, '[data-room]').map((n) => n.getAttribute('data-room')).at(-1)).toBe('nursery');
    const all = await everything(card);
    expect(all.filter((e) => /^(lock|cover|climate|sensor\.laundry|sensor\.kitchen|camera)/.test(e))).toEqual([]);
    expect(all).toContain('switch.nursery_hatch_brown_noise');
  });
});

describe('Guest', () => {
  it('has living lights, one volume control and upstairs temperature, and nothing sensitive', async () => {
    const card = await mount(mockHass({ user: 'stranger' }));
    const all = await everything(card);
    expect(all).toContain('light.living_room_lights');
    expect(all).toContain('media_player.living_room_homepod');
    expect(all).toContain('climate.upstairs');
    expect(all.filter((e) => /^(lock|cover|camera|todo|switch|input_boolean|scene)\.|nursery|hatch|sensor\.(laundry|kitchen)/.test(e))).toEqual([]);
    expect(textOf(card)).not.toMatch(/Locked|Unlocked|Garage/);
  });
  it('limits the thermostat to the guest range', async () => {
    const card = await mount(mockHass({ user: 'stranger', states: { 'climate.upstairs': { state: 'cool' } } }));
    const slider = deep<HTMLInputElement>(card, 'habib-climate-capsule')!.shadowRoot!.querySelector('input')!;
    expect([slider.min, slider.max]).toEqual(['68', '76']);
  });
});

describe('never_show is enforced at run time too', () => {
  it('drops the 804 door even if a config that skipped validation lists it', async () => {
    const card = await mount(mockHass({ user: 'waqar' }));
    const app = deep<any>(card, 'habib-app');
    const cfg = config();
    cfg.security.push({ entity: 'lock.804_front_door', kind: 'lock' });
    app.config = cfg;
    await settle(card);
    expect(await everything(card)).not.toContain('lock.804_front_door');
  });
});

describe('navigation shell', () => {
  it('uses the kiosk rail, lite tier and dark mode for the tablet, even on a light theme', async () => {
    const card = await mount(mockHass({ user: 'kiosk', darkMode: false }));
    const root = deep(card, '.lg-root')!;
    expect([root.getAttribute('data-device'), root.getAttribute('data-tier'), root.getAttribute('data-mode')]).toEqual(['kiosk', 'lite', 'dark']);
    expect(deep(card, 'nav')!.getAttribute('data-nav')).toBe('rail');
  });
  it('is responsive (dock or top bar) elsewhere', async () => {
    const card = await mount(mockHass({ user: 'maham' }));
    expect(deep(card, 'nav')!.getAttribute('data-nav')).toBe('auto');
  });
  it('offers Reduce Transparency to every persona', async () => {
    for (const user of ['waqar', 'maham', 'kiosk', 'stranger'] as const) {
      const card = await mount(mockHass({ user }));
      expect(deep(card, '[data-action="reduce-transparency"]'), user).not.toBeNull();
      document.body.innerHTML = '';
    }
  });
  it('guest mode survives a reload and needs a 2-second hold to leave', async () => {
    let card = await mount(mockHass({ user: 'waqar' }));
    deep<HTMLButtonElement>(card, '[data-action="guest-enter"]')!.click();
    await settle(card);
    expect(tabs(card)).toEqual([]);
    document.body.innerHTML = '';
    card = await mount(mockHass({ user: 'waqar' }));
    expect(tabs(card)).toEqual([]);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const exit = () => deep<HTMLButtonElement>(card, '[data-action="guest-exit"]')!;
    exit().click();
    exit().dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(500);
    exit().dispatchEvent(new Event('pointerup'));
    vi.advanceTimersByTime(3000);
    await settle(card);
    expect(tabs(card)).toEqual([]);
    exit().dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(2100);
    await settle(card);
    expect(tabs(card)).toHaveLength(5);
  });
  it('a stranger is not offered a way out of the guest view', async () => {
    const card = await mount(mockHass({ user: 'stranger' }));
    expect(deep(card, '[data-action="guest-exit"]')).toBeNull();
    expect(deep(card, '[data-action="guest-enter"]')).toBeNull();
  });
});

describe('controls', () => {
  it('a security tile does nothing until the second, labelled button', async () => {
    const hass = mockHass({ user: 'waqar' });
    const card = await mount(hass);
    await open(card, 'security');
    const tile = deepAll<any>(card, 'habib-security-tile').find((t) => t.entity === 'lock.living_room_front_door')!;
    deep<HTMLButtonElement>(tile, '[data-action="open-sheet"]')!.click();
    await settle(card);
    expect(hass.calls).toEqual([]);
    expect(deep(tile, 'dialog')!.hasAttribute('open')).toBe(true);
    expect(deep(tile, '[data-action="cancel"]')!.hasAttribute('autofocus')).toBe(true);
    deep<HTMLButtonElement>(tile, '[data-action="cancel"]')!.click();
    await settle(card);
    expect(hass.calls).toEqual([]);
    deep<HTMLButtonElement>(tile, '[data-action="open-sheet"]')!.click();
    await settle(card);
    expect(deep(tile, '[data-action="confirm"]')!.textContent!.trim()).toBe('Unlock');
    deep<HTMLButtonElement>(tile, '[data-action="confirm"]')!.click();
    await settle(card);
    expect(hass.calls).toEqual([{ domain: 'lock', service: 'unlock', data: { entity_id: 'lock.living_room_front_door' } }]);
  });
  it('an override needs a second tap', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const hass = mockHass({ user: 'waqar' });
    const card = await mount(hass);
    await open(card, 'system');
    const row = deepAll<any>(card, 'habib-toggle-row').find((t) => t.entity === 'switch.adhan_pause')!;
    deep<HTMLButtonElement>(row, 'button')!.click();
    await settle(card);
    expect(hass.calls).toEqual([]);
    vi.advanceTimersByTime(600);
    deep<HTMLButtonElement>(row, 'button')!.click();
    await settle(card);
    expect(hass.calls.map((c) => [c.domain, c.service])).toEqual([['switch', 'toggle']]);
  });
  it('media volume and scene chips call their services', async () => {
    const hass = mockHass({ user: 'waqar' });
    const card = await mount(hass);
    deep<HTMLButtonElement>(card, '[data-scene="scene.turn_off_lights"]')!.click();
    const slider = deep<HTMLInputElement>(card, '[data-entity="media_player.living_room_homepod"] input[type="range"]')!;
    slider.value = '25';
    slider.dispatchEvent(new Event('change'));
    await settle(card);
    expect(hass.calls.map((c) => [c.service, c.data.volume_level])).toEqual([['turn_on', undefined], ['volume_set', 0.25]]);
  });
});

describe('layout rules found in screenshot review', () => {
  it('the home summary shows one control per room: no drawer, no repeated heading', async () => {
    const card = await mount(mockHass({ user: 'waqar' }));
    const room = deep<any>(card, 'habib-room-module')!;
    expect(deepAll(room, '[data-action="toggle"]')).toHaveLength(1);
    expect(deep(room, '[data-action="drawer"]')).toBeNull();
    expect(deep(room, 'h3')).toBeNull();
    expect(deep(room, 'habib-glass-surface')).toBeNull();
    expect(deep(card, '[data-room="living_room"]')).not.toBeNull();
  });
  it('appliance details have no stray separator', async () => {
    const card = await mount(mockHass({ user: 'waqar' }));
    const washer = deepAll(card, 'habib-appliance-card')[0];
    const line = washer.shadowRoot!.querySelector('.sub')!.textContent!.replace(/\s+/g, ' ').trim();
    expect(line).toBe('Remote start off');
  });
  it('tabs and tool buttons keep their names for screen readers', async () => {
    const card = await mount(mockHass({ user: 'maham' }));
    expect(deep(card, '[data-action="reduce-transparency"]')!.textContent).toContain('Reduce transparency');
    expect(deep(card, '[data-action="reduce-transparency"]')!.classList.contains('tool')).toBe(true);
  });
});
