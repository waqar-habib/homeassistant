import { describe, expect, it } from 'vitest';
import { ActionRunner, expand, type Policy } from '../src/core/actions';
import { createMockHass } from '../dev/mock-hass';

const NURSERY = ['light.nursery_lights', 'scene.story_time', 'switch.noor_s_bedtime', 'switch.nursery_hatch_brown_noise', 'media_player.nursery_hatch_media_player'];

function setup(extra: Partial<Policy> = {}, states: Parameters<typeof createMockHass>[0] = {}) {
  const hass = createMockHass(states);
  const writable = new Set(Object.keys(hass.states).filter((id) => id !== 'sensor.next_prayer'));
  const policy: Policy = { writable, neverShow: new Set(['lock.804_front_door', 'light.820kiosk_screen']), isolated: new Set(NURSERY), ...extra };
  return { hass, runner: new ActionRunner(() => hass, () => policy) };
}
const toggle = (entity: string, confirmed?: boolean) => ({ domain: 'light', service: 'toggle', entity, confirmed });

describe('expand', () => {
  it('walks nested groups and scenes, and survives a loop', () => {
    const { hass } = setup();
    expect(expand('light.indoor_lights', hass)).toContain('light.living_room_buffet');
    hass.states['light.a'] = { entity_id: 'light.a', state: 'on', attributes: { entity_id: ['light.b'] } };
    hass.states['light.b'] = { entity_id: 'light.b', state: 'on', attributes: { entity_id: ['light.a'] } };
    expect(expand('light.a', hass).sort()).toEqual(['light.a', 'light.b']);
  });
});

describe('ActionRunner', () => {
  it('sends an explicit entity_id', async () => {
    const { hass, runner } = setup();
    expect(await runner.run(toggle('light.living_room_buffet'))).toEqual({ ok: true });
    expect(hass.calls).toEqual([{ domain: 'light', service: 'toggle', data: { entity_id: 'light.living_room_buffet' } }]);
  });

  const refused: [string, Parameters<ActionRunner['run']>[0], string][] = [
    ['"all" as a target', toggle('all'), 'bad_target'],
    ['an area smuggled in data', { ...toggle('light.living_room_buffet'), data: { area_id: 'nursery' } }, 'bad_target'],
    ['a second target smuggled in data', { ...toggle('light.living_room_buffet'), data: { entity_id: 'light.nursery_floor_lamp' } }, 'bad_target'],
    ['a service that is not listed (appliance start)', { domain: 'button', service: 'press', entity: 'button.kitchen_dishwasher_remote_start_command_start_resume' }, 'unknown_service'],
    ['a service from another domain', { domain: 'switch', service: 'turn_off', entity: 'light.living_room_buffet' }, 'bad_target'],
    ['the 804 door, even confirmed', { domain: 'lock', service: 'unlock', entity: 'lock.804_front_door', confirmed: true }, 'never_show'],
    ['the tablet screen', toggle('light.820kiosk_screen'), 'never_show'],
    ['an offline lamp', toggle('light.guest_room_lamp'), 'unavailable'],
    ['unlock without confirm', { domain: 'lock', service: 'unlock', entity: 'lock.living_room_front_door' }, 'needs_confirm'],
    ['garage open without confirm', { domain: 'cover', service: 'open_cover', entity: 'cover.garage_door' }, 'needs_confirm'],
  ];
  for (const [name, request, reason] of refused) {
    it(`refuses ${name}`, async () => {
      const { hass, runner } = setup();
      expect(await runner.run(request)).toEqual({ ok: false, reason });
      expect(hass.calls).toEqual([]);
    });
  }

  it('denies by default: an entity not on the writable list', async () => {
    const { hass, runner } = setup({ writable: new Set(['light.living_room_buffet']) });
    expect(await runner.run(toggle('light.study_nightstand'))).toEqual({ ok: false, reason: 'not_allowed' });
    expect(hass.calls).toEqual([]);
  });

  describe('Nursery isolation', () => {
    for (const [domain, service, entity] of [
      ['light', 'turn_off', 'light.nursery_floor_lamp'],
      ['light', 'turn_off', 'light.nursery_lights'],
      ['switch', 'turn_off', 'switch.nursery_hatch_brown_noise'],
      ['media_player', 'media_play_pause', 'media_player.nursery_hatch_media_player'],
      ['scene', 'turn_on', 'scene.story_time'],
    ]) {
      it(`${entity} needs a second step`, async () => {
        const { hass, runner } = setup();
        expect(await runner.run({ domain, service, entity })).toEqual({ ok: false, reason: 'needs_confirm' });
        expect(await runner.run({ domain, service, entity, confirmed: true })).toEqual({ ok: true });
        expect(hass.calls).toHaveLength(1);
      });
    }
    it('a lamp added to the Nursery group later is isolated too', async () => {
      const { runner } = setup({}, { states: { 'light.nursery_lights': { state: 'off', attributes: { entity_id: ['light.new_crib_lamp'] } }, 'light.new_crib_lamp': { state: 'off', attributes: {} } } });
      expect(runner.isIsolated('light.new_crib_lamp')).toBe(true);
    });
    it('a Hatch entity not on the list is caught by its integration', () => {
      const { hass, runner } = setup({ isolatedPlatforms: new Set(['ha_hatch']) });
      hass.entities = { 'scene.nursery_hatch_new_preset': { platform: 'ha_hatch' } };
      expect(runner.isIsolated('scene.nursery_hatch_new_preset')).toBe(true);
    });
    it('refuses an aggregate that has gained a Nursery lamp, even confirmed', async () => {
      const { hass, runner } = setup({}, { states: { 'light.upstairs_lights': { attributes: { entity_id: ['light.game_room_lights', 'light.nursery_bookshelf'] } } } });
      expect(await runner.run(toggle('light.indoor_lights', true))).toEqual({ ok: false, reason: 'isolated_member' });
      expect(hass.calls).toEqual([]);
    });
    it('the real aggregates contain no Nursery lamp', async () => {
      const { runner } = setup();
      for (const g of ['light.indoor_lights', 'light.downstairs_lights', 'light.upstairs_lights']) {
        expect(await runner.run(toggle(g))).toEqual({ ok: true });
      }
    });
  });

  describe('climate limits', () => {
    const set = (data: Record<string, number>) => ({ domain: 'climate', service: 'set_temperature', entity: 'climate.upstairs', data });
    it('allows a value inside the persona limits', async () => {
      const { runner } = setup({ limits: { 'climate.upstairs': { min: 68, max: 76 } } });
      expect(await runner.run(set({ temperature: 72 }))).toEqual({ ok: true });
    });
    it('refuses a value outside them, and outside the thermostat range', async () => {
      const limited = setup({ limits: { 'climate.upstairs': { min: 68, max: 76 } } });
      expect(await limited.runner.run(set({ temperature: 80 }))).toEqual({ ok: false, reason: 'out_of_range' });
      const open = setup();
      expect(await open.runner.run(set({ temperature: 120 }))).toEqual({ ok: false, reason: 'out_of_range' });
      expect(await open.runner.run(set({ target_temp_low: 75, target_temp_high: 70 }))).toEqual({ ok: false, reason: 'out_of_range' });
      expect(await open.runner.run(set({}))).toEqual({ ok: false, reason: 'out_of_range' });
    });
  });

  it('reports a failed call instead of throwing', async () => {
    const { hass, runner } = setup();
    hass.callService = () => Promise.reject(new Error('cloud down'));
    expect(await runner.run(toggle('light.living_room_buffet'))).toEqual({ ok: false, reason: 'failed' });
  });
});
