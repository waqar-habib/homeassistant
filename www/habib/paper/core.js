// Paper dashboard: all logic without DOM or Lit, so node can test it (tests/ui/paper-core.test.mjs).
// /local is public: no names and no entity IDs in this folder. Everything comes from the dashboard config.

export const VERSION = '1.8.2';
import * as G from './grid.js?v=1.8.2';
const domainOf = (id) => id.slice(0, id.indexOf('.'));
const uniq = (list) => [...new Set(list.filter(Boolean))];

// ---------- words ----------
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);
const UNITS = new Set(['min', 'h', 'kWh', 'am', 'pm']);
const cap = (word) => word.replace(/^([^A-Za-z0-9]*)([a-z])/, (_, lead, c) => lead + c.toUpperCase());
/** Every label reads in title case. A word that already has a capital (HomePod, iPhone) and units (min, kWh) are left alone. */
export function titleCase(text) {
  const words = String(text).split(' ');
  return words.map((w, i) => (/[A-Z]/.test(w) || UNITS.has(w) || (i > 0 && i < words.length - 1 && SMALL.has(w)) ? w : w.split('-').map(cap).join('-'))).join(' ');
}

// ---------- folded cards ----------
/** A phone starts with these folded to one line; larger screens start open. */
export const PHONE_FOLDED = ['prayers', 'favorites', 'scenes', 'doors'];
/** `folded` and `opened` are what this device chose; without a choice the screen decides. */
export function isShut(prefs, page, id, shell) {
  const key = `${page}/${id}`;
  if ((prefs.folded || []).includes(key)) return true;
  if ((prefs.opened || []).includes(key)) return false;
  return shell === 'phone' && PHONE_FOLDED.includes(id);
}
export function toggleFold(prefs, page, id, shell) {
  const key = `${page}/${id}`, without = (list) => (list || []).filter((k) => k !== key);
  return isShut(prefs, page, id, shell) ? { folded: without(prefs.folded), opened: [...without(prefs.opened), key] } : { folded: [...without(prefs.folded), key], opened: without(prefs.opened) };
}

// ---------- who is looking ----------
export function resolvePersona(config, userName) {
  const hit = Object.entries(config.personas).find(([, p]) => (p.users || []).includes(userName));
  return hit ? hit[0] : 'guest';                                  // an unknown user gets the smallest view
}

