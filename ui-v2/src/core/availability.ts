import type { HassEntity } from '../types';

/** For these domains `unknown` means something is wrong. For buttons, scenes, events and sensors it is normal. */
const UNKNOWN_IS_OFFLINE = new Set(['light', 'lock', 'cover', 'climate', 'switch', 'media_player']);

export const domainOf = (entityId: string): string => entityId.slice(0, entityId.indexOf('.'));

export function isOffline(state: HassEntity | undefined): boolean {
  if (!state || state.state === 'unavailable') return true;
  return state.state === 'unknown' && UNKNOWN_IS_OFFLINE.has(domainOf(state.entity_id));
}
