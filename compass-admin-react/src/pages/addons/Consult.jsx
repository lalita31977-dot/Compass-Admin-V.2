import React, { useState } from 'react';
import { DataTable, RowActions } from '../../components/DataTable';
import { Icon } from '../../components/Icon';
import { Repeater } from '../../components/Repeater';
import { SeoEditor } from '../../components/SeoEditor';
import { Chips, ImageInput, Seg, TextArea, TextInput } from '../../components/inputs';
import { Card, FRow, Field, PageHeader, SaveBar, StatusBadge, Tabs } from '../../components/layout';
import { seo } from '../../data/seed';
import { fmtBaht, fmtNum } from '../../lib/utils';
import { useDeleter, useItemDraft } from '../../store/navigation';
import { useStore } from '../../store/store';

/* ================= Consult ================= */
function ConsultList() {
  const { db } = useStore(); const [edit, setEdit] = useState(null); const [q, setQ] = useState('');
  const del = useDeleter('consults', 'บริการเสริม › Consult', (x) => x.name);
  if (edit) return <ConsultEditor id={edit} onBack={() => setEdit(null)} onSaved={setEdit} />;
  const rows = db.consults.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Consult" desc="แพ็กเกจบริการปรึกษา แสดงเป็นการ์ดในแท็บ Consult ของหน้าบริการทั้งหมด เรียงตามลำดับในตารางนี้" crumbs={[{ label: 'บริการเสริม' }, { label: 'Consult' }]}
        actions={<button className="btn primary" onClick={() => setEdit('new')}><Icon name="plus" size={16} />เพิ่มแพ็กเกจ Consult</button>} />
      <Card>
        <div className="toolbar"><div className="grow"><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาชื่อแพ็กเกจ" /></div></div>
        <DataTable rows={rows} onRowClick={(r) => setEdit(r.id)} columns={[
          { key: 'name', label: 'ชื่อแพ็กเกจ', render: (r) => <><b>{r.name}</b><div className="small muted">{r.tagline}</div></> },
          { key: 'duration', label: 'ระยะเวลา', render: (r) => r.duration + ' นาที' },
          { key: 'formats', label: 'รูปแบบ', render: (r) => r.formats.join(', ') },
          { key: 'price', label: 'ราคา', num: true, render: (r) => fmtBaht(r.price) },
          { key: 'status', label: 'สถานะ', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'a', label: '', w: 90, render: (r) => <RowActions onEdit={() => setEdit(r.id)} onDelete={() => del(r)} /> },
        ]} empty={<><b>ยังไม่มีแพ็กเกจ Consult</b>กด “เพิ่มแพ็กเกจ Consult” เพื่อเริ่มต้น</>} />
      </Card>
    </>
  );
}
function ConsultEditor({ id, onBack, onSaved }) {
  const { toast } = useStore();
  const D = useItemDraft('consults', id, 'บริการเสริม › Consult', () => ({ name: '', label: '', tagline: '', price: '', image: null, duration: 60, formats: ['ออนไลน์'], status: 'draft', buyLabel: 'ซื้อคอร์สนี้', cardDesc: '', desc: '', suitable: '', benefits: [], seo: { title: '', description: '', ogImage: null } }), (x) => x.name);
  const d = D.draft; const [tab, setTab] = useState('main');
  return (
    <>
      <PageHeader title={D.isNew ? 'เพิ่มแพ็กเกจ Consult' : d.name} crumbs={[{ label: 'บริการเสริม' }, { label: 'Consult', onClick: onBack }, { label: D.isNew ? 'เพิ่มใหม่' : 'แก้ไข' }]} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'main', label: 'ข้อมูลหลัก' }, { key: 'card', label: 'การ์ดในหน้าบริการ' }, { key: 'benefits', label: `สิ่งที่จะได้รับ (${d.benefits.length})` }, { key: 'seo', label: 'SEO' }]} />
      {tab === 'card' && (
        <div className="split">
          <Card desc="การ์ดในแท็บ Consult ของหน้าบริการทั้งหมด">
            <FRow label="คำโปรยบนการ์ด" required hint="ข้อความสั้นใต้ชื่อแพ็กเกจ"><TextInput value={d.tagline} onChange={(v) => D.set('tagline', v)} placeholder="ปรึกษา รับฟัง เข้าใจ" maxLength={40} /></FRow>
            <FRow label="คำอธิบายบนการ์ด" required hint="ตัดที่ประมาณ 5 บรรทัด"><TextArea value={d.cardDesc} onChange={(v) => D.set('cardDesc', v)} rows={4} maxLength={260} /></FRow>
          </Card>
          <div className="side-col">
            <Card title="ตัวอย่างการ์ด" pad>
              <div className="pv-card" style={{ padding: 14 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ color: '#E14724', fontSize: 16 }}>{d.price === '' ? '–' : fmtNum(d.price) + ' บาท'}</b></div>
                <h5 style={{ margin: '8px 0 2px' }}>{d.name || 'ชื่อแพ็กเกจ'}</h5>
                <div className="small" style={{ color: '#2E9E55', marginBottom: 6 }}>{d.tagline || 'คำโปรย'}</div>
                <p style={{ WebkitLineClamp: 5 }}>{d.cardDesc}</p>
                <span className="btn primary sm" style={{ width: '100%' }}>ดูข้อมูล</span>
              </div>
            </Card>
          </div>
        </div>
      )}
      {tab === 'main' && (
        <div className="split">
          <Card>
            <FRow label="ชื่อแพ็กเกจ" required><TextInput value={d.name} onChange={(v) => D.set('name', v)} maxLength={50} /></FRow>
            <FRow label="ชื่อบนหน้ารายละเอียด" hint="ป้ายด้านบนหน้ารายละเอียด เช่น Consult (30 นาที) ถ้าว่างจะใช้ชื่อแพ็กเกจ"><TextInput value={d.label} onChange={(v) => D.set('label', v)} placeholder={d.name} maxLength={50} /></FRow>
            <FRow label="ราคา (บาท)" required><TextInput type="number" min={0} value={d.price} onChange={(v) => D.set('price', v)} /></FRow>
            <FRow label="ระยะเวลาปรึกษา (นาที)"><TextInput type="number" min={15} step={15} value={d.duration} onChange={(v) => D.set('duration', v)} /></FRow>
            <FRow label="รูปแบบการปรึกษา" hint="ใช้ตอนนัดหมายหลังซื้อ"><Chips value={d.formats} onChange={(v) => D.set('formats', v)} options={['ออนไลน์', 'ที่สาขา']} /></FRow>
            <FRow label="คำอธิบาย" required><TextArea value={d.desc} onChange={(v) => D.set('desc', v)} rows={4} maxLength={400} /></FRow>
            <FRow label="เหมาะสำหรับ" hint="แสดงเป็นข้อความเน้นสีแดงใต้คำอธิบาย"><TextArea value={d.suitable} onChange={(v) => D.set('suitable', v)} rows={3} maxLength={300} /></FRow>
            <FRow label="ชื่อปุ่มซื้อ"><TextInput value={d.buyLabel} onChange={(v) => D.set('buyLabel', v)} maxLength={20} /></FRow>
          </Card>
          <div className="side-col">
            <Card title="สถานะ" pad><Seg value={d.status} onChange={(v) => D.set('status', v)} options={[['draft', 'ร่าง'], ['published', 'เปิดขาย']]} /></Card>
            <Card title="รูปแพ็กเกจ" pad><ImageInput value={d.image} onChange={(v) => D.set('image', v)} ratio="1/1" hint="600×600 px" /></Card>
          </div>
        </div>
      )}
      {tab === 'benefits' && (
        <Repeater items={d.benefits} onChange={(v) => D.set('benefits', v)} numbered max={10} addLabel="เพิ่มหัวข้อ" title={(t) => t.title || 'หัวข้อใหม่'} newItem={() => ({ title: '', desc: '' })}
          render={(t, up) => (<div className="stack" style={{ gap: 10 }}><Field label="หัวข้อ" required><TextInput value={t.title} onChange={(v) => up({ title: v })} maxLength={60} /></Field><Field label="คำอธิบาย"><TextArea value={t.desc} onChange={(v) => up({ desc: v })} rows={2} maxLength={250} /></Field></div>)} />
      )}
      {tab === 'seo' && <SeoEditor value={d.seo} onChange={(v) => D.set('seo', v)} fallbackTitle={d.name} path="/services/consult" />}
      <SaveBar dirty={D.dirty} onDiscard={D.discard} onSave={() => { if (!d.name || d.price === '') return toast('กรอกชื่อแพ็กเกจและราคาก่อนบันทึก', 'err'); onSaved(D.save()); }} />
    </>
  );
}

export { ConsultEditor, ConsultList };
