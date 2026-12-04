import React, { useState } from 'react';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { Repeater } from '../../components/Repeater';
import { SeoEditor } from '../../components/SeoEditor';
import { ImageInput, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar, Tabs } from '../../components/layout';
import { useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= หน้าบริการทั้งหมด ================= */
function PageServices() {
  const { db } = useStore(); const go = useNav();
  const D = useDraft('pages.services', 'หน้าเว็บไซต์ › หน้าบริการทั้งหมด');
  const [tab, setTab] = useState('tabs');
  const counts = { compass: db.levels.filter((l) => l.onSale).length + ' แพ็กเกจ', consult: db.consults.filter((c) => c.status === 'published').length + ' แพ็กเกจ', workshop: db.workshops.filter((w) => w.status === 'published').length + ' กิจกรรม' };
  const src = { compass: ['product-compass', 'แพ็กเกจ Compass'], consult: ['consult', 'Consult'], workshop: ['workshop', 'Workshop'] };
  return (
    <>
      <PageHeader title="หน้าบริการทั้งหมด" desc="หน้ารวมบริการ แบ่งเป็นแท็บ Compass / Consult / Workshop ข้อมูลในแต่ละแท็บดึงจากเมนูสินค้าและบริการอัตโนมัติ" crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'หน้าบริการทั้งหมด' }]} actions={<HistoryButton filter="หน้าเว็บไซต์ › หน้าบริการทั้งหมด" />} />
      <Callout><span className="ct">การ์ดแพ็กเกจในแต่ละแท็บดึงจากเมนูแพ็กเกจ Compass, Consult และ Workshop อัตโนมัติ หน้านี้ตั้งค่าเฉพาะแท็บและข้อความบนหน้า</span></Callout>
      <div style={{ height: 14 }} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'tabs', label: 'แท็บบริการ' }, { key: 'sub', label: 'ข้อความหน้าย่อย' }, { key: 'seo', label: 'SEO' }]} />
      {tab === 'tabs' && (
        <div className="stack">
          <Card><FRow label="หัวข้อหน้า" required><TextInput value={D.draft.heading} onChange={(v) => D.set('heading', v)} maxLength={60} /></FRow></Card>
          <Callout kind="lock">แท็บล็อกไว้ 3 แท็บตามประเภทบริการ ซ่อนได้แต่เพิ่มหรือลบไม่ได้ เนื้อหาในแท็บดึงจากเมนูของบริการนั้นๆ</Callout>
          <Repeater items={D.draft.cards} onChange={(v) => D.set('cards', v)} locked showToggleKey="show" collapsible={false} title={(c) => c.name}
            render={(c, up) => (
              <div className="grid2">
                <div className="stack" style={{ gap: 10 }}>
                  <Field label="ชื่อแท็บ" required><TextInput value={c.name} onChange={(v) => up({ name: v })} maxLength={20} /></Field>
                  <div className="callout info"><Icon name="info" size={16} /><div className="ct">ในแท็บนี้ตอนนี้มี <b>{counts[c.key]}</b><div><button className="link-btn" onClick={() => go(src[c.key][0])}>จัดการที่ {src[c.key][1]}</button></div></div></div>
                </div>
                <Field label="ไอคอนแท็บ" help="PNG หรือ SVG พื้นใส 96×96 px"><div style={{ width: 120 }}><ImageInput value={c.icon} onChange={(v) => up({ icon: v })} ratio="1/1" label="ไอคอน" /></div></Field>
              </div>
            )} />
          <Card title="แท็บ Compass" desc="การ์ด 4 Level และตารางเปรียบเทียบ อยู่ในหน้าเดียวกัน">
            <FRow label="ป้ายกำกับแพ็กเกจแนะนำ" hint="แสดงบนการ์ดที่ติ๊ก “แนะนำ” ในเมนูแพ็กเกจ Compass"><TextInput value={D.draft.recommendLabel} onChange={(v) => D.set('recommendLabel', v)} maxLength={15} /></FRow>
            <FRow label="ตารางเปรียบเทียบ 4 ระดับ" hint="แสดงต่อจากการ์ด 4 Level">
              <Toggle checked={D.draft.compareShow} onChange={(v) => D.set('compareShow', v)} label="แสดงตารางเปรียบเทียบ" />
              <button className="link-btn" onClick={() => go('compare-table')}>แก้ไขตารางเปรียบเทียบ</button>
            </FRow>
          </Card>
        </div>
      )}
      {tab === 'sub' && (
        <Card>
          <FRow label="ปุ่มย้อนกลับ" hint="แสดงบนหน้ารายละเอียดแพ็กเกจและหน้ารายการ Workshop"><TextInput value={D.draft.consultBackLabel} onChange={(v) => D.set('consultBackLabel', v)} maxLength={40} /></FRow>
          <FRow label="หัวข้อหน้ารายการ Workshop"><TextInput value={D.draft.workshopHeading} onChange={(v) => D.set('workshopHeading', v)} maxLength={60} /></FRow>
        </Card>
      )}
      {tab === 'seo' && <SeoEditor value={D.draft.seo} onChange={(v) => D.set('seo', v)} fallbackTitle="บริการทั้งหมด" path="/services" />}
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { PageServices };
