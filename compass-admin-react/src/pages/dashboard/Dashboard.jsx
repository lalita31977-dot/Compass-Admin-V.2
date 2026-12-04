import React, { useState, useEffect, useRef } from 'react';
import { Icon } from '../../components/Icon';
import { Seg, Select, Toggle } from '../../components/inputs';
import { Card, Field, PageHeader, StatusBadge } from '../../components/layout';
import { TODAY, cx, fmtNum } from '../../lib/utils';
import { ContentOverview } from './widgets';
import { useStore } from '../../store/store';

/* ================= Dashboard (ตามดีไซน์ Figma) ================= */
const TH_MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const TH_MON_S = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const TH_DOW = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dLabel = (d) => `${d.getDate()} ${TH_MON_S[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`;

function DateRangePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), 1); });
  const [temp, setTemp] = useState(null); const [hover, setHover] = useState(null);
  const ref = useRef();
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setTemp(null); } };
    const k = (e) => e.key === 'Escape' && (setOpen(false), setTemp(null));
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [open]);
  const today = TODAY();
  const cur = temp || value || {};
  const pick = (d) => {
    if (!temp || temp.to || !temp.from) { setTemp({ from: d, to: null }); return; }
    const r = d < temp.from ? { from: d, to: temp.from } : { from: temp.from, to: d };
    onChange(r); setTemp(null); setOpen(false);
  };
  const month = (base) => {
    const y = base.getFullYear(), m = base.getMonth(); const first = new Date(y, m, 1).getDay(); const days = new Date(y, m + 1, 0).getDate();
    const cells = []; for (let i = 0; i < first; i++) cells.push(null); for (let d = 1; d <= days; d++) cells.push(new Date(y, m, d));
    const to = cur.to || (temp && temp.from && hover && hover > temp.from ? hover : null);
    return (
      <div className="dp-month">
        <div className="dp-title">{TH_MONTHS[m]} {y + 543}</div>
        <div className="dp-grid">
          {TH_DOW.map((d) => <span key={d} className="dp-dow">{d}</span>)}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const isFrom = sameDay(d, cur.from), isTo = sameDay(d, to);
            const inR = cur.from && to && d > cur.from && d < to;
            return <button key={i} type="button" className={cx('dp-day', (isFrom || isTo) && 'sel', inR && 'in', (isFrom && to) && 'start', isTo && 'end', sameDay(d, today) && 'today')}
              onClick={() => pick(d)} onMouseEnter={() => setHover(d)} aria-label={d.toLocaleDateString('th-TH', { dateStyle: 'long' })}>{d.getDate()}</button>;
          })}
        </div>
      </div>
    );
  };
  const next = new Date(view.getFullYear(), view.getMonth() + 1, 1);
  return (
    <div className="dp" ref={ref}>
      <button type="button" className="select dp-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Icon name="calendar" size={17} />
        <span style={{ flex: 1, textAlign: 'left', color: value ? 'var(--text)' : 'var(--muted)' }}>{value ? `${dLabel(value.from)} – ${dLabel(value.to)}` : 'เลือกช่วงวันที่'}</span>
        {value && <span role="button" tabIndex={0} aria-label="ล้างช่วงวันที่" className="dp-clear" onClick={(e) => { e.stopPropagation(); onChange(null); }}><Icon name="x" size={14} /></span>}
        <Icon name="chevD" size={16} />
      </button>
      {open && (
        <div className="dp-pop" role="dialog" aria-label="เลือกช่วงวันที่">
          <button className="btn icon sm ghost dp-nav prev" aria-label="เดือนก่อน" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}><Icon name="chevL" size={16} /></button>
          <button className="btn icon sm ghost dp-nav next" aria-label="เดือนถัดไป" onClick={() => setView(next)}><Icon name="chevR" size={16} /></button>
          <div className="dp-months">{month(view)}<div className="dp-sep" />{month(next)}</div>
          <div className="dp-hint">{temp && temp.from && !temp.to ? 'เลือกวันสิ้นสุด' : 'เลือกวันเริ่มต้น'}</div>
        </div>
      )}
    </div>
  );
}

