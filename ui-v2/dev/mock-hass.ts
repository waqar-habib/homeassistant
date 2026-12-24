// A stand-in for Home Assistant's `hass` object. Changes stay in memory; nothing leaves the page.
import type { HassEntity, HomeAssistant } from '../src/types';
import { fixtureStates } from './fixtures';

export interface MockOptions {
  user?: 'waqar' | 'maham' | 'kiosk' | 'stranger';
  darkMode?: boolean;
  states?: Record<string, Partial<HassEntity> | null>;
  onChange?: (hass: HomeAssistant) => void;
}
export interface MockHass extends HomeAssistant {
  calls: { domain: string; service: string; data: Record<string, any> }[];
  subscriptions: { msg: Record<string, any>; active: boolean }[];
}

export function createMockHass(opts: MockOptions = {}): MockHass {
  const states: Record<string, HassEntity> = structuredClone(fixtureStates);
  for (const [id, patch] of Object.entries(opts.states ?? {})) {
    if (patch === null) delete states[id];
    else states[id] = { ...(states[id] ?? { entity_id: id, state: 'unknown', attributes: {} }), ...patch } as HassEntity;
  }
  const todo = [
    { uid: '1', summary: 'Milk', status: 'needs_action' },
    { uid: '2', summary: 'Eggs', status: 'needs_action' },
    { uid: '3', summary: 'Bread', status: 'completed' },
  ];
  const todoListeners = new Set<(m: unknown) => void>();
  const who = opts.user ?? 'waqar';
  const hass: MockHass = {
    states,
    user: { id: `user-${who}`, name: who, is_admin: who === 'waqar' || who === 'maham' },
    themes: { darkMode: opts.darkMode ?? true },
    calls: [],
    subscriptions: [],
    async callService(domain, service, data = {}) {
      hass.calls.push({ domain, service, data });
      const id = String(data.entity_id);
      const s = hass.states[id];
      if (domain === 'todo') {
        if (service === 'add_item') todo.push({ uid: String(todo.length + 1), summary: String(data.item), status: 'needs_action' });
        if (service === 'update_item') todo.filter((i) => i.uid === data.item).forEach((i) => (i.status = String(data.status)));
        todoListeners.forEach((l) => l({ items: structuredClone(todo) }));
        return;
      }
      if (!s) return;
      const next: Record<string, string> = { turn_on: 'on', turn_off: 'off', toggle: s.state === 'on' ? 'off' : 'on', lock: 'locked', unlock: 'unlocked', open_cover: 'open', close_cover: 'closed' };
      hass.states = {
        ...hass.states,
        [id]: { ...s, state: next[service] ?? s.state, attributes: { ...s.attributes, ...data }, last_updated: new Date().toISOString() },
      };
      opts.onChange?.(hass);
    },
    async callApi<T>() { return [] as T; },
    connection: {
      async subscribeMessage<T>(cb: (m: T) => void, msg: Record<string, any>) {
        const entry = { msg, active: true };
        hass.subscriptions.push(entry);
        const listener = cb as (m: unknown) => void;
        if (msg.type === 'todo/item/subscribe') { todoListeners.add(listener); listener({ items: structuredClone(todo) }); }
        if (msg.type === 'weather/subscribe_forecast') {
          listener({ forecast: [
            { datetime: '2026-12-24T12:00:00+00:00', condition: 'sunny', temperature: 63, templow: 41 },
            { datetime: '2026-12-25T12:00:00+00:00', condition: 'cloudy', temperature: 58, templow: 39 },
            { datetime: '2026-12-26T12:00:00+00:00', condition: 'rainy', temperature: 55, templow: 44 },
          ] });
        }
        return () => { entry.active = false; todoListeners.delete(listener); };
      },
    },
  };
  return hass;
}
