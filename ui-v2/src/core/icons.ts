// Small original line icons, so nothing depends on Home Assistant's internal icon element.
import { svg, html } from 'lit';

const PATHS = {
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5Z',
  unlock: 'M7 11V8a5 5 0 0 1 9.6-2M5 11h14v9H5Z',
  garage: 'M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 16h10',
  climate: 'M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z',
  washer: 'M5 3h14v18H5ZM12 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM8 6h.01',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  calendar: 'M4 6h16v15H4ZM4 10h16M8 3v4M16 3v4',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM6 11a6 6 0 0 0 12 0M12 17v4',
  battery: 'M3 8h15v8H3ZM21 11v2',
  camera: 'M3 7h4l2-2h6l2 2h4v12H3ZM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4Z',
  grid: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  chevron: 'M6 9l6 6 6-6',
  check: 'M5 12l5 5 9-10',
  cloud: 'M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11.5 2A3 3 0 0 1 18 18Z',
  guest: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21a8 8 0 0 1 16 0',
} as const;

export type IconName = keyof typeof PATHS;
export const icon = (name: IconName) =>
  html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${PATHS[name]}></path>`}</svg>`;

/** Haptic tick. The iOS Companion app listens for this event; navigator.vibrate does not work on iOS. */
export function haptic(kind: 'light' | 'medium' | 'warning' = 'light'): void {
  window.dispatchEvent(new CustomEvent('haptic', { detail: kind }));
}
