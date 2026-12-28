// Paper dashboard: all logic without DOM or Lit, so node can test it (tests/ui/paper-core.test.mjs).
// /local is public: no names and no entity IDs in this folder. Everything comes from the dashboard config.

export const VERSION = '1.0.0';
const domainOf = (id) => id.slice(0, id.indexOf('.'));
const uniq = (list) => [...new Set(list.filter(Boolean))];

// ---------- who is looking ----------
export function resolvePersona(config, userName) {
  const hit = Object.entries(config.personas).find(([, p]) => (p.users || []).includes(userName));
  return hit ? hit[0] : 'guest';                                  // an unknown user gets the smallest view
}

// ---------- modules: what each one reads and may change ----------
const lamps = (room) => [room.group, ...(room.lights || []).map((l) => l.entity)];
export function moduleEntities(id, c) {
  const room = id.startsWith('room:') && c.rooms.find((r) => r.id === id.slice(5) && !r.nursery);
  if (room) return { write: lamps(room), read: [] };
  const nursery = c.rooms.find((r) => r.nursery);
  switch (id) {
    case 'day': return { write: [], read: [...c.prayers.map((p) => p.entity), c.next_prayer, c.weather, ...c.people.map((p) => p.entity), ...c.doors.map((d) => d.entity)] };
    case 'lights': return { write: [...c.rooms.filter((r) => !r.nursery).map((r) => r.group), c.lights_off], read: c.rooms.filter((r) => !r.nursery).flatMap(lamps) };
    case 'scenes': return { write: c.scenes.map((s) => s.entity), read: [] };
    case 'climate': return { write: c.climate.map((t) => t.entity), read: c.climate.map((t) => t.hold) };
    case 'doors': return { write: c.doors.map((d) => d.entity), read: c.doors.flatMap((d) => [d.sensor, d.battery]) };
    case 'cameras': return { write: [], read: c.cameras.map((x) => x.entity) };
    case 'media': return { write: c.media.map((m) => m.entity), read: [] };
    case 'shopping': return { write: [c.shopping], read: [] };
    case 'appliances': return { write: [], read: c.appliances.flatMap((a) => [a.status, a.remaining]) };
    case 'weather': return { write: [], read: [c.weather] };
    case 'family': return { write: [], read: c.people.flatMap((p) => [p.entity, p.battery]) };
    case 'tonight': return { write: c.overrides.map((o) => o.entity), read: [] };
    case 'nursery': return nursery ? { write: [...lamps(nursery), ...(nursery.extras || []).map((e) => e.entity)], read: [] } : { write: [], read: [] };
    case 'attention': return { write: [], read: c.attention.map((a) => a.entity) };
    case 'system': return { write: [], read: c.system.map((s) => s.entity) };
    default: return { write: [], read: [] };
  }
}
export function allModules(c) {
  return ['day', 'attention', 'scenes', 'lights', 'climate', 'doors', 'media', 'shopping', 'appliances', 'weather', 'family', 'cameras', 'tonight',
    ...(c.rooms.some((r) => r.nursery) ? ['nursery'] : []), 'system', ...c.rooms.filter((r) => !r.nursery).map((r) => `room:${r.id}`)];
}
export function allowedModules(c, persona) {
  const p = c.personas[persona];
  return allModules(c).filter((id) => (p.only ? p.only.includes(id) : !(p.hide || []).includes(id)));
}
/** The config as this person may see it: hidden and never-shown entities are removed everywhere, before anything draws. */
export function viewConfig(c, persona) {
  const out = new Set([...(c.never_show || []), ...(c.personas[persona].hide_entities || [])]);
  const keep = (list) => (list || []).filter((x) => !out.has(x.entity) && !out.has(x.status));
  return { ...c, rooms: c.rooms.filter((r) => !out.has(r.group)).map((r) => ({ ...r, lights: keep(r.lights), extras: keep(r.extras) })),
    scenes: keep(c.scenes), climate: keep(c.climate), doors: keep(c.doors), cameras: keep(c.cameras), media: keep(c.media), appliances: keep(c.appliances),
    overrides: keep(c.overrides), attention: keep(c.attention), system: keep(c.system), people: keep(c.people) };
}

