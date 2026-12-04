import React from 'react';

/* ================= utils ================= */
const uid = () => Math.random().toString(36).slice(2, 9);
const clone = (o) => JSON.parse(JSON.stringify(o));
const getPath = (o, p) => (p ? p.split('.').reduce((a, k) => (a == null ? a : a[k]), o) : o);
const setPath = (o, p, v) => {
  if (!p) return v;
  const [k, ...rest] = p.split('.');
  const base = Array.isArray(o) ? [...o] : { ...(o || {}) };
  base[k] = setPath(o ? o[k] : undefined, rest.join('.'), v);
  return base;
};
const fmtNum = (n) => (n == null || n === '' ? '-' : Number(n).toLocaleString('th-TH'));
const fmtBaht = (n) => '฿' + fmtNum(n);
const fmtDate = (d) => { if (!d) return '-'; const x = new Date(d); if (isNaN(x)) return '-'; return x.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }); };
const fmtShortDate = (d) => { if (!d) return '-'; const x = new Date(d); if (isNaN(x)) return '-'; return x.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }); };
const fmtDateTime = (d) => { const x = new Date(d); return x.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }) + ' ' + x.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }); };
const TODAY = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
const daysLeft = (d) => { if (!d) return null; const x = new Date(d); x.setHours(0, 0, 0, 0); return Math.round((x - TODAY()) / 86400000); };
const cx = (...a) => a.filter(Boolean).join(' ');
const move = (arr, from, to) => { const a = [...arr]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return a; };
const DAYS = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];
const DAYS_S = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'];
const hoursSummary = (h) => {
  if (!h) return [];
  const r2s = (rs) => rs.map((r) => `${r[0]}–${r[1]}`).join(', ') + ' น.';
  if (h.mode === 'everyday') return ['ทุกวัน ' + r2s(h.everyday || [['09:00', '18:00']])];
  return (h.sets || []).filter((s) => s.days.length).map((s) => {
    const d = [...s.days].sort((a, b) => a - b);
    let label;
    const consecutive = d.every((v, i) => i === 0 || v === d[i - 1] + 1);
    if (d.length === 7) label = 'ทุกวัน';
    else if (consecutive && d.length > 1) label = `${DAYS[d[0]]}-${DAYS[d[d.length - 1]]}`;
    else label = d.map((x) => DAYS[x]).join(', ');
    return `${label} ${r2s(s.ranges)}`;
  });
};
const statusOf = (item) => {
  if (item.status === 'scheduled' && item.publishAt && new Date(item.publishAt) <= new Date()) return 'published';
  return item.status || 'draft';
};

export { DAYS, DAYS_S, TODAY, clone, cx, daysLeft, fmtBaht, fmtDate, fmtDateTime, fmtNum, fmtShortDate, getPath, hoursSummary, move, setPath, statusOf, uid };
