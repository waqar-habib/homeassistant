import type { AppConfig, PersonaId } from '../config/schema';
import type { HomeAssistant } from '../types';
import type { Policy } from './actions';

const PERSONAS: PersonaId[] = ['admin', 'family', 'kiosk', 'guest'];

/**
 * Who is this? Each persona names a person entity; its `user_id` is compared with the signed-in user,
 * so no user ID is stored anywhere. This picks a layout. It is not access control.
 */
export function resolvePersona(hass: HomeAssistant, config: AppConfig, o: { override: string | null; guestMode: boolean }): { persona: PersonaId; real: PersonaId } {
  const real = (['admin', 'family', 'kiosk'] as const).find((id) => {
    const userId = hass.states[config.personas[id].person]?.attributes.user_id;
    return Boolean(userId) && userId === hass.user?.id;
  }) ?? 'guest';
  const asked = PERSONAS.find((p) => p === o.override);
  if (o.guestMode || asked === 'guest') return { persona: 'guest', real };
  if (asked && hass.user?.is_admin) return { persona: asked, real };
  return { persona: real, real };
}

/** What each persona may change. Anything not listed is refused. */
export function policyFor(config: AppConfig, persona: PersonaId): Policy {
  const writable = new Set<string>();
  const add = (...ids: string[]) => ids.forEach((id) => writable.add(id));
  const rooms = (filter: (id: string, nursery: boolean) => boolean) =>
    config.rooms.filter((r) => filter(r.id, Boolean(r.nursery))).forEach((r) => add(r.group, ...r.lights.map((l) => l.entity), ...(r.extras ?? []).map((x) => x.entity)));

  if (persona === 'admin') {
    rooms(() => true);
    add(...config.aggregates.map((a) => a.entity), ...config.scenes.map((s) => s.entity), ...config.climate.map((c) => c.entity));
    add(...config.security.map((s) => s.entity), ...config.media.map((m) => m.entity), ...config.overrides.map((o) => o.entity), config.grocery);
  } else if (persona === 'family') {
    rooms(() => true);
    add(config.grocery);
  } else if (persona === 'kiosk') {
    rooms((_id, nursery) => !nursery);
    add(...config.scenes.map((s) => s.entity), ...config.media.map((m) => m.entity), config.grocery);
  } else {
    rooms((id, nursery) => !nursery && config.guest.rooms.includes(id));
    add(...config.guest.media, ...config.guest.climate.map((c) => c.entity));
  }

  return {
    writable,
    neverShow: new Set(config.never_show),
    isolated: new Set(config.isolation.entities),
    isolatedPlatforms: new Set(config.isolation.platforms ?? []),
    confirm: new Set(config.overrides.filter((o) => o.confirm).map((o) => o.entity)),
    limits: persona === 'guest' ? Object.fromEntries(config.guest.climate.map((c) => [c.entity, { min: c.min, max: c.max }])) : undefined,
  };
}
