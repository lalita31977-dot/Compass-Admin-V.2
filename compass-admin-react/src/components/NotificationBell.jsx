import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { Toggle } from './inputs';
import { Callout, Card } from './layout';
import { TODAY, cx, daysLeft, fmtDateTime, fmtShortDate, uid } from '../lib/utils';
import { setPendingTab, useNav } from '../store/navigation';
import { useStore } from '../store/store';

/* ================= การแจ้งเตือน ================= */
const NOTIFY_TYPES = [
  { key: 'inquiry', label: 'คำขอติดต่อจากองค์กร', desc: 'มีองค์กรส่งฟอร์มติดต่องานเข้ามา', icon: 'mail', who: 'ผู้ที่ดูเมนูติดต่อเราได้', def: { bell: true, email: true } },
  { key: 'workshop', label: 'Workshop ใกล้ปิดรับสมัคร / ที่นั่งเต็ม', desc: 'เหลือ 3 วันก่อนปิดรับสมัคร หรือชำระเงินครบจำนวนที่นั่ง', icon: 'calendar', who: 'ผู้ที่ดูเมนู Workshop ได้', def: { bell: true, email: false } },
  { key: 'publish', label: 'เนื้อหาตั้งเวลาเผยแพร่', desc: 'บทความ/วิดีโอใกล้ถึงเวลา หรือเผยแพร่อัตโนมัติแล้ว', icon: 'clock', who: 'ผู้ที่ดูเมนูบทความได้', def: { bell: true, email: false } },
  { key: 'invite', label: 'คำเชิญผู้ดูแลยังไม่ยืนยัน', desc: 'ผู้ดูแลที่ถูกเชิญยังไม่ได้ตั้งรหัสผ่าน', icon: 'users', who: 'ผู้ที่ดูเมนูผู้ดูแลระบบได้', def: { bell: true, email: false } },
];
const NOTIFY_LATER = [
  ['คำสั่งซื้อใหม่', 'cart'], ['การชำระเงินรอตรวจสอบ (แนบสลิปโอน)', 'cart'], ['ชำระเงินไม่สำเร็จ / Payment Gateway มีปัญหา', 'info'],
  ['คำขอคืนเงิน / ยกเลิกคำสั่งซื้อ', 'refresh'], ['นัดหมายใหม่ / ขอเลื่อน / ยกเลิกนัด', 'calendar'], ['นัดหมายวันนี้ (สรุปทุกเช้า)', 'clock'],
  ['รายงานผลวิเคราะห์ถึงกำหนดส่ง', 'doc'], ['สมาชิกขออัปเกรดแพ็กเกจ', 'upgrade'],
];
const nset = (db, k) => ((db.settings.notify || {})[k]) || NOTIFY_TYPES.find((t) => t.key === k).def;

function buildNotifs(db) {
  const out = []; const now = new Date(); const morning = new Date(TODAY().getTime() + 8 * 3600000).toISOString();
  db.inquiries.filter((i) => i.status === 'new').forEach((i) => out.push({ id: 'inq-' + i.id, type: 'inquiry', icon: 'mail', title: `คำขอติดต่อจาก ${i.company}`, desc: i.message, at: i.at, to: 'page-contact', tab: 'inbox' }));
  db.workshops.filter((w) => w.status === 'published').forEach((w) => {
    const n = daysLeft(w.closeDate);
    if (w.saleMode === 'web' && w.seats && w.seatsTaken >= w.seats) out.push({ id: 'wsfull-' + w.id, type: 'workshop', icon: 'calendar', title: 'Workshop ที่นั่งเต็มแล้ว ระบบปิดรับสมัครอัตโนมัติ', desc: w.title, at: morning, to: 'workshop' });
    else if (n != null && n >= 0 && n <= 3) out.push({ id: `wssoon-${w.id}-${n}`, type: 'workshop', icon: 'calendar', title: n === 0 ? 'Workshop ปิดรับสมัครวันนี้' : `Workshop จะปิดรับสมัครใน ${n} วัน`, desc: w.title, at: morning, to: 'workshop' });
  });
  db.articles.filter((a) => a.status === 'scheduled' && a.publishAt).forEach((a) => {
    const t = new Date(a.publishAt);
    if (t <= now) out.push({ id: 'pub-' + a.id, type: 'publish', icon: 'check', title: 'เผยแพร่ตามเวลาที่ตั้งไว้แล้ว', desc: a.title, at: a.publishAt, to: 'content-articles' });
    else if (t - now < 7 * 86400000) out.push({ id: 'sched-' + a.id, type: 'publish', icon: 'clock', title: `จะเผยแพร่ ${fmtDateTime(a.publishAt)}`, desc: a.title, at: morning, to: 'content-articles' });
  });
  db.admins.filter((a) => a.status === 'invited').forEach((a) => out.push({ id: 'inv-' + a.id, type: 'invite', icon: 'users', title: 'คำเชิญผู้ดูแลยังไม่ได้รับการยืนยัน', desc: `${a.name} (${a.email})`, at: morning, to: 'admin-users' }));
  return out.filter((n) => nset(db, n.type).bell).sort((a, b) => new Date(b.at) - new Date(a.at));
}
const timeAgo = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 0) return 'กำลังจะถึง'; if (s < 60) return 'เมื่อสักครู่'; if (s < 3600) return Math.floor(s / 60) + ' นาทีที่แล้ว';
  if (s < 86400) return Math.floor(s / 3600) + ' ชั่วโมงที่แล้ว'; if (s < 7 * 86400) return Math.floor(s / 86400) + ' วันที่แล้ว'; return fmtShortDate(d);
};