// ---------- modules: what each one reads and may change ----------
export const energySources = (c) => c.energy?.sources || [];
const lamps = (room) => [room.group, ...(room.lights || []).map((l) => l.entity)];
/** Every entity named anywhere in a piece of the config. */
const named = (x) => (typeof x === 'string' ? (/^[a-z_]+\.[a-z0-9_]+$/.test(x) ? [x] : []) : x && typeof x === 'object' ? Object.values(x).flatMap(named) : []);
/** The parts of the house on the Lights page (`level` of a room), in the order of the rooms. */
export const levelId = (r) => `level:${r.level.toLowerCase()}`;
export const levels = (c) => uniq(c.rooms.map((r) => r.level && levelId(r)));
/** A machine is `appliance:washer`. The litter box keeps the name its card always had. */
export const machineId = (a) => (a.kind === 'litter' ? 'litter' : `appliance:${a.id}`);
export function moduleEntities(id, c) {
  const room = id.startsWith('room:') && c.rooms.find((r) => r.id === id.slice(5) && !r.nursery);
  if (room) return { write: [...lamps(room), ...(room.extras || []).map((e) => e.entity)], read: [] };
  if (id.startsWith('cam:')) return { write: [], read: c.cameras.filter((x) => x.id === id.slice(4)).map((x) => x.entity) };
  if (id.startsWith('floor:')) return { write: c.climate.filter((t) => G.floorId(t) === id).map((t) => t.entity), read: [...c.climate.filter((t) => G.floorId(t) === id).map((t) => t.hold), c.outdoor_temp] };
  if (id.startsWith('level:')) { const rooms = c.rooms.filter((r) => r.level && levelId(r) === id && !r.nursery); return { write: rooms.flatMap((r) => [...lamps(r), ...(r.extras || []).map((e) => e.entity)]), read: [] }; }   // the Nursery's own card brings its permissions
  const mach = c.appliances.find((a) => machineId(a) === id);
  if (mach) return { write: machineRules([mach]).map((r) => r.entity), read: named(mach) };
  const nursery = c.rooms.find((r) => r.nursery);
  switch (id) {
    case 'date': return { write: [], read: [c.weather] };
    case 'month': return { write: [], read: [] };
    case 'prayers': return { write: [], read: [...c.prayers.map((p) => p.entity), c.next_prayer] };
    case 'favorites': return { write: [], read: [] };                // only shortcuts: adds no permission of its own
    case 'lightsum': return { write: [c.lights_off], read: c.rooms.flatMap(lamps) };
    case 'lights': return { write: [...c.rooms.filter((r) => !r.nursery).map((r) => r.group), c.lights_off], read: c.rooms.filter((r) => !r.nursery).flatMap(lamps) };
    case 'scenes': return { write: c.scenes.map((s) => s.entity), read: [] };
    case 'comfort': case 'zones': case 'climate24':
    case 'climate': return { write: c.climate.map((t) => t.entity), read: [...c.climate.map((t) => t.hold), c.outdoor_temp, c.weather] };
    case 'doors': return { write: c.doors.map((d) => d.entity), read: c.doors.flatMap((d) => [d.sensor, d.battery]) };
    case 'garage': { const g = c.doors.find((d) => domainOf(d.entity) === 'cover'); return { write: g ? [g.entity] : [], read: g ? [g.sensor] : [] }; }
    case 'cameras': return { write: [], read: c.cameras.map((x) => x.entity) };
    case 'quiet': return { write: [], read: [...c.doors.flatMap((d) => [d.entity, d.sensor]), ...c.cameras.map((x) => x.entity), ...named(c.attention), ...c.rooms.flatMap(lamps), ...c.climate.map((t) => t.entity), ...c.people.map((x) => x.entity), ...named(c.appliances)] };
    case 'activity': return { write: [], read: (c.activity || []).map((a) => a.entity) };
    case 'media': return { write: c.media.map((m) => m.entity), read: [] };
    case 'shopping': return { write: [c.shopping], read: [] };
    case 'appliances': return { write: [], read: named(c.appliances) };
    case 'energy_day': case 'energy_week':
    case 'energy_now': return { write: [], read: energySources(c).flatMap((s) => [s.today, s.month, s.last_month]) };
    case 'weather': return { write: [], read: [c.weather] };
    case 'family': return { write: [], read: c.people.map((p) => p.entity) };
    case 'tonight': return { write: c.overrides.map((o) => o.entity), read: [] };
    case 'nursery': return nursery ? { write: [...lamps(nursery), ...(nursery.extras || []).map((e) => e.entity)], read: [] } : { write: [], read: [] };
    case 'system': return { write: [], read: c.system.map((s) => s.entity) };
    default: return { write: [], read: [] };
  }
}
export function allModules(c) {
  return ['date', 'month', 'prayers', 'favorites', 'scenes', 'lights', 'lightsum', ...levels(c), 'climate', 'doors', 'media', 'shopping', 'appliances', 'weather', 'family', 'cameras', 'tonight',
    'comfort', 'zones', 'climate24', 'garage', 'quiet', 'activity', ...(energySources(c).length ? ['energy_day', 'energy_week', 'energy_now'] : []),  ...c.appliances.map(machineId), ...c.cameras.map((x) => `cam:${x.id}`), ...c.climate.map(G.floorId),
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
    overrides: keep(c.overrides), attention: (c.attention || []).filter((a) => !named(a).some((e) => out.has(e))), system: keep(c.system), people: keep(c.people), activity: keep(c.activity) };
}

// ---------- the only gate for service calls (rules carried over from ui-v2/src/core/actions.ts) ----------
const SERVICES = new Set(['light.turn_on', 'light.turn_off', 'switch.turn_on', 'switch.turn_off', 'scene.turn_on', 'script.turn_on', 'lock.lock', 'lock.unlock',
  'cover.open_cover', 'cover.close_cover', 'climate.set_temperature', 'climate.set_hvac_mode', 'media_player.media_play_pause', 'media_player.volume_set', 'todo.add_item', 'todo.update_item']);
