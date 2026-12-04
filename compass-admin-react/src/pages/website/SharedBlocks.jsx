import React, { useState } from 'react';
import { HistoryButton } from '../../components/History';
import { SectionTitle } from '../../components/PageBuilder';
import { Repeater, StrList } from '../../components/Repeater';
import { IconPicker, ImageInput, TextArea, TextInput } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar, Tabs } from '../../components/layout';
import { takeTab } from '../../store/navigation';
import { useDraft } from '../../store/store';

/* ================= ส่วนที่ใช้ร่วมกัน ================= */
function SharedBlocks() {
  const D = useDraft('shared', 'หน้าเว็บไซต์ › ส่วนที่ใช้ร่วมกัน');
  const [tab, setTab] = useState(() => takeTab('why'));
  const d = D.draft;
  return (
    <>
      <PageHeader title="ส่วนที่ใช้ร่วมกัน" desc="เนื้อหาที่แสดงซ้ำหลายหน้า แก้ไขที่นี่ครั้งเดียว อัปเดตทุกหน้าที่ใช้" crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'ส่วนที่ใช้ร่วมกัน' }]} actions={<HistoryButton filter="หน้าเว็บไซต์ › ส่วนที่ใช้ร่วมกัน" />} />
      <div style={{ height: 10 }} />
      <Callout><span className="ct">ใช้ในหน้า: <b>หน้า Home</b> และ <b>รู้จัก Compass</b> · ถ้าต้องการซ่อนเฉพาะบางหน้า ให้กดไอคอนรูปตาในแผนผังของหน้านั้น</span></Callout>
      <div style={{ height: 14 }} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'why', label: 'ทำไม Compass ถึงแม่นยำ' }, { key: 'roles', label: 'Compass ตอบโจทย์กับใคร' }, { key: 'pdpa', label: 'ความปลอดภัยของข้อมูล' }]} />
      {tab === 'why' && (
        <div className="stack">
          <Card>
            <FRow label="หัวข้อ (บรรทัดที่ 1)" required><TextInput value={d.why.heading} onChange={(v) => D.set('why.heading', v)} maxLength={40} /></FRow>
            <FRow label="หัวข้อ (บรรทัดที่ 2)"><TextInput value={d.why.heading2} onChange={(v) => D.set('why.heading2', v)} maxLength={40} /></FRow>
            <FRow label="คำอธิบาย"><TextInput value={d.why.sub} onChange={(v) => D.set('why.sub', v)} maxLength={80} /></FRow>
          </Card>
          <SectionTitle title="การ์ดศาสตร์" desc="แสดงเป็นสไลด์เลื่อนได้ ถ้ามีมากกว่า 3 การ์ด" />
          <Repeater items={d.why.cards} onChange={(v) => D.set('why.cards', v)} max={8} min={1} showToggleKey="show" addLabel="เพิ่มการ์ด" title={(c) => c.title || 'การ์ดใหม่'} newItem={() => ({ icon: 'star', tag: '', title: '', desc: '', show: true })}
            render={(c, up) => (
              <div className="grid2">
                <Field label="ไอคอน" style={{ gridColumn: '1/-1' }}><IconPicker value={c.icon} onChange={(v) => up({ icon: v })} /></Field>
                <Field label="ป้ายเล็กด้านบน"><TextInput value={c.tag} onChange={(v) => up({ tag: v })} maxLength={30} /></Field>
                <Field label="หัวข้อการ์ด" required><TextInput value={c.title} onChange={(v) => up({ title: v })} maxLength={40} /></Field>
                <Field label="คำอธิบาย" required style={{ gridColumn: '1/-1' }}><TextArea value={c.desc} onChange={(v) => up({ desc: v })} maxLength={220} /></Field>
              </div>
            )} />
        </div>
      )}
      {tab === 'roles' && (
        <div className="stack">
          <Card><FRow label="หัวข้อ" required><TextInput value={d.roles.heading} onChange={(v) => D.set('roles.heading', v)} maxLength={50} /></FRow></Card>
          <SectionTitle title="กลุ่มผู้ใช้" desc="แสดงเป็นสไลด์ ผู้ใช้กดลูกศรซ้าย-ขวาเพื่อเปลี่ยนกลุ่ม" />
          <Repeater items={d.roles.items} onChange={(v) => D.set('roles.items', v)} max={6} min={1} showToggleKey="show" addLabel="เพิ่มกลุ่มผู้ใช้" title={(c) => c.title || 'กลุ่มใหม่'} newItem={() => ({ icon: 'school', title: '', image: null, show: true, benefits: [] })}
            render={(c, up) => (
              <div className="grid2">
                <div className="stack" style={{ gap: 10 }}>
                  <Field label="ชื่อกลุ่ม" required><TextInput value={c.title} onChange={(v) => up({ title: v })} maxLength={40} /></Field>
                  <Field label="ไอคอน"><IconPicker value={c.icon} onChange={(v) => up({ icon: v })} /></Field>
                  <Field label="ประโยชน์ที่ได้รับ" help="แนะนำ 6 ข้อ แสดงเป็น 2 คอลัมน์"><StrList items={c.benefits} onChange={(v) => up({ benefits: v })} max={8} addLabel="เพิ่มข้อ" /></Field>
                </div>
                <Field label="รูปภาพ" required help="แนะนำ 1200×420 px"><ImageInput value={c.image} onChange={(v) => up({ image: v })} ratio="1200/420" /></Field>
              </div>
            )} />
        </div>
      )}
      {tab === 'pdpa' && (
        <Card>
          <FRow label="หัวข้อ" required><TextInput value={d.pdpa.title} onChange={(v) => D.set('pdpa.title', v)} maxLength={100} /></FRow>
          <FRow label="ข้อความ" required><TextArea value={d.pdpa.text} onChange={(v) => D.set('pdpa.text', v)} rows={4} maxLength={400} /></FRow>
        </Card>
      )}
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { SharedBlocks };
