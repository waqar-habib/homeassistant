import type { HassEntity } from '../types';
import { humanize } from './hold';

export interface ApplianceConfig {
  name: string;
  status: string;
  /** Running states. Give either this or idle_states. */
  active_states?: string[];
  /** For appliances with many cooking modes: anything not listed here is running. */
  idle_states?: string[];
  done_states?: string[];
  remaining?: string;
  /** LG reports an end timestamp; GE reports hours or minutes. */
  remaining_kind?: 'timestamp' | 'hours' | 'minutes';
  total?: string;
  remote?: string;
}
export interface ApplianceView {
  phase: 'offline' | 'idle' | 'active' | 'done';
  label: string;
  minutesLeft?: number;
  progress?: number;
  remoteEnabled?: boolean;
}

export function applianceView(cfg: ApplianceConfig, states: Record<string, HassEntity>, now = Date.now()): ApplianceView {
  const status = states[cfg.status];
  if (!status || status.state === 'unavailable') return { phase: 'offline', label: 'Offline' };
  const s = status.state;
  const done = cfg.done_states?.includes(s) ?? false;
  const active = !done && s !== 'unknown' && (cfg.idle_states ? !cfg.idle_states.includes(s) : (cfg.active_states?.includes(s) ?? false));
  const view: ApplianceView = { phase: active ? 'active' : done ? 'done' : 'idle', label: s === 'unknown' ? 'Idle' : humanize(s) };
  if (cfg.remote) view.remoteEnabled = states[cfg.remote]?.state === 'on';
  // Remaining time can be stale when idle, so it is only read while running.
  if (!active || !cfg.remaining) return view;
  const raw = states[cfg.remaining]?.state ?? '';
  const minutes =
    cfg.remaining_kind === 'timestamp' ? (Date.parse(raw) - now) / 60_000 : Number.parseFloat(raw) * (cfg.remaining_kind === 'hours' ? 60 : 1);
  if (!Number.isFinite(minutes) || minutes <= 0) return view;
  view.minutesLeft = Math.round(minutes);
  const total = Number.parseFloat(cfg.total ? (states[cfg.total]?.state ?? '') : '');
  if (total > 0) view.progress = Math.min(1, Math.max(0, 1 - minutes / total));
  return view;
}