function NotificationBell() {
  const { db, mutate, toast } = useStore(); const go = useNav();
  const [open, setOpen] = useState(false); const [tab, setTab] = useState('all'); const [ring, setRing] = useState(0);
  const ref = useRef(); const read = db.notifRead || {};
  const all = buildNotifs(db); const unread = all.filter((n) => !read[n.id]);
  const prevCount = useRef(unread.length);
  useEffect(() => { if (unread.length > prevCount.current) setRing((r) => r + 1); prevCount.current = unread.length; }, [unread.length]);
  useEffect(() => {
    if (!open) return;
    const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const k = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [open]);
  const markRead = (ids) => mutate((d) => ({ ...d, notifRead: { ...(d.notifRead || {}), ...Object.fromEntries(ids.map((i) => [i, true])) } }));
  const openItem = (n) => { markRead([n.id]); setOpen(false); if (n.tab) setPendingTab(n.tab); go(n.to); };
  const simulate = () => {
    const cos = ['บริษัท เอเชียเอ็ดดูเทค จำกัด', 'โรงเรียนนานาชาติตัวอย่าง', 'มูลนิธิเพื่อการศึกษาไทย'];
    const c = cos[Math.floor(Math.random() * cos.length)];
    mutate((d) => ({ ...d, inquiries: [{ id: uid(), at: new Date().toISOString(), channel: 'อีเมล', contact: 'contact@example.com', company: c, name: 'ผู้ติดต่อตัวอย่าง', message: 'สนใจจัดกิจกรรม Compass ให้นักเรียนและพนักงาน ขอรายละเอียดเพิ่มเติม', files: ['หนังสือเชิญ.pdf'], status: 'new', note: '' }, ...d.inquiries] }));
    toast(`คำขอติดต่อใหม่จาก ${c}`);
  };
  const list = tab === 'all' ? all : unread;
  return (
    <div className="nf" ref={ref}>
      <button className="btn icon ghost nf-btn" aria-label={`การแจ้งเตือน ${unread.length ? `(ยังไม่อ่าน ${unread.length})` : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span key={ring} className={cx(ring > 0 && 'nf-ring')} style={{ display: 'grid' }}><Icon name="bell" /></span>
        {unread.length > 0 && <span className="nf-badge">{unread.length > 9 ? '9+' : unread.length}</span>}
      </button>
      {open && (
        <div className="nf-pop" role="dialog" aria-label="การแจ้งเตือน">
          <div className="nf-head">
            <b style={{ fontSize: 15.5, flex: 1 }}>การแจ้งเตือน</b>
            <button className="link-btn small" disabled={!unread.length} style={!unread.length ? { opacity: .4 } : null} onClick={() => markRead(unread.map((n) => n.id))}>อ่านทั้งหมด</button>
          </div>
          <div className="seg" style={{ margin: '0 14px 8px' }}>
            <button className={cx(tab === 'all' && 'on')} onClick={() => setTab('all')}>ทั้งหมด ({all.length})</button>
            <button className={cx(tab === 'unread' && 'on')} onClick={() => setTab('unread')}>ยังไม่อ่าน ({unread.length})</button>
          </div>
          <div className="nf-list">
            {list.length === 0 && <div className="empty" style={{ padding: 32 }}><b>ไม่มีการแจ้งเตือนใหม่</b>เมื่อมีเรื่องที่ต้องจัดการ จะแสดงที่นี่</div>}
            {list.map((n) => (
              <button key={n.id} className={cx('nf-item', !read[n.id] && 'unread')} onClick={() => openItem(n)}>
                <span className={cx('nf-ic', 't-' + n.type)}><Icon name={n.icon} size={16} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span className="nf-t">{n.title}</span>
                  <span className="nf-d">{n.desc}</span>
                  <span className="nf-time">{timeAgo(n.at)}</span>
                </span>
                {!read[n.id] && <span className="nf-dot" aria-label="ยังไม่อ่าน" />}
              </button>
            ))}
          </div>
          <div className="nf-foot">
            <button className="link-btn small" onClick={() => { setOpen(false); setPendingTab('notify'); go('site-config'); }}><Icon name="gear" size={14} />ตั้งค่าการแจ้งเตือน</button>
            <button className="link-btn small" style={{ color: 'var(--muted)' }} onClick={simulate}>จำลองคำขอใหม่ (prototype)</button>
          </div>
        </div>
      )}
    </div>
  );
}

function NotifySettings({ d, set }) {
  const cur = (k) => (d.notify || {})[k] || NOTIFY_TYPES.find((t) => t.key === k).def;
  return (
    <div className="stack">
      <Callout>การแจ้งเตือนแสดงที่ไอคอนกระดิ่งมุมขวาบน ผู้ดูแลจะเห็นเฉพาะเรื่องของเมนูที่บทบาทตัวเองมีสิทธิ์ “ดู” · อีเมลแจ้งเตือนคำขอองค์กรส่งไปตามรายชื่อในหน้าติดต่อเรา › ฟอร์มติดต่อองค์กร</Callout>
      <Card title="การแจ้งเตือนที่ใช้งานได้แล้ว">
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>เรื่อง</th><th>ผู้ที่ได้รับ</th><th style={{ textAlign: 'center', width: 110 }}>กระดิ่ง</th><th style={{ textAlign: 'center', width: 110 }}>อีเมล</th></tr></thead>
          <tbody>{NOTIFY_TYPES.map((t) => (
            <tr key={t.key}>
              <td><span className="row" style={{ gap: 10, flexWrap: 'nowrap' }}><span className={cx('nf-ic', 't-' + t.key)}><Icon name={t.icon} size={15} /></span><span><b style={{ fontWeight: 500 }}>{t.label}</b><div className="small muted">{t.desc}</div></span></span></td>
              <td className="small muted">{t.who}</td>
              <td style={{ textAlign: 'center' }}><Toggle checked={cur(t.key).bell} onChange={(v) => set(`notify.${t.key}`, { ...cur(t.key), bell: v })} /></td>
              <td style={{ textAlign: 'center' }}><Toggle checked={cur(t.key).email} onChange={(v) => set(`notify.${t.key}`, { ...cur(t.key), email: v })} /></td>
            </tr>
          ))}</tbody>
        </table></div>
      </Card>
      <Card title="วางแผนไว้สำหรับส่วนหลังล็อกอิน" desc="จะเปิดใช้เมื่อได้ดีไซน์เมนูคำสั่งซื้อ นัดหมาย และสมาชิก">
        {NOTIFY_LATER.map(([l, ic]) => (
          <div key={l} className="row" style={{ padding: '10px 16px', borderBottom: '1px solid var(--line-2)', flexWrap: 'nowrap' }}>
            <span className="nf-ic" style={{ background: 'var(--surface-2)', color: 'var(--subtle)' }}><Icon name={ic} size={15} /></span>
            <span style={{ flex: 1 }}>{l}</span><span className="badge warn">รอดีไซน์</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

export { NOTIFY_LATER, NOTIFY_TYPES, NotificationBell, NotifySettings, buildNotifs, nset, timeAgo };
