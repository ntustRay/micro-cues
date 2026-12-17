// Original 24 × 24 outline icons. Each value is the d attribute of one SVG path.
export const iconPaths = Object.freeze({
  // Navigation
  home: 'M3 11 12 3l9 8 M5 10v11h5v-7h4v7h5V10',
  menu: 'M3 5h18 M3 12h18 M3 19h18',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  'arrow-left': 'M20 12H4 M11 5l-7 7 7 7',
  'arrow-right': 'M4 12h16 M13 5l7 7-7 7',
  'arrow-up': 'M12 20V4 M5 11l7-7 7 7',
  'arrow-down': 'M12 4v16 M5 13l7 7 7-7',
  'chevron-left': 'm15 5-7 7 7 7',
  'chevron-right': 'm9 5 7 7-7 7',
  'chevron-up': 'm5 15 7-7 7 7',
  'chevron-down': 'm5 9 7 7 7-7',
  'external-link': 'M14 3h7v7 M21 3 11 13 M10 5H4v15h15v-6',
  link: 'm9 15 6-6 M13 6l2-2a4 4 0 0 1 6 6l-3 3 M11 18l-2 2a4 4 0 0 1-6-6l3-3',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list: 'M3 5h1 M8 5h13 M3 12h1 M8 12h13 M3 19h1 M8 19h13',
  filter: 'M3 4h18l-7 8v6l-4 3v-9z',
  // Editing and files
  plus: 'M12 4v16 M4 12h16',
  minus: 'M4 12h16',
  close: 'm5 5 14 14 M19 5 5 19',
  check: 'm3 12 6 6L21 6',
  edit: 'm4 15 12-12 5 5L9 20l-6 1z M13 6l5 5',
  copy: 'M8 8h12v13H8z M16 5V2H3v14h2',
  clipboard: 'M8 5H5v16h14V5h-3 M9 3h6v4H9z',
  trash: 'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
  save: 'M3 3h14l4 4v14H3z M7 3v6h9V3 M7 21v-8h10v8',
  undo: 'M4 5v7h7 M4 12l4-4c5-5 13-1 13 6a7 7 0 0 1-7 7',
  redo: 'M20 5v7h-7 M20 12l-4-4C11 3 3 7 3 14a7 7 0 0 0 7 7',
  upload: 'M12 16V3 M6 9l6-6 6 6 M4 16v5h16v-5',
  download: 'M12 3v13 M6 10l6 6 6-6 M4 16v5h16v-5',
  file: 'M5 2h9l5 5v15H5z M14 2v6h5',
  folder: 'M2 6h8l2 3h10v11H2z',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  pin: 'm9 3 10 4-3 2-1 6 2 3-12-5 4-1 3-6z M10 15l-3 7',
  // Media
  play: 'M7 3v18l14-9z',
  pause: 'M5 4h4v16H5z M15 4h4v16h-4z',
  stop: 'M5 5h14v14H5z',
  record: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0z',
  replay: 'M3 4v6h6 M4 9a8 8 0 1 1 1 9',
  'skip-next': 'M4 5v14l12-7z M20 5v14',
  'skip-back': 'M20 5v14L8 12z M4 5v14',
  volume: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6 M22 9l-6 6',
  mic: 'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M8 22h8',
  'mic-off': 'M3 3l18 18 M9 5a3 3 0 0 1 6 1v4 M9 10v2a3 3 0 0 0 5 2 M5 11v1a7 7 0 0 0 12 5 M19 12v-1 M12 19v3 M8 22h8',
  camera: 'M3 6h12v12H3z M15 10l6-4v12l-6-4',
  'camera-off': 'M3 3l18 18 M7 6h8v5l6-4v9 M3 7v11h12v-2',
  headphones: 'M3 16v-4a9 9 0 0 1 18 0v4 M3 14h4v7H3z M17 14h4v7h-4z',
  image: 'M3 3h18v18H3z M4 17l5-5 4 4 3-3 5 5 M16 7h.1',
  fullscreen: 'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
  // Collaboration and status
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0z M4 21v-1a8 7 0 0 1 16 0v1',
  users: 'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0z M2 21a7 7 0 0 1 14 0 M16 4a4 4 0 0 1 0 8 M18 15q4 1 4 6',
  chat: 'M3 4h18v13H9l-6 4z M7 9h10 M7 13h6',
  send: 'M2 10 22 2l-7 20-4-9z M11 13 22 2',
  bell: 'M4 17l2-3V9a6 6 0 0 1 12 0v5l2 3z M9 20q3 4 6 0',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z M12 11v6 M12 7h.01',
  warning: 'M12 3 22 20H2z M12 9v5 M12 17h.01',
  error: 'M8 2h8l6 6v8l-6 6H8l-6-6V8z M8 8l8 8 M16 8l-8 8',
  'check-circle': 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z M7 12l3 3 7-7',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z M12 6v6l4 3',
  calendar: 'M3 5h18v16H3z M3 10h18 M7 2v6 M17 2v6 M7 14h3 M14 17h3',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  unlock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8-1 M12 14v3',
  eye: 'M2 12q10-15 20 0Q12 27 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0z',
  sliders: 'M3 6h5m5 0h8 M8 3h5v6H8z M3 18h10m5 0h3 M13 15h5v6h-5z',
  // Learning and data
  book: 'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2z M12 6v15',
  cards: 'M3 8h14v13H3z M7 5h13v12 M10 2h12v11',
  bulb: 'M9 17v-2a7 7 0 1 1 6 0v2z M9 20h6 M11 22h2',
  trophy: 'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3v2q0 5 5 5 M17 5h4v2q0 5-5 5 M12 14v6 M7 21h10',
  target: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0z M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0z M12 12h.01',
  star: 'm12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
  flag: 'M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0',
  code: 'm7 7-5 5 5 5 M17 7l5 5-5 5 M14 3l-4 18',
  terminal: 'M2 4h20v16H2z M6 8l4 4-4 4 M13 16h5',
  'bar-chart': 'M3 3v18h19 M7 17v-5h2v5z M12 17V8h2v9z M17 17V5h2v12z',
  'line-chart': 'M3 3v18h19 M6 16l5-7 4 3 6-7',
  table: 'M3 4h18v16H3z M3 9h18 M3 15h18 M10 9v11',
  'zoom-in': 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6 M7 10h6 M10 7v6',
  'zoom-out': 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6 M7 10h6',
});

export function createIcon(name, { label } = {}) {
  if (!Object.hasOwn(iconPaths, name)) throw new RangeError('Unknown micro-cues icon');
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '1em');
  svg.setAttribute('height', '1em');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('focusable', 'false');
  if (label?.trim()) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', iconPaths[name]);
  svg.append(path);
  return svg;
}