function Sparkline({ color, id }) {
  const pts = [8, 14, 11, 18, 15, 22, 20, 28];
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${i * 10},${32 - v}`).join(' ');
  return (
    <svg width="56" height="30" viewBox="0 0 70 34" aria-hidden="true" style={{ flex: 'none' }}>
      <defs><linearGradient id={'sg' + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".28" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={d + ' L70,34 L0,34 Z'} fill={'url(#sg' + id + ')'} /><path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function BarChart({ data, highlight }) {
  const max = Math.max(...data.map((d) => d.v), 1);
  const step = Math.pow(10, Math.floor(Math.log10(max))) / 2; const top = Math.ceil(max / step) * step || 1; const ticks = [0, 1, 2, 3, 4].map((i) => (top / 4) * i);
  const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e3 && top >= 1e5 ? Math.round(n / 1e3) + 'K' : fmtNum(Math.round(n)));
  const W = 460, H = 200, L = 46, B = 24, T = 18; const bw = (W - L) / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H + B}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="กราฟแท่งแยกตาม Level">
      {ticks.map((t) => { const y = T + (H - T) * (1 - t / top); return <g key={t}><line x1={L} x2={W} y1={y} y2={y} stroke="var(--line-2)" /><text x={L - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{short(t)}</text></g>; })}
      {data.map((d, i) => {
        const h = (H - T) * (d.v / top); const x = L + i * bw + bw * 0.14; const w = bw * 0.72; const y = H - h;
        const dim = highlight && highlight !== d.id;
        return <g key={d.id} opacity={dim ? .3 : 1}>
          <rect x={x} y={y} width={w} height={h} rx="3" fill={d.color} />
          <text x={x + w / 2} y={y - 6} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text)">{short(d.v)}</text>
          <circle cx={x + w / 2 - 28} cy={H + 16} r="5" fill={d.color} /><text x={x + w / 2 - 18} y={H + 20} fontSize="12" fill="var(--text)">{d.label}</text>
        </g>;
      })}
    </svg>
  );
}
function Donut({ data, total }) {
  const sum = data.reduce((a, d) => a + d.v, 0) || 1; let acc = 0; const R = 70, r = 42, C = 90;
  const arc = (a0, a1) => {
    const p = (a, rad) => [C + rad * Math.sin(a), C - rad * Math.cos(a)];
    const large = a1 - a0 > Math.PI ? 1 : 0; const [x0, y0] = p(a0, R), [x1, y1] = p(a1, R), [x2, y2] = p(a1, r), [x3, y3] = p(a0, r);
    return `M${x0},${y0} A${R},${R} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r},${r} 0 ${large} 0 ${x3},${y3} Z`;
  };
  return (
    <svg viewBox="0 0 180 180" style={{ width: 190, maxWidth: '100%', flex: 'none' }} role="img" aria-label="สัดส่วนยอดขายแยกตามสินค้า">
      {data.length === 1 ? <circle cx={C} cy={C} r={(R + r) / 2} fill="none" stroke={data[0].color} strokeWidth={R - r} /> : data.map((d) => {
        const a0 = (acc / sum) * Math.PI * 2; acc += d.v; const a1 = (acc / sum) * Math.PI * 2; const mid = (a0 + a1) / 2;
        return <g key={d.id}><path d={arc(a0, a1)} fill={d.color} stroke="var(--surface)" strokeWidth="1.5" /><text x={C + 56 * Math.sin(mid)} y={C - 56 * Math.cos(mid) + 4} textAnchor="middle" fontSize="9.5" fill="#fff" fontWeight="600">{((d.v / sum) * 100).toFixed(1)}%</text></g>;
      })}
      <text x={C} y={C - 12} textAnchor="middle" fontSize="9" fill="var(--muted)">ยอดขายรวม</text>
      <text x={C} y={C + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--text)">{fmtNum(total)}</text>
      <text x={C} y={C + 19} textAnchor="middle" fontSize="9" fill="var(--muted)">บาท</text>
    </svg>
  );
}

const DASH_PRODUCTS = [
  { id: 'compass', label: 'Compass', icon: 'pkg', color: '#1E7CF2', rev: 1157430, members: 2184, buys: 532, appt: 142, addon: 68 },
  { id: 'consult', label: 'Consult', icon: 'chat', color: '#8B6CF0', rev: 837560, members: 1532, buys: 341, appt: 98, addon: 52 },
  { id: 'workshop', label: 'Workshop/Campus', icon: 'users', color: '#4CAF8E', rev: 568220, members: 1176, buys: 180, appt: 46, addon: 22 },
];
const LEVEL_COLORS = ['#52B8FF', '#1E9BFF', '#0A6CF5', '#0F3A73'];
const LEVEL_COUNTS = [856, 1243, 1567, 1029];

function Dashboard() {
  const { db, toast } = useStore();
  const [range, setRange] = useState(null); const [lv, setLv] = useState(''); const [prod, setProd] = useState(''); const [br, setBr] = useState('');
  const [mode, setMode] = useState('count'); const [pOn, setPOn] = useState({ compass: true, consult: true, workshop: true });
  // ตัวเลขตัวอย่าง: ปรับตามตัวกรองเพื่อให้เห็นการทำงาน (ระบบจริงคำนวณจากคำสั่งซื้อ)
  let f = 1;
  if (range) f *= Math.min(1, (Math.round((range.to - range.from) / 86400000) + 1) / 30);
  if (br) { const i = db.branches.findIndex((b) => b.id === br); f *= [0.55, 0.3, 0.15, 0.1][i] || 0.1; }
  const lvF = lv ? LEVEL_COUNTS[Number(lv) - 1] / LEVEL_COUNTS.reduce((a, b) => a + b, 0) : 1;
  const prods = DASH_PRODUCTS.filter((p) => !prod || p.id === prod);
  const shareF = prod ? DASH_PRODUCTS.find((p) => p.id === prod).rev / DASH_PRODUCTS.reduce((a, p) => a + p.rev, 0) : 1;
  const k = f * shareF * (prod && prod !== 'compass' ? 1 : lvF);
  const r = (n) => Math.round(n * k);
  const kpis = [
    { key: 'rev', label: 'รายได้ทั้งหมด', v: r(1248630), d: 12.5, icon: 'cart', c: '#1E7CF2', bg: 'rgba(30,124,242,.07)' },
    { key: 'mem', label: 'จำนวนสมาชิกทั้งหมด', v: r(4863), d: 8.7, icon: 'users', c: '#2BB673', bg: 'rgba(43,182,115,.07)' },
    { key: 'buy', label: 'จำนวนการซื้อสินค้า', v: r(1053), d: 10.2, icon: 'pkg', c: '#8B4CF0', bg: 'rgba(139,76,240,.07)' },
    { key: 'apt', label: 'จำนวนการนัดหมาย', v: r(286), d: 14.7, icon: 'calendar', c: '#F29A1E', bg: 'rgba(242,154,30,.08)' },
    { key: 'add', label: 'จำนวนการใช้บริการเสริม', v: r(142), d: 9.6, icon: 'gear', c: '#E5484D', bg: 'rgba(229,72,77,.07)' },
  ];
  const lvlData = db.levels.map((l, i) => ({ id: String(l.id), label: l.code, color: LEVEL_COLORS[i], v: Math.round((mode === 'count' ? LEVEL_COUNTS[i] : LEVEL_COUNTS[i] * l.price) * f) }));
  const pf = (p) => Math.round(f * (lv && p.id === 'compass' ? lvF : 1) * 1);
  const pRows = prods.map((p) => ({ ...p, rev: Math.round(p.rev * f * (lv && p.id === 'compass' ? lvF : 1)), members: Math.round(p.members * f), buys: Math.round(p.buys * f), appt: Math.round(p.appt * f), addon: Math.round(p.addon * f) }));
  const donutRows = pRows.filter((p) => pOn[p.id]);
  const total = donutRows.reduce((a, p) => a + p.rev, 0);
  const anyFilter = range || lv || prod || br;
  return (
    <>
      <PageHeader title="แดชบอร์ด" desc="ภาพรวมข้อมูลสำคัญของระบบ Compass" />
      <Card style={{ marginBottom: 16 }}>
        <div className="card-pad">
          <div className="row" style={{ marginBottom: 12 }}><Icon name="filter" size={18} style={{ color: 'var(--primary)' }} /><b style={{ fontSize: 15.5, color: 'var(--primary)' }}>ตัวกรองข้อมูล</b><span style={{ flex: 1 }} />{anyFilter && <button className="link-btn" onClick={() => { setRange(null); setLv(''); setProd(''); setBr(''); }}>ล้างตัวกรอง</button>}</div>
          <div className="dash-filters">
            <Field label="ช่วงวันที่"><DateRangePicker value={range} onChange={setRange} /></Field>
            <Field label="Level"><Select value={lv} onChange={setLv} placeholder="ทั้งหมด" options={db.levels.map((l) => [String(l.id), l.code])} /></Field>
            <Field label="สินค้า"><Select value={prod} onChange={setProd} placeholder="ทั้งหมด" options={DASH_PRODUCTS.map((p) => [p.id, p.label])} /></Field>
            <Field label="สาขา"><Select value={br} onChange={setBr} placeholder="ทั้งหมด" options={db.branches.map((b) => [b.id, b.name])} /></Field>
          </div>
        </div>
      </Card>
      <div className="kpis">
        {kpis.map((x, i) => (
          <div key={x.key} className="card kpi" style={{ background: `linear-gradient(${x.bg},${x.bg}),var(--surface)` }}>
            <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}><span className="kpi-ic" style={{ color: x.c, background: x.bg }}><Icon name={x.icon} size={18} /></span><b className="kpi-l">{x.label}</b></div>
            <div className="kpi-v">{fmtNum(x.v)}</div>
            <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}><span className="kpi-d"><Icon name="up" size={14} stroke={2.4} />{x.d}%</span><span className="small muted" style={{ flex: 1 }}>จากเดือนที่แล้ว</span><Sparkline color={x.c} id={i} /></div>
          </div>
        ))}
      </div>
      <div className="dash-2">
        <Card title={<span className="row" style={{ gap: 8 }}><Icon name="clipboard" size={18} style={{ color: 'var(--primary)' }} />ข้อมูลสรุปตาม Level</span>} desc="จำนวนสมาชิก/ยอดขาย แยกตาม Level"
          actions={<Seg value={mode} onChange={setMode} options={[['count', 'จำนวน'], ['sales', 'ยอดขาย']]} />}>
          <div className="card-pad"><BarChart data={lvlData} highlight={lv} /></div>
        </Card>
        <Card title={<span className="row" style={{ gap: 8 }}><Icon name="doc" size={18} style={{ color: 'var(--primary)' }} />ข้อมูลสรุปตาม สินค้า</span>} desc="สัดส่วนยอดขาย แยกตามสินค้า"
          actions={<ExportBtns onExport={(t) => toast(`ส่งออกไฟล์ ${t} (ตัวอย่าง)`)} />}>
          <div className="dash-donut-wrap"><div className="card-pad dash-donut">
            <Donut data={donutRows.map((p) => ({ id: p.id, v: p.rev, color: p.color }))} total={total} />
            <div className="tbl-wrap" style={{ flex: 1, minWidth: 0 }}>
              <table className="tbl"><thead><tr><th>สินค้า</th><th className="num">ยอดขาย (บาท)</th><th className="num">สัดส่วน</th><th>สถานะ</th></tr></thead>
                <tbody>{pRows.map((p) => (
                  <tr key={p.id} style={pOn[p.id] ? null : { opacity: .5 }}>
                    <td><span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><span className="dot" style={{ width: 12, height: 12, color: p.color }} />{p.label}</span></td>
                    <td className="num">{fmtNum(p.rev)}</td><td className="num">{pOn[p.id] && total ? ((p.rev / total) * 100).toFixed(1) + '%' : '–'}</td>
                    <td><span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><StatusBadge status={pOn[p.id] ? 'active' : 'inactive'} /><Toggle checked={pOn[p.id]} onChange={(v) => setPOn({ ...pOn, [p.id]: v })} /></span></td>
                  </tr>
                ))}</tbody></table>
              <div className="help" style={{ padding: '8px 14px' }}>ปิดสวิตช์เพื่อซ่อนสินค้านั้นออกจากกราฟวงกลม</div>
            </div>
          </div></div>
        </Card>
      </div>
      <Card title={<span className="row" style={{ gap: 8 }}><Icon name="doc" size={18} style={{ color: 'var(--primary)' }} />ตารางสรุปข้อมูลภาพรวม</span>} actions={<ExportBtns onExport={(t) => toast(`ส่งออกไฟล์ ${t} (ตัวอย่าง)`)} />}>
        <div className="tbl-wrap">
          <table className="tbl"><thead><tr><th>สินค้า</th><th className="num">รายได้ทั้งหมด</th><th className="num">จำนวนสมาชิกทั้งหมด</th><th className="num">จำนวนการซื้อสินค้า</th><th className="num">จำนวนการนัดหมาย</th><th className="num">จำนวนการใช้บริการเสริม</th></tr></thead>
            <tbody>{pRows.map((p) => (
              <tr key={p.id}>
                <td><span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><span className="dot" style={{ width: 10, height: 10, color: p.color }} /><span className="kpi-ic" style={{ width: 26, height: 26, color: p.color, background: 'var(--surface-2)' }}><Icon name={p.icon} size={14} /></span>{p.label}</span></td>
                <td className="num">{fmtNum(p.rev)}</td><td className="num">{fmtNum(p.members)}</td><td className="num">{fmtNum(p.buys)}</td><td className="num">{fmtNum(p.appt)}</td><td className="num">{fmtNum(p.addon)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
      <ContentOverview />
    </>
  );
}
function ExportBtns({ onExport }) {
  return <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
    <button className="btn sm" style={{ color: '#D93025', borderColor: 'rgba(217,48,37,.35)' }} onClick={() => onExport('PDF')}><Icon name="file" size={14} />PDF</button>
    <button className="btn sm" style={{ color: '#1E8E3E', borderColor: 'rgba(30,142,62,.35)' }} onClick={() => onExport('Excel')}><Icon name="file" size={14} />Excel</button>
  </div>;
}

export { BarChart, DASH_PRODUCTS, Dashboard, DateRangePicker, Donut, ExportBtns, LEVEL_COLORS, LEVEL_COUNTS, Sparkline, TH_DOW, TH_MONTHS, TH_MON_S, dLabel, sameDay };
