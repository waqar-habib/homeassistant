export type Tier = 'full' | 'lite' | 'solid';
export type Mode = 'dark' | 'light';

/** Accessibility wins over the persona's tier; the persona's tier wins over the default. No user-agent sniffing. */
export function resolveTier(o: { reduceToggle: boolean; prefersReduced: boolean; supportsBlur: boolean; personaTier?: Tier }): Tier {
  if (o.reduceToggle || o.prefersReduced || !o.supportsBlur) return 'solid';
  return o.personaTier ?? 'full';
}

/** The kiosk tier is dark only (DESIGN_SPEC 2.2 kiosk variant). */
export function resolveMode(darkMode: boolean | undefined, personaTier: Tier): Mode {
  return personaTier === 'lite' || darkMode !== false ? 'dark' : 'light';
}

export function runningBuild(moduleUrl: string): string {
  return /habib-ui\.([\w-]+)\.js/.exec(moduleUrl)?.[1] ?? '';
}

export function prefersReducedTransparency(): boolean {
  return window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches ?? false;
}

export function supportsBackdropBlur(): boolean {
  if (typeof CSS === 'undefined' || !CSS.supports) return true;
  return CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
}
