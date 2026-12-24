import { html } from 'lit';
import { HabibView } from './view';

/** Three jobs, one tab each: calendar, groceries, lights. */
export class HabibFamilyView extends HabibView {
  protected view() {
    switch (this.tab) {
      case 'groceries':
        return html`<div class="column"><habib-glass-surface>${this.list('grocery')}</habib-glass-surface></div>`;
      case 'lights':
        return html`<div class="column">${this.rooms().map((r) => this.room(r))}</div>`;
      default:
        return html`<div class="column"><habib-glass-surface>${this.list('agenda')}</habib-glass-surface></div>`;
    }
  }
}
customElements.define('habib-family-view', HabibFamilyView);
