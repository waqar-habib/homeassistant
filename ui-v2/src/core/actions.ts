// The only place that calls a Home Assistant service. Components ask; this decides.
import type { HomeAssistant } from '../types';
import { domainOf } from './availability';

export interface Policy {
  /** Default deny: only these entities can be changed. */
  writable: ReadonlySet<string>;
  neverShow: ReadonlySet<string>;
  /** Nursery list. Needs a second step, and may never be part of an aggregate. */
  isolated: ReadonlySet<string>;
  isolatedPlatforms?: ReadonlySet<string>;
  /** Extra entities that need a confirmed request. Locks and covers always do. */
  confirm?: ReadonlySet<string>;
  limits?: Record<string, { min: number; max: number }>;
}
export interface ActionRequest {
  domain: string;
  service: string;
  entity: string;
  data?: Record<string, unknown>;
  confirmed?: boolean;
}
export type Refusal = 'bad_target' | 'unknown_service' | 'never_show' | 'not_allowed' | 'unavailable' | 'isolated_member' | 'needs_confirm' | 'out_of_range' | 'failed';
export type ActionResult = { ok: true } | { ok: false; reason: Refusal };

const SERVICES = new Set([
  'light.toggle', 'light.turn_on', 'light.turn_off',
  'switch.toggle', 'switch.turn_on', 'switch.turn_off',
  'input_boolean.toggle', 'input_boolean.turn_on', 'input_boolean.turn_off',
  'scene.turn_on', 'script.turn_on',
  'lock.lock', 'lock.unlock',
  'cover.open_cover', 'cover.close_cover',
  'climate.set_temperature',
  'media_player.media_play_pause', 'media_player.volume_set',
  'todo.add_item', 'todo.update_item',
]);
const TARGET_KEYS = ['entity_id', 'area_id', 'device_id', 'floor_id', 'label_id'];
const ENTITY_ID = /^[a-z_]+\.[a-z0-9_]+$/;

/** The entity and everything inside it (light groups and scenes list members in `entity_id`). */
export function expand(entityId: string, hass: HomeAssistant): string[] {
  const seen = new Set<string>();
  const queue = [entityId];
  while (queue.length) {
    const id = queue.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const members = hass.states[id]?.attributes.entity_id;
    if (Array.isArray(members)) queue.push(...members);
  }
  return [...seen];
}

export class ActionRunner {
  constructor(private getHass: () => HomeAssistant, private getPolicy: () => Policy) {}

  isIsolated(entityId: string): boolean {
    const hass = this.getHass();
    const policy = this.getPolicy();
    const platform = hass.entities?.[entityId]?.platform;
    if (platform && policy.isolatedPlatforms?.has(platform)) return true;
    return [...policy.isolated].some((listed) => listed === entityId || expand(listed, hass).includes(entityId));
  }

  check(request: ActionRequest): Refusal | null {
    const { domain, service, entity, data = {}, confirmed } = request;
    const hass = this.getHass();
    const policy = this.getPolicy();
    if (!ENTITY_ID.test(entity) || TARGET_KEYS.some((k) => k in data)) return 'bad_target';
    if (!SERVICES.has(`${domain}.${service}`)) return 'unknown_service';
    if (domainOf(entity) !== domain) return 'bad_target';
    const members = expand(entity, hass);
    if (members.some((id) => policy.neverShow.has(id))) return 'never_show';
    if (!policy.writable.has(entity)) return 'not_allowed';
    const state = hass.states[entity];
    if (!state || state.state === 'unavailable') return 'unavailable';
    const isolated = this.isIsolated(entity);
    if (!isolated && members.some((id) => id !== entity && this.isIsolated(id))) return 'isolated_member';
    if ((isolated || domain === 'lock' || domain === 'cover' || policy.confirm?.has(entity)) && !confirmed) return 'needs_confirm';
    if (domain === 'climate' && !this.temperatureOk(entity, data)) return 'out_of_range';
    return null;
  }

  private temperatureOk(entity: string, data: Record<string, unknown>): boolean {
    const attrs = this.getHass().states[entity]?.attributes ?? {};
    const limit = this.getPolicy().limits?.[entity];
    const min = Math.max(attrs.min_temp ?? -Infinity, limit?.min ?? -Infinity);
    const max = Math.min(attrs.max_temp ?? Infinity, limit?.max ?? Infinity);
    const values = ['temperature', 'target_temp_low', 'target_temp_high'].filter((k) => k in data).map((k) => data[k]);
    if (!values.length || !values.every((v) => typeof v === 'number' && v >= min && v <= max)) return false;
    return !('target_temp_low' in data) || (data.target_temp_low as number) < (data.target_temp_high as number);
  }

  async run(request: ActionRequest): Promise<ActionResult> {
    const reason = this.check(request);
    if (reason) return { ok: false, reason };
    try {
      await this.getHass().callService(request.domain, request.service, { ...request.data, entity_id: request.entity });
      return { ok: true };
    } catch {
      return { ok: false, reason: 'failed' };
    }
  }
}
