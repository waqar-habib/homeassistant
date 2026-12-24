import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/components';
import { ActionRunner, type Policy } from '../src/core/actions';
import { createMockHass, type MockHass, type MockOptions } from '../dev/mock-hass';
import { deep, deepAll, settle } from './helpers';

beforeEach(() => { document.body.innerHTML = ''; });
afterEach(() => { vi.useRealTimers(); });

function env(opts: MockOptions = {}) {
  const hass = createMockHass(opts);
  const policy: Policy = { writable: new Set(Object.keys(hass.states)), neverShow: new Set(), isolated: new Set(['light.nursery_lights', 'switch.nursery_hatch_brown_noise']) };
  return { hass, runner: new ActionRunner(() => hass, () => policy) };
}
async function make<T extends HTMLElement = any>(tag: string, props: Record<string, unknown>): Promise<T> {
  const el = Object.assign(document.createElement(tag), props) as unknown as T;
  document.body.appendChild(el);
  await settle(el);
  return el;
}
async function refresh(el: any, hass: MockHass) {
  el.hass = { ...hass };
  await settle(el);
}
const text = (el: Element) => (el.shadowRoot!.textContent ?? '').replace(/\s+/g, ' ').trim();
const click = async (el: any, selector: string) => { deep<HTMLButtonElement>(el, selector)!.click(); await settle(el); };
function change(el: any, selector: string, value: number) {
  const input = deep<HTMLInputElement>(el, selector)!;
  input.value = String(value);
  input.dispatchEvent(new Event('change'));
}

describe('habib-glass-surface', () => {
  it('defaults to level 3 and switches off blur when nested', async () => {
    const outer = await make('habib-glass-surface', {});
    const inner = document.createElement('habib-glass-surface');
    outer.appendChild(inner);
    await settle(outer);
    expect(outer.getAttribute('level')).toBe('3');
    expect(outer.hasAttribute('nested')).toBe(false);
    expect(inner.hasAttribute('nested')).toBe(true);
  });
});

describe('habib-light-tile', () => {
  it('toggles an ordinary lamp with one tap', async () => {
    const { hass, runner } = env();
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.living_room_buffet' });
    expect(text(el)).toContain('Buffet Lamp');
    await click(el, '[data-action="toggle"]');
    expect(hass.calls).toEqual([{ domain: 'light', service: 'toggle', data: { entity_id: 'light.living_room_buffet' } }]);
  });
  it('a Nursery lamp arms first and acts on a second, later tap', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { hass, runner } = env();
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.nursery_floor_lamp' });
    await click(el, '[data-action="toggle"]');
    expect(hass.calls).toEqual([]);
    expect(text(el)).toContain('Tap again to turn on');
    await click(el, '[data-action="toggle"]');
    expect(hass.calls, 'double tap').toEqual([]);
    vi.advanceTimersByTime(600);
    await click(el, '[data-action="toggle"]');
    expect(hass.calls).toHaveLength(1);
  });
  it('the armed state times out on screen', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { hass, runner } = env();
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.nursery_floor_lamp' });
    await click(el, '[data-action="toggle"]');
    vi.advanceTimersByTime(4100);
    await settle(el);
    expect(text(el)).not.toContain('Tap again');
  });
  it('a Nursery brightness change waits for Apply', async () => {
    const { hass, runner } = env({ states: { 'light.nursery_floor_lamp': { state: 'on' } } });
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.nursery_floor_lamp' });
    await click(el, '[data-action="drawer"]');
    change(el, 'input[data-role="brightness"]', 40);
    await settle(el);
    expect(hass.calls).toEqual([]);
    await click(el, '[data-action="apply"]');
    expect(hass.calls).toEqual([{ domain: 'light', service: 'turn_on', data: { brightness_pct: 40, entity_id: 'light.nursery_floor_lamp' } }]);
  });
  it('drawer sends brightness and colour temperature where supported', async () => {
    const { hass, runner } = env();
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.living_room_buffet' });
    await click(el, '[data-action="drawer"]');
    change(el, 'input[data-role="brightness"]', 55);
    change(el, 'input[data-role="kelvin"]', 3000);
    await settle(el);
    expect(hass.calls.map((c) => c.data)).toEqual([
      { brightness_pct: 55, entity_id: 'light.living_room_buffet' },
      { color_temp_kelvin: 3000, entity_id: 'light.living_room_buffet' },
    ]);
  });
  it('an on/off lamp has no drawer', async () => {
    const { hass, runner } = env();
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.kitchen_ceiling' });
    expect(deep(el, '[data-action="drawer"]')).toBeNull();
  });
  it('an offline lamp keeps its place with a muted badge and cannot be tapped', async () => {
    const { hass, runner } = env();
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.guest_room_lamp' });
    expect(text(el)).toContain('Offline');
    expect(deep<HTMLButtonElement>(el, '[data-action="toggle"]')!.disabled).toBe(true);
  });
  it('says so when the lamp does not respond within 10 seconds', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { hass, runner } = env();
    hass.callService = async () => {};
    const el = await make('habib-light-tile', { hass: { ...hass }, runner, entity: 'light.living_room_buffet' });
    await click(el, '[data-action="toggle"]');
    expect(deep(el, '.tile')!.getAttribute('data-pending')).toBe('true');
    vi.advanceTimersByTime(10_100);
    await settle(el);
    expect(text(el)).toContain("Didn't respond");
  });
  it('contains a render error to its own box', async () => {
    const { hass, runner } = env();
    const el = await make('habib-light-tile', { hass: { ...hass, states: { 'light.x': { entity_id: 'light.x', state: 'on', get attributes(): never { throw new Error('boom'); } } } }, runner, entity: 'light.x' });
    expect(text(el)).toContain("Couldn't show this");
  });
});

