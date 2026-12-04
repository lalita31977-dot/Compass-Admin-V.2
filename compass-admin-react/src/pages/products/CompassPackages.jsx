import React, { useState } from 'react';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { SectionTitle } from '../../components/PageBuilder';
import { Repeater, StrList } from '../../components/Repeater';
import { SeoEditor } from '../../components/SeoEditor';
import { ImageInput, TextArea, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar, StatusBadge, Tabs } from '../../components/layout';
import { fmtBaht } from '../../lib/utils';
import { useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= แพ็กเกจ Compass ================= */
function ProductCompass() {
  const { db } = useStore(); const [edit, setEdit] = useState(null);
  if (edit) return <LevelEditor idx={db.levels.findIndex((l) => l.id === edit)} onBack={() => setEdit(null)} />;
  return (
    <>
      <PageHeader title="แพ็กเกจ Compass" desc="ข้อมูล 4 Level ที่ใช้ในเข็มทิศหน้า Home หน้ารายละเอียดแพ็กเกจ ตารางเปรียบเทียบ และเครื่องคำนวณอัปเกรด" crumbs={[{ label: 'จัดการสินค้าและบริการ' }, { label: 'แพ็กเกจ Compass' }]} actions={<HistoryButton filter="สินค้า › แพ็กเกจ Compass" />} />
      <Callout kind="lock">จำนวน Level ล็อกไว้ที่ 4 ตามกราฟิกเข็มทิศและแท็บบนหน้าแพ็กเกจ แก้ไขได้ทุกข้อมูลภายใน และปิดการขายชั่วคราวได้</Callout>
      <div style={{ height: 16 }} />
      <div className="grid4">
        {db.levels.map((l) => (
          <button key={l.id} className="lvl-card" onClick={() => setEdit(l.id)}>
            <div className="row" style={{ gap: 6 }}><span className="lv">LEVEL {l.id}</span>{l.recommended && <span className="badge brand">แนะนำ</span>}</div>
            <h4>{l.code}</h4>
            <div className="small muted">{l.short}</div>
            <div className="pr">{fmtBaht(l.price)}</div>
            <div className="small muted">{l.topics.length} หัวข้อรายงาน · {l.highlights.length} จุดเด่น</div>
            <div className="row" style={{ justifyContent: 'space-between' }}><StatusBadge status={l.onSale ? 'active' : 'inactive'} /><span className="link-btn"><Icon name="edit" size={15} />แก้ไข</span></div>
          </button>
        ))}
      </div>
    </>
  );
}
function LevelEditor({ idx, onBack }) {
  const D = useDraft(`levels.${idx}`, 'สินค้า › แพ็กเกจ Compass');
  const d = D.draft; const [tab, setTab] = useState('main'); const go = useNav();
  return (
    <>
      <PageHeader title={d.name} desc={`LEVEL ${d.id} · ${d.short}`} crumbs={[{ label: 'จัดการสินค้าและบริการ' }, { label: 'แพ็กเกจ Compass', onClick: onBack }, { label: d.code }]} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'main', label: 'ข้อมูลหลัก' }, { key: 'card', label: 'การ์ดแพ็กเกจ' }, { key: 'topics', label: `หัวข้อในรายงาน (${d.topics.length})` }, { key: 'seo', label: 'SEO' }]} />
      {tab === 'main' && (
        <div className="split">
          <Card>
            <FRow label="ชื่อ Level (สั้น)" required hint="ใช้ในแท็บ เข็มทิศ และตารางเปรียบเทียบ"><TextInput value={d.code} onChange={(v) => D.set('code', v)} maxLength={20} /></FRow>
            <FRow label="ชื่อแพ็กเกจเต็ม" required><TextInput value={d.name} onChange={(v) => D.set('name', v)} maxLength={40} /></FRow>
            <FRow label="คำโปรย" hint="แสดงข้างป้าย LEVEL"><TextInput value={d.short} onChange={(v) => D.set('short', v)} maxLength={50} /></FRow>
            <FRow label="ราคา (บาท)" required hint="ใช้ในทุกจุดที่แสดงราคา รวมถึงเครื่องคำนวณอัปเกรด"><TextInput type="number" min={0} value={d.price} onChange={(v) => D.set('price', v)} /></FRow>
            <FRow label="คำอธิบายแพ็กเกจ" required hint="แสดงบนหน้ารายละเอียดแพ็กเกจ"><TextArea value={d.desc} onChange={(v) => D.set('desc', v)} rows={4} maxLength={400} /></FRow>
            <FRow label="ชื่อปุ่มซื้อ"><TextInput value={d.buyLabel} onChange={(v) => D.set('buyLabel', v)} maxLength={20} /></FRow>
          </Card>
          <div className="side-col">
            <Card title="สถานะการขาย" pad>
              <div className="stack" style={{ gap: 12 }}>
                <Toggle checked={d.onSale} onChange={(v) => D.set('onSale', v)} label="เปิดขาย" />
                {!d.onSale && <div className="help">หน้าเว็บจะแสดงแพ็กเกจแต่ปิดปุ่มซื้อ</div>}
                <Toggle checked={d.recommended} onChange={(v) => D.set('recommended', v)} label="ติดป้าย “แนะนำ” บนแท็บ" />
              </div>
            </Card>
            <Card title="รูปแพ็กเกจ" pad><ImageInput value={d.image} onChange={(v) => D.set('image', v)} ratio="1/1" hint="600×600 px พื้นใส" /></Card>
          </div>
        </div>
      )}
      {tab === 'card' && (
        <Card desc="การ์ดเดียวกันนี้ใช้ทั้งข้างเข็มทิศบนหน้า Home และในแท็บ Compass ของหน้าบริการทั้งหมด">
          <FRow label="ข้อความบนเข็มทิศ" hint="แสดงใต้ชื่อ Level บนหน้าปัด"><TextInput value={d.dialLabel} onChange={(v) => D.set('dialLabel', v)} maxLength={25} /></FRow>
          <FRow label="ชื่อปุ่มบนการ์ด" hint="หน้า Home ใช้ปุ่มซื้อ ส่วนหน้าบริการทั้งหมดใช้ปุ่มนี้ไปหน้ารายละเอียด"><TextInput value={d.cardBtn} onChange={(v) => D.set('cardBtn', v)} maxLength={20} /></FRow>
          <FRow label="คำอธิบายสั้น" required><TextArea value={d.cardDesc} onChange={(v) => D.set('cardDesc', v)} rows={3} maxLength={160} /></FRow>
          <FRow label="จุดเด่น" hint="แสดงเป็นรายการติ๊กถูก แนะนำ 3–4 ข้อ"><StrList items={d.highlights} onChange={(v) => D.set('highlights', v)} max={5} addLabel="เพิ่มจุดเด่น" /></FRow>
        </Card>
      )}
      {tab === 'topics' && (
        <>
          <SectionTitle title="หัวข้อในรายงาน" desc="แสดงเป็นรายการลำดับเลขบนหน้ารายละเอียดแพ็กเกจ" />
          <div style={{ height: 10 }} />
          <Repeater items={d.topics} onChange={(v) => D.set('topics', v)} numbered max={16} addLabel="เพิ่มหัวข้อ" title={(t) => t.title || 'หัวข้อใหม่'} newItem={() => ({ title: '', desc: '' })}
            render={(t, up) => (<div className="stack" style={{ gap: 10 }}><Field label="หัวข้อ" required><TextInput value={t.title} onChange={(v) => up({ title: v })} maxLength={60} /></Field><Field label="คำอธิบาย"><TextArea value={t.desc} onChange={(v) => up({ desc: v })} rows={2} maxLength={160} /></Field></div>)} />
        </>
      )}
      {tab === 'seo' && <SeoEditor value={d.seo} onChange={(v) => D.set('seo', v)} fallbackTitle={d.name} path={`/services/compass/${d.code.toLowerCase()}`} />}
      <SaveBar dirty={D.dirty} onSave={() => D.save(`แก้ไข “${d.name}”`)} onDiscard={D.discard} extra={<button className="btn ghost" onClick={() => go('compare-table')}>ตารางเปรียบเทียบ</button>} />
    </>
  );
}

export { LevelEditor, ProductCompass };
