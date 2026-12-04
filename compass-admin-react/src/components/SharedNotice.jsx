import React from 'react';
import { Icon } from './Icon';
import { SectionTitle } from './PageBuilder';
import { Toggle } from './inputs';
import { Card, FRow } from './layout';
import { setPendingTab, useNav } from '../store/navigation';
import { useStore } from '../store/store';

/* ================= shared notice ================= */
const SHARED_META = { why: 'ทำไม Compass ถึงแม่นยำ', roles: 'Compass ตอบโจทย์กับใคร', pdpa: 'ความปลอดภัยของข้อมูล (PDPA)' };
function SharedNotice({ which, show, onShow, pageName }) {
  const { db } = useStore(); const go = useNav();
  const s = db.shared[which];
  return (
    <>
      <SectionTitle title={SHARED_META[which]} desc="ส่วนนี้ใช้ข้อมูลชุดเดียวกันทั้งหน้า Home และหน้ารู้จัก Compass" />
      <Card>
        <FRow label="การแสดงผลในหน้านี้" hint={`ซ่อนเฉพาะใน${pageName} ได้ โดยไม่กระทบอีกหน้า`}><Toggle checked={show} onChange={onShow} label="แสดงส่วนนี้" /></FRow>
        <FRow label="เนื้อหา" hint="แก้ไขที่เดียว อัปเดตทุกหน้าที่ใช้">
          <div className="callout lock"><Icon name="link" size={16} /><div className="ct">
            {which === 'why' && <><b>{s.heading} {s.heading2}</b><div className="small muted">{s.cards.length} การ์ด: {s.cards.map((c) => c.title).join(', ')}</div></>}
            {which === 'roles' && <><b>{s.heading}</b><div className="small muted">{s.items.map((c) => c.title).join(', ')}</div></>}
            {which === 'pdpa' && <><b>{s.title}</b><div className="small muted">{s.text.slice(0, 120)}…</div></>}
          </div></div>
          <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => { setPendingTab(which); go('shared-blocks'); }}><Icon name="edit" size={16} />แก้ไขที่ “ส่วนที่ใช้ร่วมกัน”</button>
        </FRow>
      </Card>
    </>
  );
}

export { SHARED_META, SharedNotice };