describe('habib-climate-capsule', () => {
  const capsule = (hass: MockHass, runner: ActionRunner, entity: string, extra = {}) =>
    make('habib-climate-capsule', { hass: { ...hass }, runner, entity, holdEntity: `input_datetime.climate_hold_until_${entity.split('.')[1]}`, ...extra });

  it('has two handles in heat_cool and writes both on release', async () => {
    const { hass, runner } = env();
    const el = await capsule(hass, runner, 'climate.downstairs');
    expect(deepAll(el, 'input[type="range"]')).toHaveLength(2);
    change(el, 'input[data-role="low"]', 68);
    await settle(el);
    expect(hass.calls).toEqual([{ domain: 'climate', service: 'set_temperature', data: { target_temp_low: 68, target_temp_high: 72, entity_id: 'climate.downstairs' } }]);
  });
  it('keeps the two handles 3 degrees apart', async () => {
    const { hass, runner } = env();
    const el = await capsule(hass, runner, 'climate.downstairs');
    change(el, 'input[data-role="low"]', 75);
    await settle(el);
    expect(hass.calls[0].data).toMatchObject({ target_temp_low: 75, target_temp_high: 78 });
  });
  it('shows Off with no handles when the thermostat is off', async () => {
    const { hass, runner } = env();
    const el = await capsule(hass, runner, 'climate.upstairs');
    expect(deepAll(el, 'input[type="range"]')).toHaveLength(0);
    expect(text(el)).toContain('Off');
  });
  it('omits the status line when hvac_action is absent, and shows it when present', async () => {
    const { hass, runner } = env();
    const el = await capsule(hass, runner, 'climate.downstairs');
    expect(deep(el, '[data-role="action"]')).toBeNull();
    hass.states = { ...hass.states, 'climate.downstairs': { ...hass.states['climate.downstairs'], attributes: { ...hass.states['climate.downstairs'].attributes, hvac_action: 'heating' } } };
    await refresh(el, hass);
    expect(deep(el, '[data-role="action"]')!.textContent).toContain('Heating');
  });
  it('shows the hold badge only while the hold is ahead', async () => {
    const past = env();
    expect(deep(await capsule(past.hass, past.runner, 'climate.downstairs'), '[data-role="hold"]')).toBeNull();
    document.body.innerHTML = '';
    const ahead = env({ states: { 'input_datetime.climate_hold_until_downstairs': { state: 'x', attributes: { timestamp: Date.now() / 1000 + 2 * 3600 + 15 * 60 + 20 } } } });
    const el = await capsule(ahead.hass, ahead.runner, 'climate.downstairs');
    expect(deep(el, '[data-role="hold"]')!.textContent!.replace(/\s+/g, ' ')).toMatch(/Setting holds until .*2h 1[56]m left/);
  });
  it('is read only on request', async () => {
    const { hass, runner } = env();
    const el = await capsule(hass, runner, 'climate.downstairs', { readonly: true });
    expect(deepAll(el, 'input[type="range"]')).toHaveLength(0);
    expect(text(el)).toContain('69');
  });
});

