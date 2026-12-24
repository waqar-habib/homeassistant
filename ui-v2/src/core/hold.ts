import type { HassEntity } from '../types';

export function holdInfo(state: HassEntity | undefined, now = Date.now()): { until: Date; minutesLeft: number } | null {
  const seconds = Number(state?.attributes.timestamp);
  if (!Number.isFinite(seconds) || seconds * 1000 <= now) return null;
  return { until: new Date(seconds * 1000), minutesLeft: Math.floor((seconds * 1000 - now) / 60_000) };
}
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}
export function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
export function humanize(state: string): string {
  if (state === 'power_off') return 'Off';
  const s = state.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