/** What a machine may be told to do is listed one by one in the config (`controls`, `light`, `settings`), never more than that. */
const MACHINE = { select: 'select.select_option', button: 'button.press', vacuum: 'vacuum.start', water_heater: 'water_heater.set_operation_mode', number: 'number.set_value' };
const MACHINE_SERVICES = new Set(Object.values(MACHINE));
export function machineRules(list) {
  return (list || []).flatMap((a) => [...(a.controls || []), ...(a.light ? [{ entity: a.light.entity, option: a.light.on, asks: false }, { entity: a.light.entity, option: a.light.off, asks: false }] : []), ...(a.settings || [])]
    .map((r) => ({ ...r, service: MACHINE[domainOf(r.entity)] })).filter((r) => r.service));
}
/** The data one control sends. */
export const machineData = (r, value) => (r.service === MACHINE.select ? { option: r.option } : r.service === MACHINE.water_heater ? { operation_mode: r.option } : r.service === MACHINE.number ? { value } : undefined);
const sameData = (a = {}, b = {}) => Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) => b[k] === v);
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
    machines: machineRules(view.appliances),
    safety: new Map((c.doors || []).filter((d) => d.safety).map((d) => [d.entity, d.safety])),
  };
}
/** null when the call may run, otherwise the reason it may not. */
export function refusal(req, states, policy) {
  const { service, entity, data = {}, confirmed } = req;
  if (!/^[a-z_]+\.[a-z0-9_]+$/.test(entity || '') || TARGETS.some((k) => k in data)) return 'bad_target';
  if (!SERVICES.has(service) && !MACHINE_SERVICES.has(service)) return 'unknown_service';
  if (domainOf(entity) !== domainOf(service)) return 'bad_target';
  const members = expand(entity, states);
  if (members.some((e) => policy.neverShow.has(e))) return 'never_show';
  if (!policy.writable.has(entity)) return 'not_allowed';
  if (offline(states[entity])) return 'offline';
  const isolated = policy.isolated.has(entity);
  if (!isolated && members.some((e) => policy.isolated.has(e))) return 'nursery_inside';
  const dom = domainOf(entity);
  if (MACHINE_SERVICES.has(service)) {
    const rule = (policy.machines || []).find((r) => r.entity === entity && r.service === service && sameData(data, machineData(r, data.value)));
    if (!rule) return 'not_allowed';
    const { min, max } = states[entity].attributes || {};
    if (dom === 'number' && !(Number.isInteger(data.value) && data.value >= min && data.value <= max)) return 'bad_target';
    if (rule.ready && states[rule.ready]?.state !== 'on') return 'not_ready';
    return rule.asks === false || confirmed ? null : 'needs_confirm';
  }
  if (service === 'climate.set_hvac_mode' && !(states[entity].attributes.hvac_modes || []).includes(data.hvac_mode)) return 'bad_target';
  if ((dom === 'lock' || dom === 'cover' || service === 'climate.set_hvac_mode' || policy.confirm.has(entity)) && !confirmed) return 'needs_confirm';
  return null;
}
/** How a control that needs confirming asks: 'hold' (press and hold) or 'double_tap'. A lock or door without a setting is held. */
export const SAFETY = ['double_tap', 'hold'];
export function safetyFor(entity, policy) {
  return policy.safety?.get(entity) || (['lock', 'cover'].includes(domainOf(entity)) ? 'hold' : 'double_tap');
}
/** Pictures that may play at the same time, by person. Nobody without a setting gets live video. */
export const maxLive = (c, persona, shell) => Math.min(c.personas[persona].max_live ?? 0, shell === 'phone' ? 2 : 4);
const UNKNOWN_IS_OFFLINE = new Set(['light', 'lock', 'cover', 'climate', 'switch', 'media_player']);
export const offline = (s) => !s || s.state === 'unavailable' || (s.state === 'unknown' && UNKNOWN_IS_OFFLINE.has(domainOf(s.entity_id)));