describe('habib-appliance-card', () => {
  it('shows a running dryer with time left and progress, and no controls', async () => {
    const { hass } = env();
    const el = await make('habib-appliance-card', { hass: { ...hass }, config: { name: 'Dryer', status: 'sensor.laundry_dryer_current_status', active_states: ['running'], remaining: 'sensor.laundry_dryer_remaining_time', remaining_kind: 'timestamp', total: 'sensor.laundry_dryer_total_time', remote: 'binary_sensor.laundry_dryer_remote_start' } });
    expect(text(el)).toMatch(/Dryer.*Running.*(19|20)m left/);
    expect(text(el)).toContain('Remote start on');
    expect(deep(el, 'progress')).not.toBeNull();
    expect(deep(el, 'button')).toBeNull();
  });
});

describe('habib-list-card', () => {
  const grocery = (hass: MockHass, runner: ActionRunner) => make('habib-list-card', { hass: { ...hass }, runner, kind: 'grocery', todo: 'todo.shopping_list' });

  it('lists open items from a push subscription and folds done ones', async () => {
    const { hass, runner } = env();
    const el = await grocery(hass, runner);
    expect(hass.subscriptions.map((s) => s.msg)).toEqual([{ type: 'todo/item/subscribe', entity_id: 'todo.shopping_list' }]);
    expect(deepAll(el, '[data-uid]:not([data-done])').map((n) => n.getAttribute('data-uid'))).toEqual(['1', '2']);
    expect(text(el)).toContain('Done (1)');
  });
  it('checks and adds items, and the list updates', async () => {
    const { hass, runner } = env();
    const el = await grocery(hass, runner);
    await click(el, '[data-uid="1"] button');
    deep<HTMLInputElement>(el, 'input[name="item"]')!.value = 'Dates';
    deep<HTMLFormElement>(el, 'form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await settle(el);
    expect(hass.calls.map((c) => [c.service, c.data.item, c.data.status])).toEqual([['update_item', '1', 'completed'], ['add_item', 'Dates', undefined]]);
    expect(text(el)).toContain('Dates');
  });
  it('does not add an empty item', async () => {
    const { hass, runner } = env();
    const el = await grocery(hass, runner);
    deep<HTMLInputElement>(el, 'input[name="item"]')!.value = '   ';
    deep<HTMLFormElement>(el, 'form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(hass.calls).toEqual([]);
  });
  it('unsubscribes when removed', async () => {
    const { hass, runner } = env();
    const el = await grocery(hass, runner);
    el.remove();
    await new Promise((r) => setTimeout(r, 0));
    expect(hass.subscriptions[0].active).toBe(false);
  });
  it('says no calendar is connected', async () => {
    const { hass, runner } = env();
    const el = await make('habib-list-card', { hass: { ...hass }, runner, kind: 'agenda', calendars: [] });
    expect(text(el)).toContain('No calendar connected');
  });
  it('shows events once a calendar is configured', async () => {
    const { hass, runner } = env({ states: { 'calendar.family': { state: 'off', attributes: {} } } });
    hass.callApi = async <T,>() => [{ summary: 'Dentist', start: { dateTime: '2026-12-26T10:00:00-06:00' } }] as T;
    const el = await make('habib-list-card', { hass: { ...hass }, runner, kind: 'agenda', calendars: ['calendar.family'] });
    await new Promise((r) => setTimeout(r, 0));
    await settle(el);
    expect(text(el)).toContain('Dentist');
  });
});

describe('habib-status-pill', () => {
  const roles = { voice: 'assist_satellite.820kiosk_assist_satellite', charger: 'switch.kiosk_charger', battery: 'sensor.kiosk_battery_level', rule: 'input_boolean.kiosk_charging_rule', motion: 'binary_sensor.820kiosk_motion', connectivity: 'binary_sensor.820kiosk_connectivity' };
  it('shows voice and charging state, mapping "responding" to Speaking', async () => {
    const { hass } = env({ states: { [roles.voice]: { state: 'responding' }, [roles.charger]: { state: 'on' } } });
    const el = await make('habib-status-pill', { hass: { ...hass }, roles });
    expect(text(el)).toContain('Speaking');
    expect(text(el)).toContain('Charging 49%');
  });
  it('warns when the tablet is offline or the charging rule is off', async () => {
    const { hass } = env({ states: { [roles.connectivity]: { state: 'off' }, [roles.rule]: { state: 'off' }, [roles.voice]: { state: 'unavailable' } } });
    const el = await make('habib-status-pill', { hass: { ...hass }, roles });
    expect(text(el)).toContain('Tablet offline');
    expect(text(el)).toContain('Charge rule off');
    expect(text(el)).toContain('Voice offline');
    expect(text(el)).toContain('On battery 49%');
  });
});