// ---------- the only gate for service calls (rules carried over from ui-v2/src/core/actions.ts) ----------
const SERVICES = new Set(['light.turn_on', 'light.turn_off', 'switch.turn_on', 'switch.turn_off', 'scene.turn_on', 'script.turn_on', 'lock.lock', 'lock.unlock',
  'cover.open_cover', 'cover.close_cover', 'climate.set_temperature', 'media_player.media_play_pause', 'media_player.volume_set', 'todo.add_item', 'todo.update_item']);
const TARGETS = ['entity_id', 'area_id', 'device_id', 'floor_id', 'label_id'];

/** The entity and everything inside it: groups and scenes list their members in `entity_id`. */
export function expand(id, states) {
  const seen = new Set(), queue = [id];
  while (queue.length) {
    const e = queue.pop();
    if (seen.has(e)) continue;
    seen.add(e);
    const m = states[e]?.attributes?.entity_id;
    if (Array.isArray(m)) queue.push(...m);
  }
  return [...seen];
}
export function policyFor(c, persona) {
  const view = viewConfig(c, persona);
  const nursery = view.rooms.filter((r) => r.nursery);
  return {
    writable: new Set(uniq(allowedModules(c, persona).flatMap((id) => moduleEntities(id, view).write))),
    neverShow: new Set(c.never_show || []),
    isolated: new Set(uniq([...(c.isolated || []), ...nursery.flatMap((r) => [...lamps(r), ...(r.extras || []).map((e) => e.entity)])])),
    confirm: new Set((c.overrides || []).map((o) => o.entity)),
  };
}
/** null when the call may run, otherwise the reason it may not. */
export function refusal(req, states, policy) {
  const { service, entity, data = {}, confirmed } = req;
  if (!/^[a-z_]+\.[a-z0-9_]+$/.test(entity || '') || TARGETS.some((k) => k in data)) return 'bad_target';
  if (!SERVICES.has(service)) return 'unknown_service';
  if (domainOf(entity) !== domainOf(service)) return 'bad_target';
  const members = expand(entity, states);
  if (members.some((e) => policy.neverShow.has(e))) return 'never_show';
  if (!policy.writable.has(entity)) return 'not_allowed';
  if (offline(states[entity])) return 'offline';
  const isolated = policy.isolated.has(entity);
  if (!isolated && members.some((e) => policy.isolated.has(e))) return 'nursery_inside';
  const dom = domainOf(entity);
  if ((isolated || dom === 'lock' || dom === 'cover' || policy.confirm.has(entity)) && !confirmed) return 'needs_confirm';
  return null;
}
const UNKNOWN_IS_OFFLINE = new Set(['light', 'lock', 'cover', 'climate', 'switch', 'media_player']);
export const offline = (s) => !s || s.state === 'unavailable' || (s.state === 'unknown' && UNKNOWN_IS_OFFLINE.has(domainOf(s.entity_id)));

// ---------- layouts: a page is a list of columns, a column is a list of module ids ----------
export function shellFor(width, persona, coarse) {
  if (width < 700) return 'dock';
  return persona === 'kiosk' || coarse || width < 1000 ? 'rail' : 'side';
}
export const layoutKey = (shell) => ({ dock: 'phone', rail: 'tablet', side: 'wide' })[shell];
export const columnsFor = (shell, width) => (shell === 'dock' ? 1 : width < 960 ? 2 : 3);

