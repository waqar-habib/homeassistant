import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { HomeAssistant } from '../types';

/** One push subscription tied to the life of its element. No polling. */
export class Subscription<T> implements ReactiveController {
  private key = '';
  private unsubscribe?: () => void;
  private generation = 0;

  constructor(
    private host: ReactiveControllerHost & { hass?: HomeAssistant },
    private message: () => Record<string, unknown> | null,
    private receive: (data: T) => void,
  ) {
    host.addController(this);
  }
  hostUpdate(): void {
    const connection = this.host.hass?.connection;
    const message = this.message();
    const key = connection && message ? JSON.stringify(message) : '';
    if (key === this.key) return;
    this.close();
    this.key = key;
    if (!key) return;
    const generation = this.generation;
    connection!
      .subscribeMessage<T>((data) => {
        if (generation !== this.generation) return;
        this.receive(data);
        this.host.requestUpdate();
      }, message!)
      .then((unsubscribe) => {
        if (generation !== this.generation) unsubscribe();
        else this.unsubscribe = unsubscribe;
      })
      .catch(() => (this.key = ''));
  }
  hostDisconnected(): void {
    this.close();
    this.key = '';
  }
  private close(): void {
    this.generation++;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }
}
