import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { HomeAssistant } from '../types';

/** Shows "waiting" from a tap until the entity changes; after 10 s it reports no response. */
export class Pending implements ReactiveController {
  waiting = false;
  failed = false;
  private entity = '';
  private before: unknown;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(private host: ReactiveControllerHost & { hass?: HomeAssistant }, private timeoutMs = 10_000) {
    host.addController(this);
  }
  start(entity: string): void {
    this.stop();
    this.entity = entity;
    this.before = this.host.hass?.states[entity];
    this.waiting = true;
    this.failed = false;
    this.timer = setTimeout(() => this.fail(), this.timeoutMs);
    this.host.requestUpdate();
  }
  fail(): void {
    this.stop();
    this.failed = true;
    this.host.requestUpdate();
  }
  cancel(): void {
    this.stop();
    this.host.requestUpdate();
  }
  private stop(): void {
    clearTimeout(this.timer);
    this.waiting = false;
  }
  hostUpdate(): void {
    if (this.waiting && this.host.hass?.states[this.entity] !== this.before) this.stop();
  }
  hostDisconnected(): void {
    this.stop();
  }
}
