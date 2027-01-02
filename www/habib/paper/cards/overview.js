// Overview: date and weather, prayer times, favorites, scenes, and the smaller household cards.
import { html, nothing, repeat } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.8.2';
import { icon, skyIcon, skyWord } from '../icons.js?v=1.8.2';
import { head, foldButton, quick, favRow, line, tile, slider, quiet, countOn, deg } from '../kit.js?v=1.8.2';

const sun = (p, key) => { const at = new Date(p.st('sun.sun')?.attributes?.[key]); return Number.isNaN(+at) ? null : K.clock(at); };

/** The next prayer. The lattice is the eight-pointed khatam: two squares, one turned, pressed faintly into the paper. */
const coming = (p, next, shut = false) => html`<div class="coming"><svg class="khatam" aria-hidden="true"><defs><pattern id="khatam" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M11 11h24v24H11zM23 6l17 17-17 17L6 23z"/><circle cx="23" cy="23" r="4.5"/></pattern></defs><rect width="100%" height="100%" fill="url(#khatam)"/></svg>
    <span class="caps">Next prayer${next.tomorrow ? ', tomorrow' : ''}</span>${foldButton(p, 'Prayer Times', shut)}<div class="line"><b>${next.name}</b><time>${K.clock(next.at)}</time><span class="left"><b>${K.span(next.minutes)}</b></span></div>
    <div class="bar" role="progressbar" aria-label="Time until ${next.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(next.progress * 100)}><i style="width:${(next.progress * 100).toFixed(1)}%"></i></div></div>`;

