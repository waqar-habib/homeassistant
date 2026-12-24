import { css } from 'lit';

/** Styles shared by every slot. All colours, radii and blur come from tokens.css. */
export const shared = css`
  :host { display: block; min-width: 0; }
  .icon { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; flex: none; }
  .tile {
    background: var(--lg-surface-tile);
    border: var(--lg-border-specular);
    border-radius: var(--lg-radius-card);
    padding: 12px;
    display: grid;
    gap: 8px;
    min-height: 76px;
    box-sizing: border-box;
    transition: background var(--lg-motion);
  }
  .tile.on { background: var(--lg-surface-tile-on); }
  .tile.armed { outline: 2px solid var(--lg-accent-lighting); outline-offset: -2px; }
  .tile.offline { opacity: 0.6; }
  .tile.failed { color: var(--lg-text-secondary); align-content: center; }
  .row { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .grow { flex: 1; min-width: 0; }
  .name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .sub { color: var(--lg-text-secondary); font-size: 0.85rem; }
  .on .sub { color: var(--lg-text-primary); }
  .badge { font-size: 0.75rem; padding: 2px 10px; border-radius: var(--lg-radius-capsule); border: var(--lg-border-specular); white-space: nowrap; }
  .badge.alert { background: var(--lg-accent-alert); color: var(--lg-on-alert); border-color: transparent; }
  .note { color: var(--lg-text-alert); font-size: 0.85rem; }
  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
    min-width: var(--lg-target);
    min-height: var(--lg-target);
    border-radius: var(--lg-radius-capsule);
    border: var(--lg-border-specular);
    background: var(--lg-surface-tile);
    padding: 0 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  button:disabled { cursor: default; opacity: 0.6; }
  button.plain { border: 0; background: none; padding: 0; justify-content: flex-start; text-align: left; border-radius: 12px; }
  :focus-visible { outline: 2px solid var(--lg-text-climate); outline-offset: 2px; }
  input[type='range'] { width: 100%; min-height: var(--lg-target); accent-color: var(--lg-accent-lighting); touch-action: pan-y; }
  input[type='text'] {
    font: inherit; color: inherit; min-height: var(--lg-target); padding: 0 16px; min-width: 0;
    border-radius: var(--lg-radius-capsule); border: var(--lg-border-specular); background: var(--lg-surface-tile);
  }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  h3 { margin: 0; font-size: 0.95rem; display: flex; align-items: center; gap: 8px; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
`;
