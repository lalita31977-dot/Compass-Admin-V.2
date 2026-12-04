import React, { useState } from 'react';
import { DataTable, RowActions } from '../components/DataTable';
import { Icon } from '../components/Icon';
import { ImageInput, Seg, Select, TagInput, TextInput, Toggle } from '../components/inputs';
import { Card, FRow, Field, PageHeader, SaveBar, StatusBadge } from '../components/layout';
import { DAYS, DAYS_S, cx, hoursSummary, move, uid } from '../lib/utils';
import { useDeleter, useItemDraft } from '../store/navigation';
import { useStore } from '../store/store';

/* ================= สาขา ================= */
function Branches() {
  const { db, mutate } = useStore(); const [edit, setEdit] = useState(null);
  const [q, setQ] = useState(''); const [st, setSt] = useState('');
  const del = useDeleter('branches', 'นัดหมายและสาขา › สาขา', (x) => x.name);
  if (edit) return <BranchEditor id={edit} onBack={() => setEdit(null)} onSaved={setEdit} />;
  const rows = db.branches.filter((b) => (!st || b.status === st) && (!q || (b.name + b.address + b.province + b.district).includes(q)));
  const moveRow = (id, dir) => mutate((d) => { const i = d.branches.findIndex((x) => x.id === id); const j = i + dir; if (j < 0 || j >= d.branches.length) return d; return { ...d, branches: move(d.branches, i, j) }; }, 'นัดหมายและสาขา › สาขา', 'เปลี่ยนลำดับสาขา');
  return (
    <>
      <PageHeader title="สาขา" desc="ข้อมูลสาขาใช้ร่วมกันทั้งหน้าติดต่อเรา การนัดหมาย และตัวกรอง Dashboard · หน้าติดต่อเราแสดงเป็นแท็บตามลำดับในตารางนี้" crumbs={[{ label: 'นัดหมายและสาขา' }, { label: 'สาขา' }]}
        actions={<button className="btn primary" onClick={() => setEdit('new')}><Icon name="plus" size={16} />เพิ่มสาขา</button>} />
      <Card>
        <div className="toolbar">
          <div className="grow"><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาชื่อสาขา หรือที่อยู่" /></div>
          <Select value={st} onChange={setSt} placeholder="สถานะทั้งหมด" options={[['active', 'เปิดใช้งาน'], ['inactive', 'ปิดใช้งาน']]} style={{ width: 160 }} />
        </div>
        <DataTable rows={rows} onRowClick={(r) => setEdit(r.id)} columns={[
          { key: 'order', label: 'ลำดับ', w: 90, render: (r) => { const i = db.branches.indexOf(r); return <div className="row" style={{ gap: 2, flexWrap: 'nowrap' }} onClick={(e) => e.stopPropagation()}><span className="rep-num">{i + 1}</span><button className="btn icon sm ghost" aria-label="เลื่อนขึ้น" disabled={i === 0} onClick={() => moveRow(r.id, -1)}><Icon name="up" size={14} /></button><button className="btn icon sm ghost" aria-label="เลื่อนลง" disabled={i === db.branches.length - 1} onClick={() => moveRow(r.id, 1)}><Icon name="down" size={14} /></button></div>; } },
          { key: 'name', label: 'ชื่อสาขา', render: (r) => <><b>{r.name}</b>{r.isHQ && <div><span className="badge pri">สำนักงานใหญ่</span></div>}</> },
          { key: 'address', label: 'ที่อยู่', render: (r) => <span className="small">{[r.address, r.subdistrict, r.district, r.province, r.zipcode].filter(Boolean).join(' ')}</span> },
          { key: 'phone', label: 'เบอร์โทร' },
          { key: 'hours', label: 'วันเวลาทำการ', render: (r) => <span className="small">{hoursSummary(r.hours).map((h) => <div key={h}>{h}</div>)}</span> },
          { key: 'status', label: 'สถานะ', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'a', label: '', w: 90, render: (r) => <RowActions onEdit={() => setEdit(r.id)} onDelete={() => del(r)} /> },
        ]} />
      </Card>
    </>
  );
}
const PROVINCES = ['กรุงเทพมหานคร', 'เชียงใหม่', 'ขอนแก่น', 'ชลบุรี', 'นนทบุรี', 'ปทุมธานี', 'ภูเก็ต', 'สงขลา', 'นครราชสีมา'];
function HoursEditor({ value: h, onChange }) {
  const usedDays = (exceptId) => h.sets.filter((s) => s.id !== exceptId).flatMap((s) => s.days);
  const setSet = (id, patch) => onChange({ ...h, sets: h.sets.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  const ranges = (rs, upd) => (
    <div className="stack" style={{ gap: 8 }}>
      {rs.map((r, i) => (
        <div key={i} className="inline-input">
          <input type="time" className="input" style={{ maxWidth: 140 }} value={r[0]} onChange={(e) => upd(rs.map((x, j) => (j === i ? [e.target.value, x[1]] : x)))} />
          <span className="muted">ถึง</span>
          <input type="time" className="input" style={{ maxWidth: 140 }} value={r[1]} onChange={(e) => upd(rs.map((x, j) => (j === i ? [x[0], e.target.value] : x)))} />
          {rs.length > 1 && <button className="btn icon sm ghost" aria-label="ลบช่วงเวลา" onClick={() => upd(rs.filter((_, j) => j !== i))} style={{ color: 'var(--danger)' }}><Icon name="trash" size={15} /></button>}
        </div>
      ))}
      <button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => upd([...rs, ['13:00', '18:00']])}><Icon name="plus" size={15} />เพิ่มช่วงเวลา (เช่น พักเที่ยง)</button>
    </div>
  );
  return (
    <div className="stack">
      <Seg value={h.mode} onChange={(v) => onChange({ ...h, mode: v })} options={[['custom', 'เลือกวันเอง'], ['everyday', 'เปิดทุกวัน']]} />
      {h.mode === 'everyday' ? ranges(h.everyday, (v) => onChange({ ...h, everyday: v })) : (
        <>
          {h.sets.map((s) => (
            <div key={s.id} className="card" style={{ padding: 14 }}>
              <div className="row" style={{ marginBottom: 10 }}><b style={{ flex: 1 }}>เลือกวันทำการ</b><button className="link-btn" style={{ color: 'var(--danger)' }} onClick={() => onChange({ ...h, sets: h.sets.filter((x) => x.id !== s.id) })}>ลบชุดนี้</button></div>
              <div className="row" style={{ gap: 6, marginBottom: 12 }}>
                {DAYS_S.map((dn, i) => { const taken = usedDays(s.id).includes(i); const on = s.days.includes(i); return <button key={i} className={cx('day-chip', on && 'on')} disabled={taken} title={taken ? 'วันนี้อยู่ในชุดอื่นแล้ว' : DAYS[i]} aria-pressed={on} onClick={() => setSet(s.id, { days: on ? s.days.filter((x) => x !== i) : [...s.days, i] })}>{dn}</button>; })}
              </div>
              <b className="small">กำหนดเวลา</b>
              <div style={{ marginTop: 6 }}>{ranges(s.ranges, (v) => setSet(s.id, { ranges: v }))}</div>
            </div>
          ))}
          {usedDays().length < 7 && <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => onChange({ ...h, sets: [...h.sets, { id: uid(), days: [], ranges: [['09:00', '18:00']] }] })}><Icon name="plus" size={16} />เพิ่มวันและเวลา</button>}
        </>
      )}
      <div className="callout info"><Icon name="clock" size={16} /><div className="ct">แสดงบนหน้าเว็บว่า: {hoursSummary(h).join(' · ') || '–'}</div></div>
    </div>
  );
}
function BranchEditor({ id, onBack, onSaved }) {
  const { toast, mutate } = useStore();
  const D = useItemDraft('branches', id, 'นัดหมายและสาขา › สาขา', () => ({ name: '', isHQ: false, photo: null, address: '', province: '', district: '', subdistrict: '', zipcode: '', hours: { mode: 'custom', everyday: [['09:00', '18:00']], sets: [{ id: uid(), days: [0, 1, 2, 3, 4], ranges: [['09:00', '18:00']] }] }, phone: '', mapUrl: '', nearby: [], status: 'active' }), (x) => x.name);
  const d = D.draft;
  const validate = () => {
    if (!d.name) return 'กรอกชื่อสาขา';
    if (!d.address || !d.province || !d.district || !d.subdistrict) return 'กรอกที่อยู่ให้ครบ';
    if (!/^\d{5}$/.test(d.zipcode)) return 'รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก';
    if (d.mapUrl && !/google\.[a-z.]+\/maps|<iframe|maps\.app\.goo\.gl/.test(d.mapUrl)) return 'ลิงก์แผนที่ต้องมาจาก Google Maps';
    return null;
  };
  return (
    <>
      <PageHeader title={D.isNew ? 'เพิ่มสาขา' : 'แก้ไขสาขา'} desc={D.isNew ? '' : d.name} crumbs={[{ label: 'นัดหมายและสาขา' }, { label: 'สาขา', onClick: onBack }, { label: D.isNew ? 'เพิ่มใหม่' : 'แก้ไข' }]} />
      <div className="split">
        <div className="stack">
          <Card title="ที่อยู่" desc="รายละเอียดที่อยู่ของสาขา">
            <FRow label="ชื่อสาขา" required><TextInput value={d.name} onChange={(v) => D.set('name', v)} placeholder="กรอกชื่อสาขา" maxLength={60} /></FRow>
            <FRow label="เลขที่ / อาคาร / ชั้น" required><TextInput value={d.address} onChange={(v) => D.set('address', v)} placeholder="กรอกเลขที่/อาคาร/ชั้น" /></FRow>
            <FRow label="จังหวัด / อำเภอ / ตำบล" required>
              <div className="grid2">
                <Field label="จังหวัด" required><Select value={d.province} onChange={(v) => D.set('province', v)} placeholder="เลือกจังหวัด" options={PROVINCES} /></Field>
                <Field label="เขต/อำเภอ" required><TextInput value={d.district} onChange={(v) => D.set('district', v)} placeholder="เลือกเขต/อำเภอ" /></Field>
                <Field label="แขวง/ตำบล" required><TextInput value={d.subdistrict} onChange={(v) => D.set('subdistrict', v)} placeholder="เลือกแขวง/ตำบล" /></Field>
                <Field label="รหัสไปรษณีย์" required><TextInput value={d.zipcode} onChange={(v) => D.set('zipcode', v.replace(/\D/g, '').slice(0, 5))} placeholder="กรอกรหัสไปรษณีย์" inputMode="numeric" /></Field>
              </div>
              <div className="help">ระบบจริงควรเลือกแบบเชื่อมกัน จังหวัด → อำเภอ → ตำบล และเติมรหัสไปรษณีย์ให้อัตโนมัติ</div>
            </FRow>
          </Card>
          <Card title="วันเวลาทำการ" desc="รายละเอียดวันและเวลาทำการของสาขา"><div className="card-pad"><HoursEditor value={d.hours} onChange={(v) => D.set('hours', v)} /></div></Card>
          <Card title="ช่องทางติดต่อและแผนที่">
            <FRow label="เบอร์โทรศัพท์" hint="เบอร์สำหรับติดต่อสาขา"><TextInput value={d.phone} onChange={(v) => D.set('phone', v)} placeholder="กรอกเบอร์โทรศัพท์" icon="phone" /></FRow>
            <FRow label="แผนที่" hint="วางลิงก์ หรือโค้ด iframe แบบฝังจาก Google Maps ระบบจะแสดงตัวอย่างให้อัตโนมัติ">
              <TextInput value={d.mapUrl} onChange={(v) => D.set('mapUrl', v)} placeholder="กรอกลิงก์ Google Maps" icon="mappin" />
              <div className="help">แนะนำให้คัดลอกลิงก์เต็มจาก address bar ของ Google Maps (ลิงก์ย่อ maps.app.goo.gl อาจแสดงตัวอย่างไม่ได้)</div>
              {d.mapUrl && <div className="img-in" style={{ minHeight: 140 }}><Icon name="mappin" size={24} /><span className="small">ตัวอย่างแผนที่จะแสดงตรงนี้</span></div>}
            </FRow>
            <FRow label="สถานที่ใกล้เคียง" hint="ใช้ตอนนัดหมาย ดีไซน์หน้าติดต่อเราใหม่ไม่ได้แสดงส่วนนี้ · พิมพ์แล้วกด Enter"><TagInput value={d.nearby} onChange={(v) => D.set('nearby', v)} placeholder="กรอกสถานที่ใกล้เคียง" /></FRow>
          </Card>
        </div>
        <div className="side-col">
          <Card title="สถานะ" pad>
            <div className="stack" style={{ gap: 12 }}>
              <div><Toggle checked={d.status === 'active'} onChange={(v) => D.set('status', v ? 'active' : 'inactive')} label="เปิดใช้งาน" /><div className="help" style={{ marginTop: 6 }}>ปิดใช้งาน: ไม่แสดงบนหน้าเว็บ และเลือกตอนนัดหมายไม่ได้</div></div>
              <div><Toggle checked={d.isHQ} onChange={(v) => D.set('isHQ', v)} label="สำนักงานใหญ่" /><div className="help" style={{ marginTop: 6 }}>ต่อท้ายชื่อแท็บว่า “(สำนักงานใหญ่)” และเปิดเป็นแท็บแรก มีได้สาขาเดียว</div></div>
            </div>
          </Card>
          <Card title="รูปสาขา" desc="แสดงด้านบนที่อยู่ในหน้าติดต่อเรา" pad><ImageInput value={d.photo} onChange={(v) => D.set('photo', v)} ratio="4/3" hint="แนะนำ 800×600 px" /></Card>
        </div>
      </div>
      <SaveBar dirty={D.dirty} onDiscard={D.discard} onSave={() => { const e = validate(); if (e) return toast(e, 'err'); const nid = D.save(); if (d.isHQ) mutate((x) => ({ ...x, branches: x.branches.map((b) => (b.id === nid ? b : { ...b, isHQ: false })) })); onSaved(nid); }} />
    </>
  );
}

export { BranchEditor, Branches, HoursEditor, PROVINCES };
