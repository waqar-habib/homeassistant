import { css, html, nothing, type PropertyValues } from 'lit';
import { haptic, icon } from '../core/icons';
import { Subscription } from '../core/subscription';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

interface TodoItem { uid: string; summary: string; status: 'needs_action' | 'completed' }
interface CalendarEvent { summary: string; start: { dateTime?: string; date?: string } }
const DAYS = 7;

/** Two kinds: a two-way checklist (`grocery`) and a read-only upcoming list (`agenda`). */
export class HabibListCard extends HabibElement {
  static override properties = {
    ...HabibElement.properties,
    kind: {},
    todo: {},
    calendars: { attribute: false },
    items: { state: true },
    events: { state: true },
    problem: { state: true },
  };
  static override styles = [
    shared,
    css`
      .card { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
      form { display: flex; gap: 8px; }
      form input { flex: 1 1 0; width: 0; }
      .scroll { max-height: var(--habib-list-height, 420px); overflow-y: auto; overscroll-behavior: contain; }
      li button { width: 100%; }
      li[data-done] .name { text-decoration: line-through; color: var(--lg-text-secondary); }
      .box { width: 22px; height: 22px; border-radius: 7px; border: var(--lg-border-specular); display: inline-grid; place-items: center; flex: none; }
    `,
  ];

  declare kind: 'grocery' | 'agenda';
  declare todo?: string;
  declare calendars?: string[];
  declare items: TodoItem[] | null;
  declare events: CalendarEvent[] | null;
  declare problem: string;

  private fetchedFor = '';

  constructor() {
    super();
    this.kind = 'grocery';
    this.items = null;
    this.events = null;
    this.problem = '';
    new Subscription<{ items: TodoItem[] }>(
      this,
      () => (this.kind === 'grocery' && this.todo ? { type: 'todo/item/subscribe', entity_id: this.todo } : null),
      (data) => (this.items = data.items),
    );
  }
  protected override watched() {
    return this.kind === 'grocery' ? [this.todo ?? ''] : (this.calendars ?? []);
  }

  protected override updated(_changed: PropertyValues): void {
    void this.loadEvents();
  }
  /** Calendars are fetched once, then again only when a calendar entity changes. */
  private async loadEvents() {
    if (this.kind !== 'agenda' || !this.calendars?.length || !this.hass?.callApi) return;
    const key = this.calendars.map((id) => this.hass!.states[id]?.last_updated ?? this.hass!.states[id]?.state).join('|');
    if (key === this.fetchedFor) return;
    this.fetchedFor = key;
    const start = new Date();
    const end = new Date(start.getTime() + DAYS * 86_400_000);
    try {
      const lists = await Promise.all(
        this.calendars.map((id) => this.hass!.callApi!<CalendarEvent[]>('GET', `calendars/${id}?start=${start.toISOString()}&end=${end.toISOString()}`)),
      );
      const when = (e: CalendarEvent) => e.start.dateTime ?? e.start.date ?? '';
      this.events = lists.flat().sort((a, b) => when(a).localeCompare(when(b)));
      this.problem = '';
    } catch {
      this.problem = "Couldn't load the calendar.";
    }
  }

  private async write(service: 'add_item' | 'update_item', data: Record<string, unknown>) {
    haptic();
    const result = await this.runner!.run({ domain: 'todo', service, entity: this.todo!, data });
    this.problem = result.ok ? '' : "Couldn't update the list.";
    return result.ok;
  }
  private async add(e: Event) {
    e.preventDefault();
    const input = (e.target as HTMLFormElement).querySelector('input')!;
    const item = input.value.trim();
    if (item && (await this.write('add_item', { item }))) input.value = '';
  }

  private row(item: TodoItem) {
    const done = item.status === 'completed';
    return html`<li data-uid=${item.uid} ?data-done=${done}>
      <button class="plain" aria-pressed=${done ? 'true' : 'false'} @click=${() => this.write('update_item', { item: item.uid, status: done ? 'needs_action' : 'completed' })}>
        <span class="box">${done ? icon('check') : nothing}</span><span class="name grow">${item.summary}</span>
      </button>
    </li>`;
  }

  private grocery() {
    const state = this.hass!.states[this.todo!];
    if (!state || state.state === 'unavailable') return html`<div class="sub">Grocery list is offline.</div>`;
    const open = this.items?.filter((i) => i.status === 'needs_action') ?? [];
    const done = this.items?.filter((i) => i.status === 'completed') ?? [];
    return html`
      <form @submit=${this.add}>
        <input type="text" name="item" placeholder="Add an item" aria-label="Add a grocery item" autocomplete="off" />
        <button type="submit">Add</button>
      </form>
      <div class="scroll">
        ${this.items === null ? html`<div class="sub">Loading…</div>` : open.length ? html`<ul>${open.map((i) => this.row(i))}</ul>` : html`<div class="sub">Nothing to buy.</div>`}
        ${done.length ? html`<details><summary class="sub">Done (${done.length})</summary><ul>${done.map((i) => this.row(i))}</ul></details>` : nothing}
      </div>
    `;
  }

  private agenda() {
    if (!this.calendars?.length) return html`<div class="sub">No calendar connected.</div>`;
    if (this.events === null) return html`<div class="sub">Loading…</div>`;
    if (!this.events.length) return html`<div class="sub">Nothing in the next ${DAYS} days.</div>`;
    return html`<ul class="scroll">${this.events.map((e) => {
      const timed = Boolean(e.start.dateTime);
      const date = new Date(e.start.dateTime ?? `${e.start.date}T00:00:00`);
      const when = date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + (timed ? `, ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : '');
      return html`<li><div class="name">${e.summary}</div><div class="sub">${when}</div></li>`;
    })}</ul>`;
  }

  protected view() {
    const grocery = this.kind === 'grocery';
    return html`<div class="card">
      <h3>${icon(grocery ? 'list' : 'calendar')}${grocery ? 'Groceries' : 'Family calendar'}</h3>
      ${grocery ? this.grocery() : this.agenda()}
      ${this.problem ? html`<div class="note" role="status">${this.problem}</div>` : nothing}
    </div>`;
  }
}
customElements.define('habib-list-card', HabibListCard);
