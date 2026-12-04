import React from 'react';
import { Repeater } from '../../components/Repeater';
import { ImageInput, Select, Stars, TextArea, TextInput } from '../../components/inputs';
import { Field, PageHeader, SaveBar } from '../../components/layout';
import { useDraft, useStore } from '../../store/store';

/* ================= รีวิว ================= */
function ContentReviews() {
  const { db } = useStore();
  const D = useDraft('reviews', 'เนื้อหา › เสียงยืนยัน');
  const services = [...db.levels.map((l) => l.name), ...db.consults.map((c) => c.name), 'Workshop'];
  return (
    <>
      <PageHeader title="เสียงยืนยัน" desc="รีวิวจากผู้ปกครองและนักเรียน ใช้แสดงบนหน้า Home · “บริการที่ใช้” ใช้สร้างแท็บกรองรีวิวบนหน้าเว็บ" crumbs={[{ label: 'เนื้อหา' }, { label: 'เสียงยืนยัน' }]} />
      <Repeater items={D.draft} onChange={(v) => D.setDraft(v)} showToggleKey="show" addLabel="เพิ่มรีวิว" title={(r) => <>{r.name || 'รีวิวใหม่'} <small>{r.relation}</small></>}
        newItem={() => ({ quote: '', name: '', relation: '', service: services[0], rating: 5, avatar: null, show: true })}
        render={(r, up) => (
          <div className="grid2">
            <Field label="ข้อความรีวิว" required style={{ gridColumn: '1/-1' }}><TextArea value={r.quote} onChange={(v) => up({ quote: v })} rows={3} maxLength={300} /></Field>
            <Field label="ชื่อผู้รีวิว" required><TextInput value={r.name} onChange={(v) => up({ name: v })} /></Field>
            <Field label="ความสัมพันธ์ / ระดับชั้น"><TextInput value={r.relation} onChange={(v) => up({ relation: v })} placeholder="คุณแม่น้องพัตเตอร์ ม.3" /></Field>
            <Field label="บริการที่ใช้"><Select value={r.service} onChange={(v) => up({ service: v })} options={services} /></Field>
            <Field label="คะแนน"><Stars value={r.rating} onChange={(v) => up({ rating: v })} /></Field>
            <Field label="รูปโปรไฟล์ (ไม่บังคับ)" help="ถ้าไม่ใส่ จะใช้ไอคอนเริ่มต้น"><div style={{ width: 96 }}><ImageInput value={r.avatar} onChange={(v) => up({ avatar: v })} ratio="1/1" label="รูป" /></div></Field>
          </div>
        )} />
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { ContentReviews };
