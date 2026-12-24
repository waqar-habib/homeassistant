import { describe, expect, it } from 'vitest';
import { applianceView } from '../src/core/appliance';
import { Arm } from '../src/core/arm';
import { isOffline } from '../src/core/availability';
import { formatDuration, holdInfo } from '../src/core/hold';
import type { HassEntity } from '../src/types';

const st = (entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassEntity => ({ entity_id, state, attributes });

describe('isOffline', () => {
  it('treats unknown as offline only where it means a fault', () => {
    expect(isOffline(undefined)).toBe(true);
    expect(isOffline(st('light.a', 'unavailable'))).toBe(true);
    expect(isOffline(st('lock.a', 'unknown'))).toBe(true);
    expect(isOffline(st('scene.a', 'unknown'))).toBe(false);
    expect(isOffline(st('button.a', 'unknown'))).toBe(false);
    expect(isOffline(st('sensor.a', 'unknown'))).toBe(false);
  });
});

describe('Arm (two-tap)', () => {
  const clock = () => { let t = 1000; return { now: () => t, tick: (ms: number) => (t += ms) }; };
  it('arms, then confirms', () => {
    const c = clock(); const arm = new Arm({ now: c.now });
    expect(arm.press('a')).toBe('armed');
    c.tick(800);
    expect(arm.press('a')).toBe('confirmed');
    expect(arm.isArmed('a')).toBe(false);
  });
  it('ignores a double tap', () => {
    const c = clock(); const arm = new Arm({ now: c.now });
    arm.press('a'); c.tick(100);
    expect(arm.press('a')).toBe('ignored');
    expect(arm.isArmed('a')).toBe(true);
  });
  it('expires after 4 seconds', () => {
    const c = clock(); const arm = new Arm({ now: c.now });
    arm.press('a'); c.tick(4001);
    expect(arm.isArmed('a')).toBe(false);
    expect(arm.press('a')).toBe('armed');
  });
  it('arming one thing disarms another', () => {
    const c = clock(); const arm = new Arm({ now: c.now });
    arm.press('a'); c.tick(500);
    expect(arm.press('b')).toBe('armed');
    expect(arm.isArmed('a')).toBe(false);
  });
});

describe('hold', () => {
  const now = Date.UTC(2026, 11, 24, 12, 0, 0);
  it('reports time left while the hold is ahead', () => {
    const info = holdInfo(st('input_datetime.h', 'x', { timestamp: now / 1000 + 135 * 60 }), now)!;
    expect(info.minutesLeft).toBe(135);
    expect(formatDuration(135)).toBe('2h 15m');
    expect(formatDuration(45)).toBe('45m');
  });
  it('is nothing once past, missing or unreadable', () => {
    expect(holdInfo(st('input_datetime.h', 'x', { timestamp: now / 1000 - 1 }), now)).toBeNull();
    expect(holdInfo(st('input_datetime.h', 'unknown'), now)).toBeNull();
    expect(holdInfo(undefined, now)).toBeNull();
  });
});

describe('applianceView', () => {
  const now = Date.UTC(2026, 11, 24, 6, 0, 0);
  const dish = { name: 'Dishwasher', status: 'sensor.d', active_states: ['Cycle Active'], done_states: ['Cycle Complete'], remaining: 'sensor.r', remaining_kind: 'hours' as const };
  it('hides a stale remaining time while idle (live dishwasher reads 4.3 h while Off)', () => {
    const v = applianceView(dish, { 'sensor.d': st('sensor.d', 'Off'), 'sensor.r': st('sensor.r', '4.3') }, now);
    expect(v).toMatchObject({ phase: 'idle', label: 'Off' });
    expect(v.minutesLeft).toBeUndefined();
  });
  it('converts GE hours to minutes while running', () => {
    expect(applianceView(dish, { 'sensor.d': st('sensor.d', 'Cycle Active'), 'sensor.r': st('sensor.r', '1.5') }, now).minutesLeft).toBe(90);
  });
  it('reads an LG end timestamp and works out progress', () => {
    const dryer = { name: 'Dryer', status: 'sensor.d', active_states: ['running'], remaining: 'sensor.r', remaining_kind: 'timestamp' as const, total: 'sensor.t' };
    const v = applianceView(dryer, { 'sensor.d': st('sensor.d', 'running'), 'sensor.r': st('sensor.r', new Date(now + 10 * 60_000).toISOString()), 'sensor.t': st('sensor.t', '40') }, now);
    expect(v).toMatchObject({ phase: 'active', label: 'Running', minutesLeft: 10 });
    expect(v.progress).toBeCloseTo(0.75);
  });
  it('supports idle_states for an oven with many cooking modes', () => {
    const oven = { name: 'Oven', status: 'sensor.o', idle_states: ['Off'] };
    expect(applianceView(oven, { 'sensor.o': st('sensor.o', 'Air Fry') }, now).phase).toBe('active');
    expect(applianceView(oven, { 'sensor.o': st('sensor.o', 'Off') }, now).phase).toBe('idle');
  });
  it('shows done, remote-enable and offline', () => {
    expect(applianceView(dish, { 'sensor.d': st('sensor.d', 'Cycle Complete') }, now).phase).toBe('done');
    expect(applianceView({ ...dish, remote: 'binary_sensor.x' }, { 'sensor.d': st('sensor.d', 'Off'), 'binary_sensor.x': st('binary_sensor.x', 'on') }, now).remoteEnabled).toBe(true);
    expect(applianceView(dish, {}, now).phase).toBe('offline');
  });
});
