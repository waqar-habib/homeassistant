/** Per-device conveniences. Storage can be blocked, so every access is guarded. */
const PREFIX = 'habib.';

export function getFlag(name: string): boolean {
  try { return localStorage.getItem(PREFIX + name) === '1'; } catch { return false; }
}
export function setFlag(name: string, on: boolean): void {
  try { localStorage.setItem(PREFIX + name, on ? '1' : '0'); } catch { /* private window: keep it in memory only */ }
}
