import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allEntities, validateConfig } from '../src/config/schema';
import { ActionRunner } from '../src/core/actions';
import { policyFor } from '../src/core/persona';
import { fixtureStates } from '../dev/fixtures';
import { config, mockHass } from './helpers';

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sources(join(dir, e.name)) : [join(dir, e.name)]));

describe('catalog (config/habib-v2.json)', () => {
  it('is valid', () => expect(validateConfig(config())).toEqual([]));
  it('names only entities present in the live snapshot', () => {
    expect(allEntities(config()).filter((id) => !(id in fixtureStates))).toEqual([]);
  });
  it('components and views hold none of those IDs', () => {
    const code = sources('src').filter((f) => f.endsWith('.ts')).map((f) => [f, readFileSync(f, 'utf8')]);
    const leaks = allEntities(config()).flatMap((id) => code.filter(([, text]) => new RegExp(`${id.replace('.', '\\.')}(?![a-z0-9_])`).test(text)).map(([f]) => `${id} in ${f}`));
    expect(leaks).toEqual([]);
  });
  it('keeps every aggregate clear of the Nursery for every persona', async () => {
    const cfg = config();
    for (const persona of ['admin', 'family', 'kiosk', 'guest'] as const) {
      const hass = mockHass();
      const runner = new ActionRunner(() => hass, () => policyFor(cfg, persona));
      for (const group of cfg.aggregates) {
        const result = await runner.run({ domain: 'light', service: 'turn_off', entity: group.entity });
        expect(result, `${persona} ${group.entity}`).not.toEqual({ ok: false, reason: 'isolated_member' });
      }
    }
  });
  const broken: [string, (c: ReturnType<typeof config>) => void, RegExp][] = [
    ['a never_show entity used in a slot', (c) => c.security.push({ entity: 'lock.804_front_door', kind: 'lock' }), /never_show/],
    ['a Nursery lamp in an ordinary room', (c) => c.rooms[0].lights.push({ entity: 'light.nursery_lights' }), /Nursery/],
    ['a Nursery room not on the isolation list', (c) => (c.isolation.entities = []), /isolation/],
    ['the Nursery offered to guests', (c) => c.guest.rooms.push('nursery'), /guest/i],
    ['a malformed entity id', (c) => (c.grocery = 'all'), /entity id/],
    ['a missing section', (c) => delete (c as any).rooms, /rooms/],
  ];
  for (const [name, breakIt, message] of broken) {
    it(`rejects ${name}`, () => {
      const c = config();
      breakIt(c);
      expect(validateConfig(c).join('\n')).toMatch(message);
    });
  }
});

describe('policyFor', () => {
  const w = (p: 'admin' | 'family' | 'kiosk' | 'guest') => policyFor(config(), p).writable;
  it('guest cannot write locks, garage, overrides, grocery or the Nursery', () => {
    for (const id of ['lock.living_room_front_door', 'cover.garage_door', 'switch.adhan_pause', 'todo.shopping_list', 'light.nursery_floor_lamp', 'light.master_bedroom_dresser', 'light.indoor_lights']) {
      expect(w('guest').has(id), id).toBe(false);
    }
    expect(w('guest').has('light.living_room_lights')).toBe(true);
  });
  it('kiosk shows security but cannot operate it, and has no Nursery', () => {
    for (const id of ['lock.living_room_front_door', 'cover.garage_door', 'climate.downstairs', 'light.nursery_floor_lamp']) expect(w('kiosk').has(id), id).toBe(false);
  });
  it('family gets lights (Nursery included) and groceries, nothing else', () => {
    expect(w('family').has('light.nursery_floor_lamp')).toBe(true);
    expect(w('family').has('todo.shopping_list')).toBe(true);
    for (const id of ['lock.living_room_front_door', 'cover.garage_door', 'climate.downstairs', 'switch.adhan_pause']) expect(w('family').has(id), id).toBe(false);
  });
});

describe('style rules learned from screenshots', () => {
  it('uses no CSS multi-column layout: WebKit does not paint it reliably with blurred cards', () => {
    const offenders = sources('src')
      .filter((f) => /\.(ts|css)$/.test(f))
      // Only stylesheets: .css files and css`` blocks (the card's getGridOptions also has a `columns` key).
      .filter((f) => {
        const text = readFileSync(f, 'utf8');
        const styles = f.endsWith('.css') ? [text] : (text.match(/css`[^`]*`/g) ?? []);
        return styles.some((block) => /(^|[\s;{])(columns|column-count|column-width)\s*:/m.test(block.replace(/\/\*[\s\S]*?\*\//g, '')));
      });
    expect(offenders).toEqual([]);
  });
});