/** Saved layout if there is one, without modules that are gone, no longer allowed, or listed twice. */
export function resolveLayout(standard, saved, allowed) {
  const seen = new Set();
  const cols = (Array.isArray(saved) && saved.length && saved.every(Array.isArray) ? saved : standard || [[]]);
  return cols.map((col) => col.filter((id) => allowed.includes(id) && !seen.has(id) && seen.add(id)));
}
/** Fewer columns than designed (a narrow window): later columns are dealt out under the earlier ones. */
export function fitColumns(cols, n) {
  if (cols.length <= n) return cols;
  const out = cols.slice(0, n).map((c) => [...c]);
  cols.slice(n).forEach((c, i) => out[(n - 1 - i % n + n) % n].push(...c));
  return out;
}
/** Moves (or adds) a module. `index` counts positions in the target column without the module itself. */
export function placeModule(cols, id, col, index) {
  const out = cols.map((c) => c.filter((x) => x !== id));
  const target = out[Math.max(0, Math.min(out.length - 1, col))];
  target.splice(Math.max(0, Math.min(target.length, index)), 0, id);
  return out;
}
export const removeModule = (cols, id) => cols.map((c) => c.filter((x) => x !== id));
export function stepModule(cols, id, dir) {
  const c = cols.findIndex((x) => x.includes(id)), i = cols[c]?.indexOf(id);
  if (c < 0) return cols;
  if (dir === 'up' || dir === 'down') return placeModule(cols, id, c, i + (dir === 'up' ? -1 : 1));
  return placeModule(cols, id, c + (dir === 'left' ? -1 : 1), i);
}

