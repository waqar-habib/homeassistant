export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed?: string;
  last_updated?: string;
}
/** The parts of Home Assistant's `hass` object this UI relies on. */
export interface HomeAssistant {
  states: Record<string, HassEntity>;
  user?: { id: string; name: string; is_admin: boolean };
  themes?: { darkMode?: boolean };
  entities?: Record<string, { platform?: string }>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callApi?<T>(method: 'GET', path: string): Promise<T>;
  connection?: {
    subscribeMessage<T>(callback: (message: T) => void, message: Record<string, unknown>): Promise<() => void>;
  };
}
