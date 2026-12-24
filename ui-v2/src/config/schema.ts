// The declarative catalog. The data lives in the dashboard config (see config/habib-v2.json), never in the bundle.
import type { ApplianceConfig } from '../core/appliance';
import type { KioskRoles } from '../components/habib-status-pill';

export type PersonaId = 'admin' | 'family' | 'kiosk' | 'guest';
export interface Named { entity: string; name?: string }
export interface RoomConfig {
  id: string;
  name: string;
  group: string;
  lights: Named[];
  /** Isolated room: listed last, two-tap, never aggregated. */
  nursery?: boolean;
  /** Switches that belong to the room (white noise, bedtime). */
  extras?: Named[];
}
export interface ClimateEntry extends Named { hold?: string }
export interface GuestClimate extends Named { min: number; max: number }
export interface SecurityEntry extends Named { kind: 'lock' | 'cover'; door?: string; battery?: string }
export interface OverrideEntry extends Named { confirm?: boolean }

export interface AppConfig {
  type: 'custom:habib-app-card';
  /** Expected bundle hash. A running older bundle asks for a reload. */
  build?: string;
  isolation: { entities: string[]; platforms?: string[] };
  never_show: string[];
  personas: Record<'admin' | 'family' | 'kiosk', { person: string }>;
  aggregates: Named[];
  rooms: RoomConfig[];
  scenes: Named[];
  climate: ClimateEntry[];
  security: SecurityEntry[];
  appliances: ApplianceConfig[];
  details: Named[];
  grocery: string;
  calendars: string[];
  media: Named[];
  cameras: Named[];
  doorbell?: { event: string; camera: string };
  weather?: string;
  prayer?: string;
  kiosk_status: KioskRoles;
  overrides: OverrideEntry[];
  diagnostics: Named[];
  guest: { rooms: string[]; media: string[]; climate: GuestClimate[] };
}

const ENTITY_ID = /^[a-z_]+\.[a-z0-9_]+$/;
const SECTIONS = ['isolation', 'never_show', 'personas', 'aggregates', 'rooms', 'scenes', 'climate', 'security', 'appliances', 'details', 'grocery', 'calendars', 'media', 'cameras', 'kiosk_status', 'overrides', 'diagnostics', 'guest'] as const;

/** Every entity the catalog asks the UI to show or read (not the isolation and never_show lists). */
export function allEntities(c: AppConfig): string[] {
  const ids = [
    ...Object.values(c.personas).map((p) => p.person),
    ...c.aggregates.map((a) => a.entity),
    ...c.rooms.flatMap((r) => [r.group, ...r.lights.map((l) => l.entity), ...(r.extras ?? []).map((x) => x.entity)]),
    ...c.scenes.map((s) => s.entity),
    ...c.climate.flatMap((x) => [x.entity, x.hold]),
    ...c.security.flatMap((x) => [x.entity, x.door, x.battery]),
    ...c.appliances.flatMap((a) => [a.status, a.remaining, a.total, a.remote]),
    ...c.details.map((d) => d.entity),
    c.grocery,
    ...c.calendars,
    ...c.media.map((m) => m.entity),
    ...c.cameras.map((x) => x.entity),
    c.doorbell?.event,
    c.doorbell?.camera,
    c.weather,
    c.prayer,
    ...Object.values(c.kiosk_status),
    ...c.overrides.map((o) => o.entity),
    ...c.diagnostics.map((d) => d.entity),
    ...c.guest.media,
    ...c.guest.climate.map((x) => x.entity),
  ];
  return [...new Set(ids.filter((id): id is string => typeof id === 'string'))];
}

/** Returns problems in plain words. An empty list means the config is usable. */
export function validateConfig(c: AppConfig): string[] {
  const missing = SECTIONS.filter((s) => c?.[s] === undefined);
  if (missing.length) return missing.map((s) => `missing section: ${s}`);
  const errors: string[] = [];
  const used = allEntities(c);
  for (const id of used) if (!ENTITY_ID.test(id)) errors.push(`not an entity id: ${id}`);
  for (const id of used) if (c.never_show.includes(id)) errors.push(`${id} is on never_show but used in a slot`);

  const isolated = new Set(c.isolation.entities);
  const nurseryIds = new Set(c.rooms.filter((r) => r.nursery).flatMap((r) => [r.group, ...r.lights.map((l) => l.entity)]));
  for (const room of c.rooms.filter((r) => r.nursery)) {
    if (!isolated.has(room.group)) errors.push(`Nursery group ${room.group} is not on the isolation list`);
  }
  const ordinary = [...c.rooms.filter((r) => !r.nursery).flatMap((r) => [r.group, ...r.lights.map((l) => l.entity)]), ...c.aggregates.map((a) => a.entity)];
  for (const id of ordinary) if (isolated.has(id) || nurseryIds.has(id)) errors.push(`Nursery entity ${id} is used in an ordinary room or aggregate`);

  for (const id of c.guest.rooms) {
    const room = c.rooms.find((r) => r.id === id);
    if (!room) errors.push(`guest room ${id} does not exist`);
    else if (room.nursery) errors.push('guest view must not include the Nursery');
  }
  for (const id of c.guest.media) if (isolated.has(id)) errors.push(`guest media includes isolated ${id}`);
  for (const g of c.guest.climate) if (!(g.min < g.max)) errors.push(`guest climate limits are wrong for ${g.entity}`);
  return errors;
}

/** Drops never_show entities from every slot, even if a config that skipped validation listed them. */
export function sanitize(c: AppConfig): AppConfig {
  const ok = (id: string | undefined) => Boolean(id) && !c.never_show.includes(id!);
  const list = <T extends Named>(items: T[]) => items.filter((i) => ok(i.entity));
  return {
    ...c,
    aggregates: list(c.aggregates),
    rooms: c.rooms.filter((r) => ok(r.group)).map((r) => ({ ...r, lights: list(r.lights), extras: r.extras && list(r.extras) })),
    scenes: list(c.scenes),
    climate: list(c.climate),
    security: list(c.security),
    appliances: c.appliances.filter((a) => ok(a.status)),
    details: list(c.details),
    calendars: c.calendars.filter(ok),
    media: list(c.media),
    cameras: list(c.cameras),
    doorbell: c.doorbell && ok(c.doorbell.event) && ok(c.doorbell.camera) ? c.doorbell : undefined,
    overrides: list(c.overrides),
    diagnostics: list(c.diagnostics),
  };
}