// ---------- the day ----------
export function dayInfo(now) {
  const utc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const thursday = new Date(utc);
  thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7));
  return { week: Math.ceil(((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7), day: Math.round((utc - Date.UTC(now.getFullYear(), 0, 1)) / 864e5) + 1 };
}
const sameDay = (a, b) => a.toDateString() === b.toDateString();
/** Today's prayer times in order. A sensor still on yesterday's date (after midnight) is read by its clock time. */
export function timeline(prayers, states, nextId, now) {
  const next = states[nextId], startsAt = next?.attributes?.starts_at ? new Date(next.attributes.starts_at) : null;
  const items = prayers.map((p) => {
    const t = new Date(states[p.entity]?.state);
    if (Number.isNaN(+t)) return null;
    const at = new Date(now);
    at.setHours(t.getHours(), t.getMinutes(), 0, 0);
    if (startsAt && next.state === p.name && sameDay(startsAt, now)) at.setTime(+startsAt);
    return { name: p.name, minor: !!p.minor, at, past: at <= now };
  }).filter(Boolean).sort((a, b) => a.at - b.at);
  const upcoming = items.find((i) => !i.past && !i.minor);
  if (upcoming) upcoming.next = true;
  else if (startsAt && startsAt > now) items.push({ name: next.state, at: startsAt, past: false, next: true, tomorrow: true });
  return items;
}
const JOIN = new Intl.ListFormat('en', { type: 'conjunction' });
/** One plain sentence or two about the house, from live states only. Says nothing about what it cannot read. */
export function houseLine(c, states, { doors = true } = {}) {
  const parts = [];
  const known = c.people.filter((p) => states[p.entity] && !['unknown', 'unavailable'].includes(states[p.entity].state));
  if (known.length && known.length === c.people.length) {
    const home = known.filter((p) => states[p.entity].state === 'home');
    parts.push(home.length === known.length ? 'Everyone is home.' : home.length ? `${JOIN.format(home.map((p) => p.name))} ${home.length > 1 ? 'are' : 'is'} home.` : 'Nobody is home.');
  }
  const on = c.rooms.filter((r) => !r.nursery).flatMap((r) => r.lights).filter((l) => states[l.entity]?.state === 'on').length;
  const lights = on ? `${on} ${on === 1 ? 'light is' : 'lights are'} on` : 'the lights are off';
  const watched = doors ? c.doors.filter((d) => !offline(states[d.entity])) : [];
  const unsafe = watched.filter((d) => !doorView(d, states).secure);
  if (unsafe.length) parts.push(...unsafe.map((d) => `${d.name} is ${doorView(d, states).word.toLowerCase()}.`));
  else if (watched.length && watched.length === c.doors.length) parts.push(`Doors are secure and ${lights}.`);
  if (unsafe.length || !watched.length || watched.length < c.doors.length) parts.push(`${lights[0].toUpperCase()}${lights.slice(1)}.`);
  return parts.join(' ');
}

// ---------- device views ----------
export const clock = (d) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export function span(minutes) {
  const m = Math.max(0, Math.round(minutes)), h = Math.floor(m / 60);
  return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
}
export function human(state) {
  if (state === 'power_off') return 'Off';
  const s = String(state).replace(/_/g, ' ').trim().toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function doorView(d, states) {
  const s = states[d.entity], lock = domainOf(d.entity) === 'lock';
  if (offline(s)) return { offline: true, secure: false, word: 'Offline' };
  // A garage that says closed while its own sensor says open is reported as open.
  const ajar = !lock && d.sensor && states[d.sensor]?.state === 'on' && s.state === 'closed';
  const secure = s.state === (lock ? 'locked' : 'closed') && !ajar;
  const moving = ['opening', 'closing', 'locking', 'unlocking'].includes(s.state);
  return { secure, moving, word: ajar ? 'Open' : human(s.state), action: moving ? null : secure ? (lock ? 'unlock' : 'open') : lock ? 'lock' : 'close' };
}
export const DOOR_SERVICE = { lock: 'lock.lock', unlock: 'lock.unlock', open: 'cover.open_cover', close: 'cover.close_cover' };

export function applianceView(a, states, now) {
  const s = states[a.status];
  if (offline(s)) return { phase: 'offline', text: 'Offline' };
  const v = s.state, done = (a.done_states || []).includes(v);
  const active = !done && v !== 'unknown' && (a.idle_states ? !a.idle_states.includes(v) : (a.active_states || []).includes(v));
  const bad = v === 'error', view = { phase: bad ? 'error' : active ? 'active' : done ? 'done' : 'idle', text: bad ? 'Needs a look' : done ? 'Done' : v === 'unknown' ? 'Idle' : human(v) };
  if (!active || !a.remaining) return view;
  const raw = states[a.remaining]?.state ?? '';
  const min = a.remaining_kind === 'timestamp' ? (Date.parse(raw) - now) / 6e4 : Number.parseFloat(raw) * (a.remaining_kind === 'hours' ? 60 : 1);
  return Number.isFinite(min) && min > 0 ? { ...view, text: `${view.text}, ${span(min)} left` } : view;
}
export function holdUntil(state, now) {
  const at = Number(state?.attributes?.timestamp) * 1000;
  return Number.isFinite(at) && at > +now ? new Date(at) : null;
}
export const BAND_GAP = 3;
/** New heat and cool targets after one step, or null when the step would leave the limits or close the gap. */
export function stepBand(band, which, delta, limits) {
  const next = { ...band, [which]: band[which] + delta };
  if (next.low < limits[0] || next.high > limits[1] || next.high - next.low < BAND_GAP) return null;
  return next;
}
export function attentionItems(c, states) {
  const out = [];
  for (const a of c.attention) {
    const s = states[a.entity];
    if (a.offline ? offline(s) : s && (a.states ? a.states.includes(s.state) : a.below != null && Number.parseFloat(s.state) < a.below)) out.push({ entity: a.entity, text: a.text.replace('{state}', s?.state ?? '') });
  }
  for (const r of c.rooms) for (const l of r.lights || []) {
    if (offline(states[l.entity])) out.push({ entity: l.entity, text: `${l.name} in ${r.name} is offline` });
  }
  return out;
}
export function problemsIn(c) {
  const need = ['personas', 'rooms', 'scenes', 'climate', 'doors', 'media', 'appliances', 'prayers', 'people', 'overrides', 'attention', 'system', 'cameras'];
  const out = need.filter((k) => !c?.[k]).map((k) => `"${k}" is missing`);
  if (!out.length && !c.personas.guest?.only) out.push('the guest view must list its modules in "only"');
  return out;
}