export default {
  date: {
    title: 'Date and Weather',
    brief(p) { const s = p.st(p.c.weather); return { title: p.now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), text: K.offline(s) ? '' : `${deg(s.attributes.temperature)} ${skyWord(s.state)}` }; },
    draw(p) {
      const { now } = p, sky = p.st(p.c.weather), day = p.forecast?.[0], h = K.hijri(now);
      return html`<div class="date"><span class="num">${now.getDate()}</span>
        <span class="wk"><b>${now.toLocaleDateString('en-US', { weekday: 'long' })}</b><span>${now.toLocaleDateString('en-US', { month: 'long' })}<span class="year"> ${now.getFullYear()}</span></span>${h ? html`<span class="hijri">${h}</span>` : nothing}</span>${foldButton(p, 'Date and Weather')}</div>
        ${K.offline(sky) ? nothing : html`<p class="under"><span class="sky"><b>${icon(skyIcon(sky.state))}${deg(sky.attributes.temperature)}</b><span>${skyWord(sky.state)}</span></span>${day ? html`<span class="quiet range" aria-label="High ${deg(day.temperature)}${day.templow == null ? '' : `, Low ${deg(day.templow)}`}">${deg(day.temperature)}${day.templow == null ? '' : ` / ${deg(day.templow)}`}</span>` : nothing}</p>`}`;
    },
  },
  /** The month on the wall: today stands out, nothing to tap. */
  month: {
    title: 'Calendar',
    brief: (p) => ({ text: p.now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) }),
    draw(p) {
      const { now } = p, { lead, days, today } = K.monthGrid(now), h = K.hijri(now);
      return html`${head(p, now.toLocaleDateString('en-US', { month: 'long' }), quiet(now.getFullYear()), { name: 'Calendar', sub: h })}
        <div class="month" role="img" aria-label=${now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}>${[...'SMTWTFS'].map((d) => html`<i>${d}</i>`)}${[...Array(days).keys()].map((i) => html`<span class=${i + 1 === today ? 'today' : i + 1 < today ? 'past' : ''} style=${i ? nothing : `grid-column:${lead + 1}`}>${i + 1}</span>`)}</div>`;
    },
  },
  prayers: {
    title: 'Prayer Times',
    brief(p) { const { next } = p.prayers(); return next ? { title: next.name, text: K.clock(next.at) } : { text: 'Not Available' }; },
    // Folded, the card is the next prayer's panel alone. A tap anywhere on it opens the card.
    shut(p, id) {
      const { next } = p.prayers();
      return next ? html`<h2 class="sr">Prayer Times</h2><div class="peek" @click=${(e) => { if (!e.target.closest('.fold')) p.fold(id); }}>${coming(p, next, true)}</div>` : null;
    },
    draw(p) {
      const { rows, next } = p.prayers();
      if (!next) return html`${head(p, 'Prayer Times')}<p class="quiet">Prayer times are not available right now.</p>`;
      return html`<h2 class="sr">Prayer Times</h2>${coming(p, next)}
        <ul class="salah">${rows.map((r) => html`<li class="${r.past ? 'past' : ''} ${r.next ? 'next' : ''}" aria-current=${r.next ? 'time' : nothing}>${icon(r.icon)}<b>${r.name}</b>${r.next ? html`<span class="caps">Next</span>` : nothing}<time>${K.clock(r.at)}</time></li>`)}</ul>`;
    },
  },
  favorites: {
    title: 'Favorites',
    brief: (p) => countOn(p, p.favorites()),
    shut(p) { const list = p.favorites(); return list.length ? favRow(p, list) : null; },
    draw(p) {
      const list = p.favorites();
      return html`${head(p, 'Favorites', html`<button class="link" data-favorites aria-label="Choose favorites" @click=${() => p.open({ kind: 'favorites' })}>Edit</button>`)}
        ${list.length ? html`<div class="tiles">${repeat(list, (f) => f.entity, (f) => tile(p, f))}</div>` : html`<p class="quiet">Nothing here yet. Tap Edit to choose.</p>`}`;
    },
  },
  scenes: {
    title: 'Scenes', brief: () => ({ text: '' }),
    shut: (p) => quick(p, 'Scenes', p.c.scenes.map((s) => ({
      entity: s.entity, icon: s.icon, label: s.name, off: K.offline(p.st(s.entity)),
      tap: async () => { if (await p.do(s.entity, 'scene.turn_on', { name: s.name, quick: `run ${s.name}` })) p.say(`${s.name}: Done.`); },
    }))),
    draw: (p) => html`${head(p, 'Scenes')}<div class="taps">${p.c.scenes.map((s) => html`<button data-entity=${s.entity} class=${p.waiting(s.entity) ? 'is-wait' : ''} ?disabled=${K.offline(p.st(s.entity))} @click=${async () => { if (await p.do(s.entity, 'scene.turn_on', { name: s.name })) p.say(`${s.name}: Done.`); }}><span class="mark">${icon(s.icon)}</span>${s.name}</button>`)}</div>`,
  },
  /** One lamp, room or scene as a widget of its own. It is a shortcut, like a favorite, and asks the same way. */
  item: {
    title: (p, entity) => { const x = p.choices.flatMap((g) => g.items).find((i) => i.entity === entity); return x ? `${x.name}, ${x.note}` : 'Button'; },
    brief: () => ({ text: '' }),
    draw(p, entity) {
      const x = p.choices.flatMap((g) => g.items).find((i) => i.entity === entity), only = p.who === 'kiosk' && p.c.rooms.some((r) => r.lights.length === 1 && r.lights[0].entity === entity);
      return x ? tile(p, only ? { ...x, name: x.note, note: x.name } : x) : nothing;             // on the tablet a room's only lamp goes by its room: "Kitchen" is found faster than "Ceiling"
    },
  },
  /** A thin line between sections of a free page. */
  line: { title: 'Separator Line', brief: () => ({ text: '' }), draw: () => html`<hr>` },
  weather: {
    title: 'Weather',
    brief(p) { const s = p.st(p.c.weather); return { text: K.offline(s) ? 'Offline' : `${deg(s.attributes.temperature)} ${skyWord(s.state)}` }; },
    draw(p) {
      const s = p.st(p.c.weather);
      if (K.offline(s)) return html`${head(p, 'Weather')}<p class="quiet">The forecast is offline.</p>`;
      const days = (p.forecast || []).slice(0, 5), a = s.attributes, set = sun(p, 'next_setting'), rise = sun(p, 'next_rising'), day = p.st('sun.sun')?.state === 'above_horizon';
      return html`${head(p, 'Weather', set ? quiet(day ? `Sunset ${set}` : `Sunrise ${rise}`) : nothing)}<div class="wx">${icon(skyIcon(s.state))}<b>${deg(a.temperature)}</b><span class="txt"><b>${skyWord(s.state)}</b>${days[0]?.templow != null ? html`<small>High ${deg(days[0].temperature)}, Low ${deg(days[0].templow)}</small>` : nothing}</span></div>
        <div class="facts2"><div><small>Wind</small><b>${Math.round(a.wind_speed)} ${a.wind_speed_unit}</b></div><div><small>Humidity</small><b>${Math.round(a.humidity)}%</b></div></div>
        ${days.length ? html`<ul class="days">${days.map((d, i) => html`<li><span class="quiet">${i ? new Date(d.datetime).toLocaleDateString('en-US', { weekday: 'short' }) : 'Today'}</span>${icon(skyIcon(d.condition))}<b>${deg(d.temperature)}</b><span class="quiet">${d.templow == null ? '' : deg(d.templow)}</span></li>`)}</ul>` : html`<p class="quiet">${p.skyFailed ? 'The forecast could not be loaded.' : 'Loading the forecast.'}</p>`}`;
    },
  },
  media: {
    title: 'Listening',
    brief(p) { const on = p.c.media.filter((m) => p.st(m.entity)?.state === 'playing').map((m) => m.name); return { text: on.length ? `Playing: ${on.join(', ')}` : 'Quiet' }; },
    draw: (p) => html`${head(p, 'Listening')}${p.c.media.map((m) => {
      const s = p.st(m.entity), off = K.offline(s), a = s?.attributes || {}, playing = s?.state === 'playing', ready = ['playing', 'paused'].includes(s?.state), vol = Math.round((a.volume_level ?? 0) * 100);
      return html`${line(p, { entity: m.entity, name: m.name, mark: m.icon || 'speaker', on: playing ? true : null, tone: off ? 'off' : null, detail: off ? 'Offline' : ready && a.media_title ? [a.media_title, a.media_artist].filter(Boolean).join(', ') : ['idle', 'standby', 'on'].includes(s.state) ? 'Nothing Playing' : K.human(s.state),
        side: ready ? html`<button class="round" aria-label="${playing ? 'Pause' : 'Play'} ${m.name}" @click=${() => p.do(m.entity, 'media_player.media_play_pause', { name: m.name })}>${icon(playing ? 'pause' : 'play')}</button>` : nothing })}
        ${!off && a.volume_level != null && s.state !== 'off' ? slider(p, { entity: m.entity, now: vol, label: `${m.name} Volume`, commit: (v) => p.do(m.entity, 'media_player.volume_set', { data: { volume_level: v / 100 }, name: m.name }) }) : nothing}`;
    })}`,
  },
  family: {
    title: 'Family',
    brief(p) { const n = p.c.people.filter((x) => p.st(x.entity)?.state === 'home').length; return { text: n ? `${n} Home` : 'Nobody Home' }; },
    draw: (p) => html`${head(p, 'Family')}${p.c.people.map((x) => {
      const s = p.st(x.entity), at = s?.state, home = at === 'home', face = s?.attributes.entity_picture;
      return line(p, { entity: x.entity, name: x.name, mark: 'person', tone: home ? 'good' : null, detail: home ? 'Home' : at === 'not_home' ? 'Away' : !at || ['unknown', 'unavailable'].includes(at) ? 'Location Unknown' : K.titleCase(at), face: face && !p.noPicture.has(face) ? face : null });
    })}`,
  },
};
