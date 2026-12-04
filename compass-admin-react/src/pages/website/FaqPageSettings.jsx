import React from 'react';
import { Icon } from '../../components/Icon';
import { SeoEditor } from '../../components/SeoEditor';
import { ImageInput, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, PageHeader, SaveBar } from '../../components/layout';
import { useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= หน้าคำถามที่พบบ่อย ================= */
function PageFaqSettings() {
  const { db } = useStore(); const go = useNav();
  const D = useDraft('pages.faq', 'หน้าเว็บไซต์ › หน้าคำถามที่พบบ่อย');
  const d = D.draft;
  return (
    <>
      <PageHeader title="หน้าคำถามที่พบบ่อย" desc="ตั้งค่าแบนเนอร์ของหน้า ส่วนคำถาม-คำตอบจัดการที่เมนูเนื้อหา"
        crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'หน้าคำถามที่พบบ่อย' }]} actions={<button className="btn" onClick={() => go('content-faq')}><Icon name="doc" size={16} />จัดการคำถาม-คำตอบ ({db.faqs.filter((f) => f.show).length})</button>} />
      <Callout><span className="ct">คำถาม-คำตอบ เพิ่ม ลบ แก้ไขได้ที่เมนู เนื้อหา › คำถามที่พบบ่อย</span></Callout>
      <div style={{ height: 14 }} />
      <div className="stack">
        <Card title="แบนเนอร์และการแสดงผล">
          <FRow label="หัวข้อ" required><TextInput value={d.bannerTitle} onChange={(v) => D.set('bannerTitle', v)} maxLength={50} /></FRow>
          <FRow label="ภาพประกอบ" hint="แสดงด้านซ้ายของหัวข้อ · PNG พื้นใส 400×300 px"><div style={{ maxWidth: 280 }}><ImageInput value={d.bannerImage} onChange={(v) => D.set('bannerImage', v)} ratio="4/3" /></div></FRow>
          <FRow label="เลขลำดับหน้าคำถาม" hint="รายการคำถามด้านซ้ายมีเลข 01, 02, … ตามลำดับ และเลื่อนดูได้เมื่อมีคำถามเยอะ"><Toggle checked={d.numbered} onChange={(v) => D.set('numbered', v)} label="แสดงเลขลำดับ" /></FRow>
        </Card>
        <SeoEditor value={d.seo} onChange={(v) => D.set('seo', v)} fallbackTitle="คำถามที่พบบ่อย" path="/faq" />
      </div>
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { PageFaqSettings };
