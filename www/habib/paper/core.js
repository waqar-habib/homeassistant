// Paper dashboard: all logic without DOM or Lit, so node can test it (tests/ui/paper-core.test.mjs).
// /local is public: no names and no entity IDs in this folder. Everything comes from the dashboard config.

export const VERSION = '1.2.1';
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
    case 'date': return { write: [], read: [c.weather] };
    case 'prayers': return { write: [], read: [...c.prayers.map((p) => p.entity), c.next_prayer] };
    case 'favorites': return { write: [], read: [] };                // only shortcuts: adds no permission of its own
    case 'lights': return { write: [...c.rooms.filter((r) => !r.nursery).map((r) => r.group), c.lights_off], read: c.rooms.filter((r) => !r.nursery).flatMap(lamps) };
    case 'scenes': return { write: c.scenes.map((s) => s.entity), read: [] };
    case 'climate': return { write: c.climate.map((t) => t.entity), read: c.climate.map((t) => t.hold) };
    case 'doors': return { write: c.doors.map((d) => d.entity), read: c.doors.flatMap((d) => [d.sensor, d.battery]) };
    case 'cameras': return { write: [], read: c.cameras.map((x) => x.entity) };
    case 'media': return { write: c.media.map((m) => m.entity), read: [] };
    case 'shopping': return { write: [c.shopping], read: [] };
    case 'appliances': return { write: [], read: c.appliances.flatMap((a) => [a.status, a.remaining]) };
    case 'weather': return { write: [], read: [c.weather] };
    case 'family': return { write: [], read: c.people.map((p) => p.entity) };
    case 'tonight': return { write: c.overrides.map((o) => o.entity), read: [] };
    case 'nursery': return nursery ? { write: [...lamps(nursery), ...(nursery.extras || []).map((e) => e.entity)], read: [] } : { write: [], read: [] };
    case 'attention': return { write: [], read: c.attention.map((a) => a.entity) };
    case 'system': return { write: [], read: c.system.map((s) => s.entity) };
    default: return { write: [], read: [] };
  }
}
export function allModules(c) {
  return ['date', 'prayers', 'favorites', 'attention', 'scenes', 'lights', 'climate', 'doors', 'media', 'shopping', 'appliances', 'weather', 'family', 'cameras', 'tonight',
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
/** Larger text needs wider columns, so it can lower the number of columns. */
export const columnsFor = (shell, width, size = 1) => (shell === 'dock' ? 1 : width < 960 || width / size < 880 ? 2 : 3);
export const SIZES = [0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6];
/** Text and button size before anyone changes it: larger on tablets, which are used at arm's length. */
export const sizeFor = (persona, coarse, shortSide) => ((persona === 'kiosk' || coarse) && shortSide >= 600 ? 1.2 : 1);
export function stepSize(size, dir) {
  const i = SIZES.reduce((best, s, k) => (Math.abs(s - size) < Math.abs(SIZES[best] - size) ? k : best), 0);
  return SIZES[Math.max(0, Math.min(SIZES.length - 1, i + dir))];
}

/** Saved layout if there is one, without modules that are gone, no longer allowed, or listed twice. The date always leads its page. */
export const PINNED = 'date';
/** `added`: cards that joined this page after the person saved it. Each is put in once, where the standard page has it. */
export function resolveLayout(standard, saved, allowed, added = []) {
  const seen = new Set(), own = Array.isArray(saved) && saved.length && saved.every(Array.isArray);
  let cols = own ? saved : standard || [[]];
  if (own) for (const id of added) {
    const c = standard.findIndex((col) => col.includes(id));
    if (c >= 0 && !cols.flat().includes(id)) cols = placeModule(cols, id, c, standard[c].indexOf(id));
  }
  cols = cols.map((col) => col.flatMap((id) => (id === 'day' ? ['date', 'prayers'] : id)));           // 1.0 layouts had one card for both
  if (standard?.[0]?.[0] === PINNED) cols = cols.map((col, i) => [...(i ? [] : [PINNED]), ...col.filter((id) => id !== PINNED)]);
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

// ---------- favorites ----------
/** Everything that can be a favorite, by room. Only what this person may already switch. */
export function favoriteOptions(c, writable) {
  const groups = c.rooms.map((r) => ({ title: r.name, items: [
    ...(r.lights.length > 1 ? [{ entity: r.group, name: r.name, note: 'All lamps', icon: r.icon }] : []),
    ...r.lights.map((l) => ({ entity: l.entity, name: l.name, note: r.name, icon: r.icon })),
    ...(r.extras || []).map((x) => ({ entity: x.entity, name: x.name, note: r.name, icon: x.icon }))] }));
  groups.push({ title: 'One tap', items: c.scenes.map((s) => ({ ...s, note: 'One tap' })) });
  return groups.map((g) => ({ ...g, items: g.items.filter((x) => writable.has(x.entity)) })).filter((g) => g.items.length);
}
export function pickFavorites(saved, standard, groups) {
  const all = new Map(groups.flatMap((g) => g.items).map((x) => [x.entity, x]));
  return uniq(Array.isArray(saved) ? saved : standard || []).map((id) => all.get(id)).filter(Boolean);
}

// ---------- date and prayers ----------
const HIJRI = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'];
/** Umm al-Qura calendar, changing at midnight like the household's Prayer Times page. Empty when the browser has no such calendar. */
export function hijri(now) {
  const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
  if (!f.resolvedOptions().calendar.startsWith('islamic')) return '';
  const p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return `${p.day} ${HIJRI[p.month - 1]} ${p.year} AH`;
}
const DAY = 864e5, sameDay = (a, b) => a.toDateString() === b.toDateString();
/** Today's prayers plus the coming one with its progress. A sensor still on yesterday's date (after midnight) is read by its clock time. */
export function prayerTimes(prayers, states, nextId, now) {
  const s = states[nextId], startsAt = s?.attributes?.starts_at ? new Date(s.attributes.starts_at) : null;
  const rows = prayers.map((p) => {
    const t = new Date(states[p.entity]?.state);
    if (Number.isNaN(+t)) return null;
    const at = new Date(now);
    at.setHours(t.getHours(), t.getMinutes(), 0, 0);
    if (startsAt && s.state === p.name && sameDay(startsAt, now)) at.setTime(+startsAt);
    return { name: p.name, icon: p.icon, at, past: at <= now };
  }).filter(Boolean).sort((a, b) => a.at - b.at);
  if (!rows.length) return { rows, next: null };
  let next = rows.find((r) => !r.past), before = rows.filter((r) => r.past).at(-1)?.at;
  if (!next) {                                                    // after the last prayer: the first row becomes tomorrow's
    next = rows[0];
    next.at = startsAt > now && s.state === next.name ? startsAt : new Date(+next.at + DAY);
    next.past = false;
    next.tomorrow = true;
  }
  before ??= new Date(+rows.at(-1).at - DAY);                     // before the first prayer: last night's
  next.next = true;
  return { rows, next: { ...next, minutes: (next.at - now) / 6e4, progress: Math.min(1, Math.max(0, (now - before) / (next.at - before))) } };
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
