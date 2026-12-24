import { LitElement, css, html } from 'lit';

/**
 * Elevation wrapper. 0 canvas, 1 sheet, 2 navigation, 3 content card (default).
 * Tier and reduced transparency arrive through the tokens. A nested surface never blurs again.
 */
export class HabibGlassSurface extends LitElement {
  static override properties = { level: { type: Number, reflect: true } };
  declare level: number;

  constructor() {
    super();
    this.level = 3;
  }
  override connectedCallback(): void {
    super.connectedCallback();
    let node: Node | null = this.parentNode ?? (this.getRootNode() as ShadowRoot).host ?? null;
    while (node) {
      if (node instanceof HabibGlassSurface) return this.setAttribute('nested', '');
      node = node.parentNode ?? (node as ShadowRoot).host ?? null;
    }
    this.removeAttribute('nested');
  }
  static override styles = css`
    :host {
      display: block;
      min-width: 0;
      box-sizing: border-box;
      padding: var(--lg-pad);
      border: var(--lg-border-specular);
      border-radius: var(--lg-radius-card);
      background: var(--lg-surface-glass);
      -webkit-backdrop-filter: var(--lg-blur-card);
      backdrop-filter: var(--lg-blur-card);
    }
    :host([level='0']) { background: transparent; border: 0; -webkit-backdrop-filter: none; backdrop-filter: none; }
    :host([level='1']) { background: var(--lg-surface-raised); border-radius: var(--lg-radius-sheet); box-shadow: var(--lg-shadow); -webkit-backdrop-filter: var(--lg-blur-sheet); backdrop-filter: var(--lg-blur-sheet); }
    :host([level='2']) { background: var(--lg-surface-nav); border-radius: var(--lg-radius-capsule); box-shadow: var(--lg-shadow); -webkit-backdrop-filter: var(--lg-blur-nav); backdrop-filter: var(--lg-blur-nav); }
    :host([nested]) { -webkit-backdrop-filter: none; backdrop-filter: none; }
  `;
  override render() {
    return html`<slot></slot>`;
  }
}
customElements.define('habib-glass-surface', HabibGlassSurface);
