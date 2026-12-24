// Minimal reader for tokens.css: enough cascade to answer "what value does this token have when ...".
export interface Env { mode: 'dark' | 'light'; tier: 'full' | 'lite' | 'solid'; device?: 'kiosk'; reduceClass?: boolean; prefersReduced?: boolean }
interface Rule { selector: string; decls: Record<string, string>; media: boolean }

export function parse(css: string): Rule[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: Rule[] = [];
  const re = /(@media[^{]+\{)|([^{}@]+)\{([^{}]*)\}|(\})/g;
  let media = false;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m[1]) media = true;
    else if (m[4]) media = false;
    else {
      const decls: Record<string, string> = {};
      for (const d of m[3].split(';')) {
        const i = d.indexOf(':');
        if (i > 0) decls[d.slice(0, i).trim()] = d.slice(i + 1).trim();
      }
      for (const s of m[2].split(',')) rules.push({ selector: s.trim(), decls, media });
    }
  }
  return rules;
}

function matches(sel: string, env: Env): number | null {
  const parts = sel.match(/\.[\w-]+|\[[^\]]+\]/g) ?? [];
  if (parts.join('') !== sel) return null;
  for (const p of parts) {
    if (p === '.lg-root') continue;
    if (p === '.reduce-transparency') { if (!env.reduceClass) return null; continue; }
    const a = p.match(/^\[data-(\w+)(?:="(\w+)")?\]$/);
    if (!a) return null;
    const have = ({ mode: env.mode, tier: env.tier, device: env.device } as Record<string, string | undefined>)[a[1]];
    if (have === undefined || (a[2] && a[2] !== have)) return null;
  }
  return parts.length;
}

export function tokens(rules: Rule[], env: Env): Record<string, string> {
  const hits = rules
    .map((r, order) => ({ r, order, spec: matches(r.selector, env) }))
    .filter((h) => h.spec !== null && (!h.r.media || env.prefersReduced))
    .sort((a, b) => a.spec! - b.spec! || a.order - b.order);
  const flat: Record<string, string> = Object.assign({}, ...hits.map((h) => h.r.decls));
  const resolve = (v: string, depth = 0): string =>
    depth > 5 ? v : v.replace(/var\((--[\w-]+)\)/g, (_m, name) => resolve(flat[name] ?? '', depth + 1));
  return Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, resolve(v)]));
}

export type RGB = [number, number, number];
export function rgba(v: string): [RGB, number] {
  if (v.startsWith('#')) {
    return [[1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) as RGB, 1];
  }
  const n = v.match(/[\d.]+/g)!.map(Number);
  return [[n[0], n[1], n[2]], n[3] ?? 1];
}
export function over(top: string, base: RGB): RGB {
  const [c, a] = rgba(top);
  return c.map((v, i) => a * v + (1 - a) * base[i]) as RGB;
}
function lum(c: RGB): number {
  const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: RGB, b: RGB): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
