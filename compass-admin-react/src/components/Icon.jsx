import React from 'react';

/* ================= icons ================= */
const ICONS = {
  dashboard: 'M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z',
  web: 'M3 4h18v16H3z M3 9h18 M9 9v11',
  pkg: 'M21 8l-9-5-9 5 9 5 9-5z M3 8v8l9 5 9-5V8 M12 13v8',
  cart: 'M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6 M9 20h.01 M17 20h.01',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2',
  calendar: 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',
  chat: 'M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
  pkgcheck: 'M21 8l-9-5-9 5 9 5 9-5z M3 8v8l9 5 4-2.2 M12 13v8 M16 18l2 2 4-4',
  clipboard: 'M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 14l2 2 4-4',
  upgrade: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12l4-4 4 4 M12 8v8',
  doc: 'M14 3H6v18h12V7z M14 3v4h4 M9 13h6 M9 17h6',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  chevD: 'M6 9l6 6 6-6', chevR: 'M9 6l6 6-6 6', chevL: 'M15 6l-6 6 6 6', chevU: 'M6 15l6-6 6 6',
  plus: 'M12 5v14 M5 12h14', trash: 'M3 6h18 M8 6V4h8v2 M6 6l1 15h10l1-15 M10 11v6 M14 11v6', edit: 'M4 20h4L20 8l-4-4L4 16z M14 6l4 4',
  grip: 'M9 6h.01 M15 6h.01 M9 12h.01 M15 12h.01 M9 18h.01 M15 18h.01',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18 M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9 M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 5.4-1.6 M9.9 9.9a3 3 0 0 0 4.2 4.2',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5-5', x: 'M6 6l12 12 M18 6L6 18', check: 'M5 12l5 5 9-10',
  upload: 'M12 16V4 M7 9l5-5 5 5 M4 16v4h16v-4', image: 'M4 4h16v16H4z M4 16l5-5 4 4 3-3 4 4 M15.5 9.5h.01',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  pin: 'M12 17v5 M8 3h8l-1 6 3 4H6l3-4z', lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4',
  external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  video: 'M3 6h13v12H3z M16 10l5-3v10l-5-3', bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10 21a2 2 0 0 0 4 0',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5 M12 8h.01', up: 'M12 19V5 M6 11l6-6 6 6', down: 'M12 5v14 M6 13l6 6 6-6',
  menu: 'M4 6h16 M4 12h16 M4 18h16', star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7', phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2',
  file: 'M14 3H6v18h12V7z M14 3v4h4', mappin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  refresh: 'M20 11a8 8 0 0 0-14.9-3 M4 4v4h4 M4 13a8 8 0 0 0 14.9 3 M20 20v-4h-4', copy: 'M8 8h12v12H8z M4 16V4h12',
  share: 'M16 6l-4-4-4 4 M12 2v13 M4 14v6h16v-6', layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5', sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4',
  filter: 'M3 4h18l-7 8v6l-4 2v-8z',
  dots: 'M5 12h.01 M12 12h.01 M19 12h.01',
  download: 'M12 4v12 M7 11l5 5 5-5 M4 20h16',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z', play: 'M8 5v14l11-7z', fingerprint: 'M12 11v3 M8 12a4 4 0 0 1 8 0v2a8 8 0 0 1-1 4 M5 10a7 7 0 0 1 14 0v3 M9 21a10 10 0 0 0 1-5v-4',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15.5 8.5l-2 5-5 2 2-5z', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M6 15V9a4 4 0 0 1 4-4h4 M18 9v6a4 4 0 0 1-4 4h-4',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2', book: 'M4 4h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4z M20 4h-6a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7z',
  moonstar: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z M17 3v4 M15 5h4', pen: 'M4 20h4L20 8l-4-4L4 16z',
  school: 'M2 9l10-5 10 5-10 5z M6 11v5c3 2 9 2 12 0v-5 M22 9v6', family: 'M7 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M17 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 21v-6a4 4 0 0 1 8 0v6 M13 21v-6a4 4 0 0 1 8 0v6',
  teacher: 'M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a6 6 0 0 1 12 0v2 M18 8h4 M20 6v4',
};
const Icon = ({ name, size = 18, stroke = 1.8, fill = false, style, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'}
    strokeWidth={name === 'grip' || name === 'dots' ? 3 : stroke} strokeLinecap="round" strokeLinejoin="round" style={style} className={className} aria-hidden="true">
    {(ICONS[name] || '').split(' M').map((d, i) => <path key={i} d={(i ? 'M' : '') + d} />)}
  </svg>
);
const ICON_CHOICES = [
  ['fingerprint', 'ลายนิ้วมือ'], ['moonstar', 'ดวงดาว/BaZi'], ['pen', 'ปากกา/ข้อสอบ'], ['compass', 'เข็มทิศ'], ['target', 'เป้าหมาย'],
  ['route', 'เส้นทาง'], ['chart', 'กราฟ'], ['book', 'หนังสือ'], ['shield', 'โล่'], ['school', 'นักเรียน'], ['family', 'ครอบครัว'], ['teacher', 'ครู'], ['star', 'ดาว'], ['layers', 'เลเยอร์'],
];

export { ICONS, ICON_CHOICES, Icon };
