// One hand-drawn set of 24 px line icons, so the pages keep a pen-on-paper look and need no icon font.
import { svg, html } from './lit-3.3.3.js';

const P = {
  page: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5', bulb: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 1 3.6 10.8c-.7.6-1.1 1.2-1.1 2.2h-5c0-1-.4-1.6-1.1-2.2A6 6 0 0 1 12 3z',
  thermo: 'M10 4.5a2 2 0 0 1 4 0V14a4 4 0 1 1-4 0zM12 9v8', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v2', unlock: 'M6 11h12v9H6zM8.5 11V7a3.5 3.5 0 0 1 6.8-1.2M12 15v2',
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6', garage: 'M4 20V9l8-5 8 5v11M7 20v-8h10v8M7 15h10M7 17.5h10', garageopen: 'M4 20V9l8-5 8 5v11M7 20v-8h10v8',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20', arrange: 'M4 5h7v7H4zM4 15.5h7V19H4zM14 5h6v4h-6zM14 12h6v7h-6z', look: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 4v16M12 8l5.5-1.8M12 12h8M12 16l5.5 1.8',
  plus: 'M12 5v14M5 12h14', corner: 'M19 9v10H9M19 19l-8-8', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', close: 'M6 6l12 12M18 6L6 18', basket: 'M4 10h16l-1.8 9H5.8zM8 10l3-6M16 10l-3-6M10 13.5v2.5M14 13.5v2.5',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', left: 'M19 12H5M11 6l-6 6 6 6', right: 'M5 12h14M13 6l6 6-6 6', grip: 'M8 7h8M8 12h8M8 17h8',
  moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  cloud: 'M7 18a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 18z', partly: 'M8.5 19a3.4 3.4 0 0 1-.3-6.8 4.7 4.7 0 0 1 9 1A2.9 2.9 0 0 1 17 19zM6 11.5A4 4 0 0 1 12.6 7M8.8 2.8v1.7M3.2 8.6h1.7M4.8 4.6L6 5.8M12.8 4.6l-1.1 1.2',
  rain: 'M7 14.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2 3.4 3.4 0 0 1-.2 6.8zM8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3', snow: 'M7 14a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 14zM8 18v.01M12 17.5v.01M16 18v.01M10 21v.01M14 21v.01',
  storm: 'M7 14a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 14M12.5 12l-2.5 4.5h4L11.5 21', fog: 'M5 8h11M8 12h11M5 16h9M17 16h2', wind: 'M4 9h10a2.5 2.5 0 1 0-2.5-2.5M4 13h14a2.5 2.5 0 1 1-2.5 2.5M4 17h7',
  play: 'M8 5.5v13l10.5-6.5z', pause: 'M8.5 6v12M15.5 6v12', speaker: 'M5 9.5h3.5L13 6v12l-4.5-3.5H5zM16 9.5a4 4 0 0 1 0 5M18.3 7a8 8 0 0 1 0 10', tv: 'M4 6h16v11H4zM9 20.5h6',
  person: 'M12 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5.5 20a6.5 6.5 0 0 1 13 0', leave: 'M13 4H6v16h7M10.5 12H20M16.5 8.5L20 12l-3.5 3.5', bell: 'M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5L19 18.5H5zM10.5 21h3',
  sofa: 'M5 11.5V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3.5M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2', pot: 'M5 10.5h14V17a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 17zM2.5 13H5M19 13h2.5M3.5 10.5h17M9.5 7.5c0-1.2 1-1.2 1-2.5M13.5 7.5c0-1.2 1-1.2 1-2.5',
  bed: 'M3 19V6M3 16.5h18M21 19v-4.5a3 3 0 0 0-3-3H3M6 11.5V10a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 11 10v1.5', gamepad: 'M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.6 3a2 2 0 0 1-3.6.8L15.2 15H8.8l-1.5 2.2a2 2 0 0 1-3.6-.8l-.6-3A4.5 4.5 0 0 1 7.5 8zM8.2 10v3M6.7 11.5h3M15.2 10.5v.01M17.2 12.5v.01',
  suitcase: 'M5 8h14v11.5H5zM9 8V4.5h6V8M9 8v11.5M15 8v11.5', desk: 'M3 11h18M5 11v8.5M19 11v8.5M13 11v4.5h6M8.5 11V6.5M6 6.5L8.5 4l4 2.5z', tree: 'M12 21v-7M12 17l3-2.5M12 3a4 4 0 0 1 3.9 5A3.8 3.8 0 0 1 15.2 15.5H8.8A3.8 3.8 0 0 1 8.1 8 4 4 0 0 1 12 3z',
  sunrise: 'M3 18.5h18M7 18.5a5 5 0 0 1 10 0M12 9V3.5M9.5 6L12 3.5 14.5 6M4.2 12l1.5 1.2M19.8 12l-1.5 1.2', sunset: 'M3 18.5h18M7 18.5a5 5 0 0 1 10 0M12 3.5V9M9.5 6.5L12 9l2.5-2.5M4.2 12l1.5 1.2M19.8 12l-1.5 1.2', stars: 'M18 15.5A7.5 7.5 0 0 1 8.5 6 7.5 7.5 0 1 0 18 15.5zM16.5 3.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM20.5 10.5v.01',
  crib: 'M4 5v15M20 5v15M4 9.5h16M4 17h16M8 9.5V17M12 9.5V17M16 9.5V17', star: 'M12 4l2.4 5.1 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.8l5.6-.7z', chev: 'M6 14.5l6-6 6 6',
  grid: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z', power: 'M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0', shield: 'M12 3.5l7 2.5v5.5c0 4.300-2.900 7.400-7 9-4.100-1.600-7-4.700-7-9V6zM8.800 12l2.300 2.300 4.300-4.600', bolt: 'M13 3L5.500 13.500H11L10 21l8-11h-5.500z',
  go: 'M9.5 6l6 6-6 6', bars: 'M4 20V9M9.300 20V4M14.700 20v-8M20 20V7', washer: 'M5 3.500h14v17H5zM12 9a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM8 6h.01M11 6h2', fridge: 'M6.500 3h11v18h-11zM6.500 10h11M9.500 6v1.500M9.500 13v3', dish: 'M5 3.500h14v17H5zM5 8h14M8 5.800h.01M9 12v5M12 12v5M15 12v5',
  oven: 'M4.500 4h15v16h-15zM4.500 9h15M7.500 6.500h.01M10.500 6.500h.01M13.500 6.500h3M7.500 12h9v5h-9z', microwave: 'M3 6h18v12H3zM15.500 6v12M6 9h6.500v6H6zM18 9.500v.01M18 12v.01', paw: 'M12 12c-2.500 0-4.800 2.600-4.800 4.700 0 1.500 1.100 2.300 2.400 2.300 1 0 1.500-.4 2.400-.4s1.400.4 2.400.4c1.300 0 2.400-.8 2.400-2.300C16.800 14.600 14.500 12 12 12zM5.500 10v1.500M9.300 6v2M14.700 6v2M18.500 10v1.500',
  walk: 'M13 4.500v.01M10 21l2-5.500-2.500-2.500 1-5 3 1 1.500 2.500 2.500 1M9.500 13L8 16l-2.500 2M12 15.500l2.500 2L15 21', bar: 'M3.500 5h17v14h-17zM9 5v14M5.800 8.500h.8M5.800 11.500h.8', hand: 'M8 12V6a1.500 1.500 0 0 1 3 0v5M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-6 6.500c-2.600 0-4-1.200-5.200-3.300L4 14a1.500 1.500 0 0 1 2.500-1.500L8 14',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', book: 'M12 6.5C10 5 7 4.8 4 5.2V18c3-.4 6-.2 8 1.3 2-1.5 5-1.7 8-1.3V5.2c-3-.4-6-.2-8 1.3zM12 6.5v12.8', alert: 'M12 4l9 16H3zM12 10v4.5M12 17.3v.01', camera: 'M4 8h3l1.5-2.5h7L17 8h3v11H4zM12 10.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
};
export const icon = (name) => html`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${P[name] || P.page} />`}</svg>`;

const SKY = { 'clear-night': 'moon', cloudy: 'cloud', exceptional: 'alert', fog: 'fog', hail: 'snow', lightning: 'storm', 'lightning-rainy': 'storm', partlycloudy: 'partly', pouring: 'rain', rainy: 'rain', snowy: 'snow', 'snowy-rainy': 'snow', sunny: 'sun', windy: 'wind', 'windy-variant': 'wind' };
const WORD = { 'clear-night': 'Clear', partlycloudy: 'Partly Cloudy', 'lightning-rainy': 'Thunderstorm', lightning: 'Lightning', pouring: 'Heavy Rain', rainy: 'Rain', snowy: 'Snow', 'snowy-rainy': 'Sleet', 'windy-variant': 'Windy', exceptional: 'Unusual' };
export const skyIcon = (s) => SKY[s] || 'cloud';
export const skyWord = (s) => WORD[s] || (s ? s[0].toUpperCase() + s.slice(1) : '');
