import React from 'react';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { SectionTitle } from '../../components/PageBuilder';
import { Card } from '../../components/layout';
import { cx, daysLeft, fmtDateTime, statusOf } from '../../lib/utils';
import { wsBadge } from '../addons/Workshop';
import { useNav } from '../../store/navigation';
import { useStore } from '../../store/store';

/* ================= Dashboard ================= */
function ContentOverview() {
  const { db } = useStore(); const go = useNav();
  const pub = db.articles.filter((a) => statusOf(a) === 'published').length;
  const sched = db.articles.filter((a) => statusOf(a) === 'scheduled').length;
  const drafts = db.articles.filter((a) => a.status === 'draft').length;
  const newInq = db.inquiries.filter((i) => i.status === 'new').length;
  const wsOpen = db.workshops.filter((w) => w.status === 'published' && (daysLeft(w.closeDate) ?? -1) >= 0).length;
  const wsSoon = db.workshops.filter((w) => w.status === 'published' && (() => { const n = daysLeft(w.closeDate); return n != null && n >= 0 && n <= 7; })());
  const stat = (v, k, to, icon) => <button className="card stat" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => go(to)}><div className="row" style={{ justifyContent: 'space-between' }}><span className="k">{k}</span><Icon name={icon} size={18} style={{ color: 'var(--primary)' }} /></div><div className="v">{v}</div></button>;
  return (
    <>
      <div style={{ height: 28 }} />
      <SectionTitle title="ภาพรวมเนื้อหาหน้าเว็บ" desc="งานที่แอดมินต้องดูแลบนหน้าเว็บ กดการ์ดเพื่อไปยังเมนูนั้น" />
      <div style={{ height: 12 }} />
      <div className="grid4">
        {stat(newInq, 'คำขอติดต่อองค์กรใหม่', 'page-contact', 'mail')}
        {stat(pub, 'บทความ/วิดีโอที่เผยแพร่', 'content-articles', 'doc')}
        {stat(`${sched} / ${drafts}`, 'ตั้งเวลาเผยแพร่ / ร่าง', 'content-articles', 'clock')}
        {stat(wsOpen, 'Workshop ที่เปิดรับสมัคร', 'workshop', 'calendar')}
      </div>
      <div style={{ height: 16 }} />
      <div className="grid2">
        <Card title="Workshop ใกล้ปิดรับสมัคร" desc="ภายใน 7 วัน">
          {wsSoon.length === 0 ? <div className="empty">ไม่มี Workshop ที่ใกล้ปิดรับสมัคร</div> : wsSoon.map((w) => { const b = wsBadge(w); return <div key={w.id} className="row" style={{ padding: '10px 16px', borderBottom: '1px solid var(--line-2)' }}><span style={{ flex: 1 }}>{w.title}</span><span className={cx('badge', b[0])}>{b[1]}</span></div>; })}
        </Card>
        <Card title="แก้ไขล่าสุด" actions={<HistoryButton />}>
          {(db.history || []).slice(0, 5).map((h) => <div key={h.id} className="row" style={{ padding: '10px 16px', borderBottom: '1px solid var(--line-2)', flexWrap: 'nowrap' }}><div className="avatar" style={{ width: 28, height: 28, fontSize: 12 }}>{h.who[0]}</div><div style={{ minWidth: 0 }}><div className="small">{h.action}</div><div className="small muted">{h.where} · {fmtDateTime(h.at)}</div></div></div>)}
        </Card>
      </div>
    </>
  );
}

export { ContentOverview };