// ---------- layouts: a page is a list of columns, a column is a list of module ids ----------
/** Phone under 768, tablet under 1024, wide above. The names are also the keys of saved layouts. */
export const shellFor = (width) => (width < 768 ? 'phone' : width < 1024 ? 'tablet' : 'wide');
/** Larger text needs wider columns, so it can lower the number of columns. */
export const columnsFor = (shell, width, size = 1) => (shell === 'phone' ? 1 : shell === 'tablet' ? (width / size < 560 ? 1 : 2) : width / size < 800 ? 2 : width / size < 1240 ? 3 : 4);
/** Room the dock takes on the right of a tablet or computer. It grows with the text, up to a point. */
export const railWidth = (size) => Math.round(82 * Math.min(size, 1.2));
/** Column widths apply only while the page has the columns they were made for. */
export const columnWidths = (cols, widths) => cols.map((_, i) => `minmax(0, ${widths?.length === cols.length ? widths[i] : 1}fr)`).join(' ');
export const SIZES = [0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6];
/** Text and button size before anyone changes it: the same on every screen (the owner found 120% on the tablet crowded). */
export const DEFAULT_SIZE = 1;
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
  cols = cols.map((col) => col.flatMap((id) => (id === 'attention' ? (cols.flat().includes('quiet') ? [] : ['quiet']) : id === 'day' ? ['date', 'prayers'] : id)));           // 1.0 layouts had one card for both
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

