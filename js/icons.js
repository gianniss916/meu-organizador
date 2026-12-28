const SVG_PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/><path d="M10 21v-5.5a2 2 0 0 1 4 0V21"/>',
  sunrise: '<path d="M12 3v3"/><path d="m4.9 10.9 2.1 2.1"/><path d="m19.1 10.9-2.1 2.1"/><path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
  'sun-cloud': '<path d="M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6 17 7"/><path d="M9.5 10.5a3.5 3.5 0 0 1 6.7-1"/><path d="M7 19h10a3.5 3.5 0 0 0 .6-6.95A4.5 4.5 0 0 0 8.8 11 3.5 3.5 0 0 0 7 19Z"/>',
  moon: '<path d="M20.2 14.4A8.2 8.2 0 1 1 9.6 3.8a6.5 6.5 0 0 0 10.6 10.6Z"/>',
  'moon-stars': '<path d="M18.5 14.5A7.2 7.2 0 1 1 9.5 5.5a5.6 5.6 0 0 0 9 9Z"/><path d="M17.5 4v3M16 5.5h3M20.5 8.5v2M19.5 9.5h2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M18 6.5l1.5-1.5"/>',
  inbox: '<path d="M4 13V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5V13"/><path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20v4.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V13Z"/>',
  calendar: '<rect x="3.5" y="4.5" width="17" height="16" rx="3.5"/><path d="M8 2.5v4M16 2.5v4M3.5 9.5h17"/>',
  'calendar-week': '<rect x="3.5" y="4.5" width="17" height="16" rx="3.5"/><path d="M8 2.5v4M16 2.5v4M3.5 9.5h17M7.5 13.5h3M13.5 13.5h3M7.5 17h3"/>',
  list: '<path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4.5" cy="6.5" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="17.5" r="1" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  'check-circle': '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.3 2.3 4.7-5"/>',
  'check-square': '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="m8.5 12.2 2.3 2.3 4.7-5"/>',
  repeat: '<path d="m17 2.5 3 3-3 3"/><path d="M4 11V9a3.5 3.5 0 0 1 3.5-3.5H20"/><path d="m7 21.5-3-3 3-3"/><path d="M20 13v2a3.5 3.5 0 0 1-3.5 3.5H4"/>',
  pin: '<path d="M12 17v4.5"/><path d="M8 4h8l-1 5.5 2.5 2.5v1.5h-11V12L9 9.5 8 4Z"/>',
  flag: '<path d="M5 3.5v17"/><path d="M5 4.5h11.5l-2 4.2 2 4.3H5"/>',
  alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.5"/><circle cx="12" cy="16" r="1" fill="currentColor" stroke="none"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<polygon points="7.5 5 18.5 12 7.5 19 7.5 5" fill="currentColor" stroke="none"/>',
  sliders: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="var(--bg, #070708)"/><circle cx="15" cy="17" r="2.2" fill="var(--bg, #070708)"/>',
  layers: '<path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5Z"/><path d="M3.5 12.5 12 17l8.5-4.5"/><path d="M3.5 16.5 12 21l8.5-4.5"/>',
  columns: '<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M12 4v16"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  shield: '<path d="M12 3 4.5 6.2v5.6c0 4.6 3.2 8.2 7.5 9.2 4.3-1 7.5-4.6 7.5-9.2V6.2L12 3Z"/>',
  'book-open': '<path d="M12 6.5c-1.8-1.3-4.6-1.8-8-1.5v13c3.4-.3 6.2.2 8 1.5"/><path d="M12 6.5c1.8-1.3 4.6-1.8 8-1.5v13c-3.4-.3-6.2.2-8 1.5"/><path d="M12 6.5v13"/>',
  books: '<rect x="4" y="4" width="4.2" height="16" rx="1"/><rect x="10" y="6" width="4.2" height="14" rx="1"/><path d="m16.2 5.2 3.8 14.3-3.5.9-3.8-14.3 3.5-.9Z"/>',
  scale: '<rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M8.5 11.5a4 4 0 0 1 7 0"/><path d="m12 11.5 1.8-2.2"/>',
  camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.4-1.8h4.2L15.5 6h2A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.2"/>',
  ruler: '<rect x="3" y="8.5" width="18" height="7" rx="1.5"/><path d="M7 8.5V12M10.5 8.5V11M14 8.5V12M17.5 8.5V11"/>',
  'grad-cap': '<path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z"/><path d="M6 11.5v4.5c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.5"/><path d="M21 10v5.5"/>',
  'file-text': '<path d="M6.5 3.5h7.5l4.5 4.5v12.5a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 20.5V5a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5"/>',
  route: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="6.5" r="2.5"/><path d="M9 17.5h4a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h4"/>',
  bag: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  chart: '<path d="M4 19.5h16"/><rect x="6" y="12" width="3" height="7.5" rx="1"/><rect x="10.5" y="7" width="3" height="12.5" rx="1"/><rect x="15" y="10" width="3" height="9.5" rx="1"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  sparkles: '<path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8-4.8-1.7 4.8-1.7L12 3Z"/><path d="M18.5 15.5 19.3 18 21.5 18.8 19.3 19.6 18.5 22l-.8-2.4-2.2-.8 2.2-.8.8-2.5Z"/>',
  download: '<path d="M12 4v11"/><path d="m7.5 11.5 4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
  upload: '<path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4.5 19.5h15"/>',
  edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/>',
  trash: '<path d="M4.5 6.5h15"/><path d="M9.5 6.5V4.5h5v2"/><path d="M7 6.5l.8 13a1.5 1.5 0 0 0 1.5 1.5h5.4a1.5 1.5 0 0 0 1.5-1.5l.8-13"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m9 13.5-1.2 7L12 18.2l4.2 2.3-1.2-7"/>',
  'arrow-left': '<path d="m14.5 6-6 6 6 6"/>',
  'arrow-right': '<path d="m9.5 6 6 6-6 6"/>',
  'arrow-up': '<path d="m6 14.5 6-6 6 6"/>',
  'arrow-down': '<path d="m6 9.5 6 6 6-6"/>',
  palette: '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="11" r="1" fill="currentColor" stroke="none"/>'
};

export function ico(name, size = 15, extraClass = '') {
  const path = SVG_PATHS[name] || '';
  const cls = extraClass ? `ui-ico ${extraClass}` : 'ui-ico';
  return `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
}

export function icoEl(name, size = 15, extraClass = '') {
  const wrap = document.createElement('span');
  wrap.innerHTML = ico(name, size, extraClass);
  return wrap.firstElementChild;
}
