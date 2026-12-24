import type { HabibAppCard } from '../src/host/habib-card';
import { createMockHass, type MockOptions } from '../dev/mock-hass';
import dashboard from '../config/habib-v2.json';
import type { AppConfig } from '../src/config/schema';

export const config = (): AppConfig => structuredClone(dashboard.views[0].cards[0]) as unknown as AppConfig;
export const mockHass = (opts: MockOptions = {}) => createMockHass(opts);

export async function settle(root: Element | ShadowRoot): Promise<void> {
  const walk = async (node: Element | ShadowRoot): Promise<void> => {
    await (node as any).updateComplete;
    if ((node as Element).shadowRoot) await walk((node as Element).shadowRoot!);
    for (const child of node.children) await walk(child);
  };
  await walk(root);
}

export async function mount(hass = mockHass(), cfg: AppConfig = config()): Promise<HabibAppCard> {
  const card = document.createElement('habib-app-card') as HabibAppCard;
  card.setConfig(cfg);
  // Home Assistant hands over a new object on every change, so the card never holds the mock itself.
  card.hass = { ...hass };
  document.body.appendChild(card);
  await settle(card);
  return card;
}

/** querySelectorAll that walks shadow roots. */
export function deepAll<E extends Element = Element>(root: Element | ShadowRoot | Document, selector: string): E[] {
  const found: E[] = [];
  const visit = (node: Element | ShadowRoot | Document) => {
    if ('shadowRoot' in node && node.shadowRoot) visit(node.shadowRoot);
    for (const child of node.children) {
      if (child.matches(selector)) found.push(child as E);
      visit(child);
    }
  };
  visit(root);
  return found;
}
export const deep = <E extends Element = Element>(root: Element | ShadowRoot | Document, selector: string): E | null =>
  deepAll<E>(root, selector)[0] ?? null;