// ---------- which pages are shown ----------
/** `hidden_pages` is the house default; `chosen` ({id: true or false}) is what this person set in Menu. Home always shows. */
export const pageShown = (c, page, first, chosen) => page.id === first || (chosen?.[page.id] ?? !(c.hidden_pages || []).includes(page.id));
export const visiblePages = (c, persona, chosen) => { const all = c.personas[persona].pages; return all.filter((p) => pageShown(c, p, all[0].id, chosen)); };
/** The dock holds this many. Further pages are in the Menu. */
export const DOCK = 6;
/** Pages in the order of the dock: what this person chose (`own`), else the house's order (`dock`). The first one is the page that opens. A page missing from the list goes to the end. */
export function orderPages(pages, house, own) {
  const order = Array.isArray(own) && own.length ? own : house || [], at = (g) => { const i = order.indexOf(g.id); return i < 0 ? order.length : i; };
  return pages.map((g, i) => [g, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(([g]) => g);
}

// ---------- favorites ----------
/** Everything that can be a favorite, by room. Only what this person may already switch. */
export function favoriteOptions(c, writable) {
  const groups = c.rooms.map((r) => ({ title: r.name, items: [
    ...(r.lights.length > 1 ? [{ entity: r.group, name: r.name, short: `${r.short || r.name} All`, note: 'All Lamps', icon: r.icon }] : []),
    ...r.lights.map((l) => ({ entity: l.entity, name: l.name, short: l.short, note: r.name, icon: r.icon })),
    ...(r.extras || []).map((x) => ({ entity: x.entity, name: x.name, short: x.short, note: r.name, icon: x.icon }))] }));
  groups.push({ title: 'Scenes', items: c.scenes.map((s) => ({ ...s, note: 'Scene' })) });
  return groups.map((g) => ({ ...g, items: g.items.filter((x) => writable.has(x.entity)) })).filter((g) => g.items.length);
}
/** Every single button there is, as card ids. */
export const itemIds = (groups) => groups.flatMap((g) => g.items.map((x) => `item:${x.entity}`));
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

/** The month as a wall calendar: empty places before the first, number of days, today, rows. Weeks start on Sunday. */
export function monthGrid(now) {
  const y = now.getFullYear(), m = now.getMonth(), lead = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  return { lead, days, today: now.getDate(), weeks: Math.ceil((lead + days) / 7) };
}
/** `night` of a person, [from, to] in hours: then the page is dark, whatever the device chose. For a screen that stands in a dark room. */
export function isNight(persona, now) {
  if (!persona.night) return false;
  const [from, to] = persona.night, h = now.getHours();
  return from < to ? h >= from && h < to : h >= from || h < to;
}

// ---------- the light menu ----------
/** All a lamp can be set to from here (owner, 1.8.2). */
export const TONES = [{ id: 'warm', name: '2700K', data: { color_temp_kelvin: 2700 } }, { id: 'neutral', name: '3500K', data: { color_temp_kelvin: 3500 } }, { id: 'red', name: 'Red', data: { hs_color: [0, 100] } }];
const modesOf = (s) => s?.attributes?.supported_color_modes || [];
export const canDim = (s) => modesOf(s).some((m) => m !== 'onoff');
export const tonesFor = (s) => TONES.filter((t) => (t.id === 'red' ? modesOf(s).some((m) => ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(m)) : modesOf(s).includes('color_temp')));
/** Which of the three a lamp shows now. Lamps report a few kelvin or degrees beside what they were sent. */
export function toneOf(s) {
  const a = s?.attributes || {};
  if (s?.state !== 'on') return null;
  if (a.color_mode === 'color_temp') return Math.abs(a.color_temp_kelvin - 2700) <= 150 ? 'warm' : Math.abs(a.color_temp_kelvin - 3500) <= 150 ? 'neutral' : null;
  return a.hs_color && a.hs_color[1] >= 85 && (a.hs_color[0] <= 12 || a.hs_color[0] >= 348) ? 'red' : null;
}
/** What a lamp or a whole room is called, or null when it is neither. */
export function lampName(c, entity) {
  for (const r of c.rooms) {
    if (r.lights.length > 1 && r.group === entity) return { name: r.name, room: 'All Lamps', icon: r.icon };
    const l = r.lights.find((x) => x.entity === entity) || (r.group === entity && r.lights[0]);
    if (l) return { name: l.name, room: r.name, icon: l.icon || 'bulb' };
  }
  return null;
}

// ---------- device views ----------
export const clock = (d) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export function span(minutes) {
  const m = Math.max(0, Math.round(minutes)), h = Math.floor(m / 60);
  return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
}
export function human(state) {
  if (state === 'power_off') return 'Off';
  return titleCase(String(state).replace(/_/g, ' ').trim().toLowerCase());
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
  const bad = v === 'error', view = { active, word: human(v), phase: bad ? 'error' : active ? 'active' : done ? 'done' : 'idle', text: bad ? 'Needs a Look' : done ? 'Done' : v === 'unknown' ? 'Idle' : human(v) };
  if (!active || !a.remaining) return view;
  const raw = states[a.remaining]?.state ?? '';
  const min = a.remaining_kind === 'timestamp' ? (Date.parse(raw) - now) / 6e4 : Number.parseFloat(raw) * (a.remaining_kind === 'hours' ? 60 : 1);
  return Number.isFinite(min) && min > 0 ? { ...view, minutes: min, text: `${view.text}, ${span(min)} left` } : view;
}
export function holdUntil(state, now) {
  const at = Number(state?.attributes?.timestamp) * 1000;
  return Number.isFinite(at) && at > +now ? new Date(at) : null;
}
/** What can be stepped in this mode: a heat and cool band, one target, or nothing. */
export function climateTargets(s) {
  const a = s?.attributes || {};
  if (s?.state === 'heat_cool' && a.target_temp_low != null) return { low: a.target_temp_low, high: a.target_temp_high };
  if (s?.state === 'heat' && a.temperature != null) return { low: a.temperature };
  if (s?.state === 'cool' && a.temperature != null) return { high: a.temperature };
  return null;
}
export const targetData = (b) => (b.low != null && b.high != null ? { target_temp_low: b.low, target_temp_high: b.high } : { temperature: b.low ?? b.high });
export function average(list) { const n = list.filter(Number.isFinite); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; }
export function greeting(now) { const h = now.getHours(); return h < 4 || h >= 21 ? 'Good Night' : h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'; }
export const BAND_GAP = 3;
/** New heat and cool targets after one step, or null when the step would leave the limits or close the gap. */
export function stepBand(band, which, delta, limits) {
  const next = { ...band, [which]: band[which] + delta };
  if (next.low < limits[0] || next.high > limits[1] || next.high - next.low < BAND_GAP) return null;
  return next;
}
/** Everything that is not as it should be, as {entity, name, value, icon}. A device is listed once. `attention` in the config says what else to watch. */
export function houseIssues(c, states) {
  const out = [], add = (x) => { if (!out.some((o) => o.entity === x.entity)) out.push(x); };
  for (const d of c.doors) { const v = doorView(d, states), lock = domainOf(d.entity) === 'lock'; if (!v.secure) add({ entity: d.entity, name: d.name, value: v.word, icon: lock ? 'unlock' : 'garageopen' }); }
  for (const a of c.attention) {
    const ids = a.entities || [a.entity], low = ids.filter((id) => a.offline ? offline(states[id]) : states[id] && (a.states ? a.states.includes(states[id].state) : a.below != null && Number.parseFloat(states[id].state) < a.below));
    if (low.length) add({ entity: low[0], name: a.name, icon: a.icon, value: a.say.replace('{state}', Math.min(...low.map((id) => Math.round(Number.parseFloat(states[id]?.state))))) });
  }
  for (const x of c.cameras) if (offline(states[x.entity])) add({ entity: x.entity, name: `${x.name} Camera`, value: 'Offline', icon: 'camera' });
  for (const r of c.rooms) for (const l of r.lights || []) if (offline(states[l.entity])) add({ entity: l.entity, name: `${r.name} ${l.name}`, value: 'Offline', icon: 'bulb' });
  return out;
}
export function problemsIn(c) {
  const need = ['personas', 'rooms', 'scenes', 'climate', 'doors', 'media', 'appliances', 'prayers', 'people', 'overrides', 'attention', 'system', 'cameras'];
  const out = need.filter((k) => !c?.[k]).map((k) => `"${k}" is missing`);
  if (out.length) return out;
  if (!c.personas.guest?.only) out.push('the guest view must list its modules in "only"');
  for (const [who, p] of Object.entries(c.personas)) if (p.night && !(p.night.length === 2 && p.night.every((h) => Number.isInteger(h) && h >= 0 && h < 24))) out.push(`${who}: "night" needs two hours from 0 to 23`);
  for (const d of c.doors) if (d.safety && !SAFETY.includes(d.safety)) out.push(`"${d.safety}" is not a safety setting`);
  for (const id of c.hidden_pages || []) if (!Object.values(c.personas).some((p) => (p.pages || []).slice(1).some((g) => g.id === id))) out.push(`"${id}" in hidden_pages is not a page that can be hidden`);
  for (const id of c.dock || []) if (!Object.values(c.personas).some((p) => (p.pages || []).some((g) => g.id === id))) out.push(`"${id}" in dock is not a page`);
  for (const a of c.attention) if (!a.name || !a.say || !(a.entity || a.entities?.length)) out.push('a warning in "attention" needs an entity, a name and words');
  for (const a of c.appliances) if (!a.id || !a.kind) out.push(`the machine "${a.name}" needs an id and a kind`);
  const known = new Set([...allModules(c), ...itemIds(favoriteOptions(c, { has: () => true }))]);
  for (const [who, p] of Object.entries(c.personas)) for (const page of p.pages || []) for (const cols of Object.values(page.layout)) for (const id of cols.flat()) if (!known.has(id)) out.push(`${who}, ${page.id}: there is no card "${id}"`);
  // A free page: every widget exists, lies inside the page and covers no other.
  for (const [who, p] of Object.entries(c.personas)) for (const page of p.pages || []) {
    if (!page.canvas) continue;
    const ids = page.canvas.map((b) => b[0]), kept = G.readCanvas(page.canvas, (id) => known.has(id)), flat = kept.map((b) => [b.id, b.x, b.y, b.w, b.h].join());
    page.canvas.forEach((b, i) => { if (!known.has(ids[i])) out.push(`${who}, ${page.id}: there is no card "${ids[i]}"`); else if (!flat.includes(b.join())) out.push(`${who}, ${page.id}: "${ids[i]}" does not fit where it is placed`); });
  }
  return out;
}
