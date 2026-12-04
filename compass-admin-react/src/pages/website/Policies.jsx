import React, { useState } from 'react';
import { DataTable, RowActions } from '../../components/DataTable';
import { Icon } from '../../components/Icon';
import { RichText, Seg, TextInput, Toggle } from '../../components/inputs';
import { Card, FRow, Field, PageHeader, SaveBar, StatusBadge } from '../../components/layout';
import { fmtDate } from '../../lib/utils';
import { useDeleter, useItemDraft } from '../../store/navigation';
import { useStore } from '../../store/store';

/* ================= เงื่อนไขและนโยบาย ================= */
function Policies() {
  const { db } = useStore(); const [edit, setEdit] = useState(null);
  const del = useDeleter('policies', 'หน้าเว็บไซต์ › เงื่อนไขและนโยบาย');
  if (edit) return <PolicyEditor id={edit} onBack={() => setEdit(null)} onSaved={setEdit} />;
  return (
    <>
      <PageHeader title="เงื่อนไขและนโยบาย" desc="ข้อกำหนดการใช้งาน นโยบายความเป็นส่วนตัว คุกกี้ และการคืนเงิน" crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'เงื่อนไขและนโยบาย' }]}
        actions={<button className="btn primary" onClick={() => setEdit('new')}><Icon name="plus" size={16} />เพิ่มนโยบาย</button>} />
      <Card>
        <DataTable rows={db.policies} onRowClick={(r) => setEdit(r.id)} columns={[
          { key: 'title', label: 'ชื่อนโยบาย', render: (r) => <><b>{r.title}</b><div className="small muted">/policy/{r.slug}</div></> },
          { key: 'version', label: 'เวอร์ชัน', render: (r) => 'v' + r.version },
          { key: 'effective', label: 'มีผลตั้งแต่', render: (r) => fmtDate(r.effective) },
          { key: 'footer', label: 'แสดงใน Footer', render: (r) => (r.footer ? <Icon name="check" style={{ color: 'var(--success)' }} /> : '-') },
          { key: 'status', label: 'สถานะ', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'a', label: '', w: 90, render: (r) => <RowActions onEdit={() => setEdit(r.id)} onDelete={() => del(r)} /> },
        ]} />
      </Card>
    </>
  );
}
function PolicyEditor({ id, onBack, onSaved }) {
  const D = useItemDraft('policies', id, 'หน้าเว็บไซต์ › เงื่อนไขและนโยบาย', () => ({ title: '', slug: '', version: '1.0', effective: '', status: 'draft', footer: true, content: '' }));
  const d = D.draft; const { toast } = useStore();
  return (
    <>
      <PageHeader title={D.isNew ? 'เพิ่มนโยบาย' : d.title} crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'เงื่อนไขและนโยบาย', onClick: onBack }, { label: D.isNew ? 'เพิ่มใหม่' : 'แก้ไข' }]} />
      <div className="split">
        <Card>
          <FRow label="ชื่อนโยบาย" required><TextInput value={d.title} onChange={(v) => D.set('title', v)} maxLength={80} /></FRow>
          <FRow label="ลิงก์ของหน้า (slug)" required hint="ภาษาอังกฤษตัวเล็ก ใช้ - แทนช่องว่าง"><TextInput value={d.slug} onChange={(v) => D.set('slug', v.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} placeholder="privacy-policy" /></FRow>
          <FRow label="เนื้อหา" required><RichText value={d.content} onChange={(v) => D.set('content', v)} /></FRow>
        </Card>
        <div className="side-col">
          <Card title="การเผยแพร่" pad>
            <div className="stack" style={{ gap: 12 }}>
              <Seg value={d.status} onChange={(v) => D.set('status', v)} options={[['draft', 'ร่าง'], ['published', 'เผยแพร่']]} />
              <div className="grid2"><Field label="เวอร์ชัน"><TextInput value={d.version} onChange={(v) => D.set('version', v)} /></Field><Field label="มีผลตั้งแต่"><input type="date" className="input" value={d.effective} onChange={(e) => D.set('effective', e.target.value)} /></Field></div>
              <Toggle checked={d.footer} onChange={(v) => D.set('footer', v)} label="แสดงลิงก์ใน Footer" />
            </div>
          </Card>
        </div>
      </div>
      <SaveBar dirty={D.dirty} onDiscard={D.discard} onSave={() => { if (!d.title || !d.slug) return toast('กรอกชื่อนโยบายและ slug ก่อนบันทึก', 'err'); onSaved(D.save()); }} />
    </>
  );
}

export { Policies, PolicyEditor };
