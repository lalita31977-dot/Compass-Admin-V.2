import React from 'react';
import { ImageInput, TextArea, TextInput } from './inputs';
import { Card, FRow } from './layout';
import { useStore } from '../store/store';

/* ================= SEO ================= */
function SeoEditor({ value, onChange, fallbackTitle = '', path = '' }) {
  const { db } = useStore();
  const s = value || {};
  const set = (k, v) => onChange({ ...s, [k]: v });
  const title = (s.title || fallbackTitle || 'ชื่อหน้า') + (db.settings.seo.titleSuffix || '');
  return (
    <Card title="SEO และการแชร์" desc="ข้อมูลที่แสดงบน Google และเวลาแชร์ลิงก์ไปโซเชียล">
      <FRow label="ตัวอย่างบน Google">
        <div className="gpreview">
          <div className="gu">compass-ed.com{path}</div>
          <div className="gt">{title}</div>
          <div className="gd">{s.description || db.settings.seo.description}</div>
        </div>
      </FRow>
      <FRow label="Meta title" hint="แนะนำไม่เกิน 60 ตัวอักษร ระบบเติมชื่อเว็บต่อท้ายให้อัตโนมัติ">
        <TextInput value={s.title} onChange={(v) => set('title', v)} placeholder={fallbackTitle} maxLength={60} />
      </FRow>
      <FRow label="Meta description" hint="แนะนำไม่เกิน 160 ตัวอักษร ถ้าว่างจะใช้ค่าเริ่มต้นจากตั้งค่าเว็บ">
        <TextArea value={s.description} onChange={(v) => set('description', v)} maxLength={160} />
      </FRow>
      <FRow label="รูปตอนแชร์ (OG image)" hint="1200×630 px ถ้าว่างจะใช้รูปเริ่มต้นจากตั้งค่าเว็บ">
        <div style={{ maxWidth: 360 }}><ImageInput value={s.ogImage} onChange={(v) => set('ogImage', v)} ratio="1200/630" /></div>
      </FRow>
    </Card>
  );
}

export { SeoEditor };
