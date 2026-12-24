import { describe, expect, it } from 'vitest';
import { resolvePersona } from '../src/core/persona';
import { config, mockHass } from './helpers';

const who = (user: 'waqar' | 'maham' | 'kiosk' | 'stranger', o: { override?: string; guestMode?: boolean } = {}) =>
  resolvePersona(mockHass({ user }), config(), { override: null, guestMode: false, ...o });

describe('resolvePersona (user_id read from each person entity)', () => {
  it('maps the three known users', () => {
    expect(who('waqar').persona).toBe('admin');
    expect(who('maham').persona).toBe('family');
    expect(who('kiosk').persona).toBe('kiosk');
  });
  it('gives anyone else the narrowest view', () => expect(who('stranger').persona).toBe('guest'));
  it('guest mode narrows any user and remembers who they were', () =>
    expect(who('waqar', { guestMode: true })).toEqual({ persona: 'guest', real: 'admin' }));
  it('only an HA admin can preview a wider persona', () => {
    expect(who('maham', { override: 'admin' }).persona).toBe('admin');
    expect(who('kiosk', { override: 'admin' }).persona).toBe('kiosk');
    expect(who('stranger', { override: 'admin' }).persona).toBe('guest');
  });
  it('anyone can preview guest, and junk is ignored', () => {
    expect(who('kiosk', { override: 'guest' }).persona).toBe('guest');
    expect(who('waqar', { override: 'root' }).persona).toBe('admin');
  });
  it('a missing person entity falls back to guest', () => {
    const hass = mockHass({ user: 'waqar', states: { 'person.waqar_habib': null } });
    expect(resolvePersona(hass, config(), { override: null, guestMode: false }).persona).toBe('guest');
  });
});
