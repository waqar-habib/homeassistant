// Local preview with mock data: `npm run dev`. Nothing here is bundled for Home Assistant.
import '../src/main';
import dashboard from '../config/habib-v2.json';
import type { AppConfig } from '../src/config/schema';
import { createMockHass, type MockOptions } from './mock-hass';

const stage = document.getElementById('stage')!;
const user = document.getElementById('user') as HTMLSelectElement;
const dark = document.getElementById('dark') as HTMLInputElement;

// ?user=maham&dark=0&ring=1 presets the controls (used by dev/screenshots.mjs).
const query = new URLSearchParams(location.search);
if (query.get('user')) user.value = query.get('user')!;
if (query.get('dark') === '0') dark.checked = false;

function start() {
  const card = document.createElement('habib-app-card');
  card.setConfig(dashboard.views[0].cards[0] as unknown as AppConfig);
  const hass = createMockHass({
    user: user.value as MockOptions['user'],
    darkMode: dark.checked,
    states: query.get('ring') ? { 'event.outdoor_front_door_ding': { state: new Date().toISOString() } } : {},
    onChange: (h) => (card.hass = { ...h }),
  });
  card.hass = { ...hass };
  stage.replaceChildren(card);
}
user.addEventListener('change', start);
dark.addEventListener('change', start);
start();
