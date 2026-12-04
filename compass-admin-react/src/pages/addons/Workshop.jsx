import React, { useState } from 'react';
import { DataTable, RowActions } from '../../components/DataTable';
import { Icon } from '../../components/Icon';
import { Repeater } from '../../components/Repeater';
import { SeoEditor } from '../../components/SeoEditor';
import { Chips, ImageInput, RichText, Seg, Select, TagInput, TextArea, TextInput, Toggle } from '../../components/inputs';
import { Card, FRow, Field, PageHeader, SaveBar, StatusBadge, Tabs } from '../../components/layout';
import { seo } from '../../data/seed';
import { cx, daysLeft, fmtBaht, fmtShortDate, uid } from '../../lib/utils';
import { PROVINCES } from '../Branches';
import { useDeleter, useItemDraft, useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= Workshop ================= */
const wsBadge = (w) => {
  const n = daysLeft(w.closeDate);
  if (n == null) return null;
  if (w.seats && w.seatsTaken >= w.seats) return ['bad', 'เต็มแล้ว'];
  if (n < 0) return ['off', 'ปิดรับสมัครแล้ว'];
  if (n === 0) return ['bad', 'รับสมัครวันสุดท้าย'];
  if (n <= 3) return ['warn', `เหลือ ${n} วัน`];
  return ['ok', 'เปิดรับสมัคร'];
};
function WorkshopList() {
  const { db } = useStore(); const [edit, setEdit] = useState(null);
  const [q, setQ] = useState(''); const [fac, setFac] = useState(''); const [st, setSt] = useState('');
  const del = useDeleter('workshops', 'บริการเสริม › Workshop');
  if (edit) return <WorkshopEditor id={edit} onBack={() => setEdit(null)} onSaved={setEdit} />;
  const rows = db.workshops.filter((w) => (!q || w.title.toLowerCase().includes(q.toLowerCase())) && (!fac || w.faculty === fac) && (!st || w.status === st));
  return (
    <>
      <PageHeader title="Workshop" desc="ค่ายวิชาการและเวิร์กช็อป ขายผ่านเว็บหรือลิงก์ไปสมัครภายนอกได้" crumbs={[{ label: 'บริการเสริม' }, { label: 'Workshop' }]}
        actions={<button className="btn primary" onClick={() => setEdit('new')}><Icon name="plus" size={16} />เพิ่ม Workshop</button>} />
      <Card>
        <div className="toolbar">
          <div className="grow"><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาชื่อกิจกรรม" /></div>
          <Select value={fac} onChange={setFac} placeholder="คณะทั้งหมด" options={db.workshopOptions.faculties} style={{ width: 180 }} />
          <Select value={st} onChange={setSt} placeholder="สถานะทั้งหมด" options={[['published', 'เผยแพร่'], ['draft', 'ร่าง']]} style={{ width: 150 }} />
        </div>
        <DataTable rows={rows} onRowClick={(r) => setEdit(r.id)} columns={[
          { key: 'title', label: 'ชื่อกิจกรรม', render: (r) => <><b>{r.title}</b><div className="small muted">#{r.faculty} · {r.format} · {r.gradeLabel || r.grades.join(', ')}{r.province ? ' · ' + r.province : ''}</div></> },
          { key: 'event', label: 'วันจัดกิจกรรม', render: (r) => fmtShortDate(r.eventStart) + (r.eventEnd && r.eventEnd !== r.eventStart ? ' – ' + fmtShortDate(r.eventEnd) : '') },
          { key: 'close', label: 'ปิดรับสมัคร', render: (r) => { const b = wsBadge(r); return <>{fmtShortDate(r.closeDate)}{b && <div><span className={cx('badge', b[0])}>{b[1]}</span></div>}</>; } },
          { key: 'seats', label: 'ที่นั่ง', render: (r) => (r.saleMode === 'external' ? <span className="small muted">สมัครภายนอก</span> : `${r.seatsTaken}/${r.seats}`) },
          { key: 'price', label: 'ราคา', num: true, render: (r) => (Number(r.price) === 0 ? 'ฟรี' : fmtBaht(r.price)) },
          { key: 'status', label: 'สถานะ', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'a', label: '', w: 90, render: (r) => <RowActions onEdit={() => setEdit(r.id)} onDelete={() => del(r)} /> },
        ]} empty={<><b>ยังไม่มี Workshop</b>กด “เพิ่ม Workshop” เพื่อสร้างกิจกรรมแรก</>} />
      </Card>
    </>
  );
}
function WorkshopEditor({ id, onBack, onSaved }) {
  const { db, toast } = useStore(); const go = useNav(); const O = db.workshopOptions;
  const D = useItemDraft('workshops', id, 'บริการเสริม › Workshop', () => ({ title: '', cover: null, gallery: [], faculty: '', grades: [], gradeLabel: '', format: O.formats[0], price: 0, province: '', shortDesc: '', organizer: '', eventStart: '', eventEnd: '', location: '', seats: 50, seatsTaken: 0, saleMode: 'web', externalUrl: '', openDate: '', closeDate: '', announceShow: false, announceDate: '', extraDates: [], status: 'draft', buyLabel: 'ซื้อเวิร์กช็อปนี้', about: '', seo: { title: '', description: '', ogImage: null } }));
  const d = D.draft; const [tab, setTab] = useState('main'); const b = wsBadge(d);
  const validate = () => {
    if (!d.title) return 'กรอกชื่อกิจกรรม';
    if (!d.faculty) return 'เลือกหมวดคณะ';
    if (!d.grades.length) return 'เลือกระดับชั้นที่รับอย่างน้อย 1 ระดับ';
    if (d.format !== 'ออนไลน์' && !d.province) return 'เลือกจังหวัดที่จัดกิจกรรม';
    if (!d.eventStart) return 'กรอกวันจัดกิจกรรม';
    if (!d.closeDate) return 'กรอกวันปิดรับสมัคร';
    if (d.saleMode === 'external' && !/^https?:\/\//.test(d.externalUrl)) return 'กรอกลิงก์สมัครภายนอกให้ถูกต้อง (ขึ้นต้นด้วย https://)';
    if (d.openDate && d.closeDate && d.openDate > d.closeDate) return 'วันปิดรับสมัครต้องอยู่หลังวันเปิดรับสมัคร';
    return null;
  };
  return (
    <>
      <PageHeader title={D.isNew ? 'เพิ่ม Workshop' : d.title} crumbs={[{ label: 'บริการเสริม' }, { label: 'Workshop', onClick: onBack }, { label: D.isNew ? 'เพิ่มใหม่' : 'แก้ไข' }]} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'main', label: 'ข้อมูลกิจกรรม' }, { key: 'dates', label: 'การรับสมัครและกำหนดการ' }, { key: 'about', label: 'รายละเอียด' }, { key: 'seo', label: 'SEO' }]} />
      <div className="split">
        <div className="stack">
          {tab === 'main' && (
            <Card>
              <FRow label="ชื่อกิจกรรม" required><TextInput value={d.title} onChange={(v) => D.set('title', v)} maxLength={100} /></FRow>
              <FRow label="คำอธิบายสั้น" hint="แสดงบนการ์ดในหน้ารายการ"><TextArea value={d.shortDesc} onChange={(v) => D.set('shortDesc', v)} rows={2} maxLength={150} /></FRow>
              <FRow label="ผู้จัด"><TextInput value={d.organizer} onChange={(v) => D.set('organizer', v)} placeholder="เช่น คณะวิศวกรรมศาสตร์ มหาวิทยาลัยมหิดล" maxLength={80} /></FRow>
              <FRow label="หมวดคณะ" required hint="ใช้เป็นแท็กบนการ์ดและตัวกรอง"><Chips single value={d.faculty} onChange={(v) => D.set('faculty', v)} options={O.faculties} /><button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => go('workshop-options')}>จัดการตัวเลือก</button></FRow>
              <FRow label="ระดับชั้นที่รับ" required hint="ใช้กับตัวกรองระดับชั้น เลือกได้หลายช่วง">
                <Chips value={d.grades} onChange={(v) => D.set('grades', v)} options={O.grades} />
                <Field label="ข้อความที่แสดงบนการ์ด" help="เช่น ม.4-6 · ถ้าว่างจะใช้ชื่อช่วงชั้นที่เลือก"><TextInput value={d.gradeLabel} onChange={(v) => D.set('gradeLabel', v)} placeholder="ม.4-6" maxLength={30} /></Field>
              </FRow>
              <FRow label="รูปแบบ"><Chips single value={d.format} onChange={(v) => D.set('format', v)} options={O.formats} /></FRow>
              <FRow label="สถานที่จัด" required hint="จังหวัดใช้กับตัวกรอง “สถานที่” บนหน้ารายการ">
                <div className="grid2">
                  <Field label="จังหวัด" required={d.format !== 'ออนไลน์'}><Select value={d.province} onChange={(v) => D.set('province', v)} placeholder={d.format === 'ออนไลน์' ? 'ไม่ระบุ (ออนไลน์)' : 'เลือกจังหวัด'} options={PROVINCES} /></Field>
                  <Field label="ชื่อสถานที่"><TextInput value={d.location} onChange={(v) => D.set('location', v)} placeholder={d.format === 'ออนไลน์' ? 'เช่น Zoom' : 'ชื่ออาคาร / สถานที่'} icon="mappin" /></Field>
                </div>
              </FRow>
              <FRow label="ค่าใช้จ่าย (บาท)" hint="ใส่ 0 = ฟรี"><TextInput type="number" min={0} value={d.price} onChange={(v) => D.set('price', v)} /></FRow>
            </Card>
          )}
          {tab === 'dates' && (
            <>
              <Card title="ช่องทางการสมัคร">
                <FRow label="วิธีสมัคร"><Seg value={d.saleMode} onChange={(v) => D.set('saleMode', v)} options={[['web', 'ซื้อผ่านเว็บ'], ['external', 'ลิงก์ไปสมัครภายนอก']]} /></FRow>
                {d.saleMode === 'external' ? (
                  <FRow label="ลิงก์สมัคร" required hint="ปุ่มบนหน้าเว็บจะเปิดลิงก์นี้ในแท็บใหม่"><TextInput value={d.externalUrl} onChange={(v) => D.set('externalUrl', v)} placeholder="https://" icon="link" /></FRow>
                ) : (
                  <FRow label="จำนวนที่นั่ง" required hint="เมื่อชำระเงินครบตามจำนวน ระบบจะปิดรับสมัครทันที">
                    <TextInput type="number" min={1} value={d.seats} onChange={(v) => D.set('seats', v)} />
                    {!D.isNew && <div className="small muted">ชำระเงินแล้ว {d.seatsTaken} ที่นั่ง · เหลือ {Math.max(0, d.seats - d.seatsTaken)} ที่นั่ง</div>}
                  </FRow>
                )}
                <FRow label="ชื่อปุ่ม"><TextInput value={d.buyLabel} onChange={(v) => D.set('buyLabel', v)} maxLength={20} /></FRow>
              </Card>
              <Card title="กำหนดการสำคัญ" desc="แสดงบนหน้ารายละเอียด และใช้คำนวณป้าย “เหลือ X วัน” อัตโนมัติ">
                <FRow label="ช่วงรับสมัคร" required>
                  <div className="grid2">
                    <Field label="เปิดรับสมัคร"><input type="date" className="input" value={d.openDate} onChange={(e) => D.set('openDate', e.target.value)} /></Field>
                    <Field label="ปิดรับสมัคร" required><input type="date" className="input" value={d.closeDate} onChange={(e) => D.set('closeDate', e.target.value)} /></Field>
                  </div>
                </FRow>
                <FRow label="วันจัดกิจกรรม" required>
                  <div className="grid2">
                    <Field label="วันเริ่ม"><input type="date" className="input" value={d.eventStart} onChange={(e) => D.set('eventStart', e.target.value)} /></Field>
                    <Field label="วันสิ้นสุด" help="ถ้าจัดวันเดียวไม่ต้องกรอก"><input type="date" className="input" value={d.eventEnd} onChange={(e) => D.set('eventEnd', e.target.value)} /></Field>
                  </div>
                </FRow>
                <FRow label="ประกาศรายชื่อผู้มีสิทธิ์" hint="เปิดเมื่อกิจกรรมมีการคัดเลือก">
                  <Toggle checked={d.announceShow} onChange={(v) => D.set('announceShow', v)} label="มีวันประกาศรายชื่อ" />
                  {d.announceShow && <input type="date" className="input" style={{ maxWidth: 220 }} value={d.announceDate} onChange={(e) => D.set('announceDate', e.target.value)} />}
                </FRow>
                <FRow label="วันสำคัญอื่นๆ">
                  <Repeater items={d.extraDates} onChange={(v) => D.set('extraDates', v)} max={5} collapsible={false} addLabel="เพิ่มวันสำคัญ" title={(x) => x.label || 'วันสำคัญ'} newItem={() => ({ label: '', date: '' })}
                    render={(x, up) => (<div className="grid2"><Field label="ชื่อ"><TextInput value={x.label} onChange={(v) => up({ label: v })} placeholder="เช่น ปฐมนิเทศ" /></Field><Field label="วันที่"><input type="date" className="input" value={x.date} onChange={(e) => up({ date: e.target.value })} /></Field></div>)} />
                </FRow>
              </Card>
            </>
          )}
          {tab === 'about' && (
            <Card>
              <FRow label="รูปปก" required hint="แนะนำ 1200×600 px"><ImageInput value={d.cover} onChange={(v) => D.set('cover', v)} ratio="2/1" /></FRow>
              <FRow label="เกี่ยวกับค่ายและกิจกรรมนี้" hint="รองรับหัวข้อ รายการ ลิงก์ และอีโมจิ"><RichText value={d.about} onChange={(v) => D.set('about', v)} /></FRow>
              <FRow label="รูปกิจกรรม" hint="แกลเลอรีท้ายหน้ารายละเอียด สูงสุด 10 รูป · แนะนำ 1200×800 px">
                <div className="grid3">
                  {d.gallery.map((g, i) => <ImageInput key={g.id} value={g.src} ratio="3/2" onChange={(v) => D.set('gallery', v ? d.gallery.map((x, j) => (j === i ? { ...x, src: v } : x)) : d.gallery.filter((_, j) => j !== i))} />)}
                  {d.gallery.length < 10 && <ImageInput value={null} ratio="3/2" label="เพิ่มรูปกิจกรรม" onChange={(v) => v && D.set('gallery', [...d.gallery, { id: uid(), src: v }])} />}
                </div>
                <div className="help">{d.gallery.length}/10 รูป</div>
              </FRow>
            </Card>
          )}
          {tab === 'seo' && <SeoEditor value={d.seo} onChange={(v) => D.set('seo', v)} fallbackTitle={d.title} path="/services/workshop/..." />}
        </div>
        <div className="side-col">
          <Card title="การเผยแพร่" pad><Seg value={d.status} onChange={(v) => D.set('status', v)} options={[['draft', 'ร่าง'], ['published', 'เผยแพร่']]} /></Card>
          <Card title="ตัวอย่างการ์ด" pad>
            <div className="pv-card">
              <div className="pv-img" style={{ background: '#FFD2C2' }}>{d.cover && <img src={d.cover} alt="" />}{b && b[0] !== 'ok' && <span className="pv-ws-badge">{b[1]}</span>}</div>
              <div className="pv-c">
                {d.faculty && <span className="badge off" style={{ marginBottom: 6 }}>#{d.faculty}</span>}
                <h5>{d.title || 'ชื่อกิจกรรม'}</h5><p>{d.shortDesc}</p>
                <div className="pv-meta">{d.gradeLabel || d.grades.join(', ') || 'ระดับชั้น'} · {Number(d.price) === 0 ? 'ฟรี' : fmtBaht(d.price)}</div>
                <div className="pv-meta">{d.location || 'สถานที่'}</div><div className="pv-meta">ปิดรับสมัคร {fmtShortDate(d.closeDate)}</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
      <SaveBar dirty={D.dirty} onDiscard={D.discard} onSave={() => { const e = validate(); if (e) return toast(e, 'err'); onSaved(D.save()); }} />
    </>
  );
}
function WorkshopOptions() {
  const { db } = useStore();
  const D = useDraft('workshopOptions', 'บริการเสริม › ตัวเลือก Workshop'); const d = D.draft;
  const used = (k, v) => db.workshops.some((w) => (k === 'grades' ? w.grades.includes(v) : k === 'faculties' ? w.faculty === v : w.format === v));
  const provinces = [...new Set(db.workshops.filter((w) => w.status === 'published' && w.province).map((w) => w.province))];
  const block = (k, title, hint) => (
    <FRow label={title} hint={hint}>
      <TagInput value={d[k]} onChange={(v) => D.set(k, v)} placeholder="พิมพ์แล้วกด Enter เพื่อเพิ่ม" />
      {d[k].some((v) => used(k, v)) && <div className="help">มีบางตัวเลือกที่ Workshop ใช้อยู่ ถ้าลบ Workshop นั้นจะไม่มีค่าในช่องนี้</div>}
    </FRow>
  );
  return (
    <>
      <PageHeader title="ตัวเลือกของ Workshop" desc="ค่าที่ใช้ในฟอร์ม Workshop และตัวกรองบนหน้ารายการ" crumbs={[{ label: 'บริการเสริม' }, { label: 'ตัวเลือกของ Workshop' }]} />
      <div className="stack">
        <Card title="ตัวกรองแถวบน">
          {block('faculties', 'คณะ', 'ตัวกรอง “คณะทั้งหมด” และแท็กบนการ์ด')}
          {block('grades', 'ระดับชั้น', 'ตัวกรอง “ระดับชั้นทั้งหมด” เป็นช่วงชั้น')}
          {block('formats', 'รูปแบบ', 'ตัวกรอง “รูปแบบทั้งหมด”')}
        </Card>
        <Card title="ตัวกรองเพิ่มเติม" desc="อยู่ในหน้าต่าง “ตัวกรอง” บนหน้ารายการ">
          <FRow label="ช่วงค่าใช้จ่าย" hint="ระบบจับคู่จากราคาของแต่ละ Workshop เว้นค่าสูงสุดว่าง = ไม่จำกัด">
            <Repeater items={d.priceFilters} onChange={(v) => D.set('priceFilters', v)} max={12} collapsible={false} addLabel="เพิ่มช่วงราคา" title={(x) => x.label || 'ช่วงราคาใหม่'} newItem={() => ({ label: '', min: 0, max: null })}
              render={(x, up) => (<div className="grid3"><Field label="ชื่อที่แสดง"><TextInput value={x.label} onChange={(v) => up({ label: v })} placeholder="1-500 บาท" /></Field><Field label="ต่ำสุด (บาท)"><TextInput type="number" min={0} value={x.min} onChange={(v) => up({ min: v })} /></Field><Field label="สูงสุด (บาท)"><TextInput type="number" min={0} value={x.max ?? ''} onChange={(v) => up({ max: v === '' ? null : v })} placeholder="ไม่จำกัด" /></Field></div>)} />
          </FRow>
          <FRow label="สถานที่" hint="สร้างให้อัตโนมัติจากจังหวัดของ Workshop ที่เผยแพร่อยู่"><div className="chips"><span className="chip on">ทุกจังหวัด</span>{provinces.map((p) => <span key={p} className="chip">{p}</span>)}</div></FRow>
          <FRow label="วันที่ปิดรับสมัคร" hint="ตัวเลือก “น้อยกว่า X วันสุดท้าย” และป้าย “เหลือ X วัน” บนการ์ด">
            <div className="inline-input" style={{ maxWidth: 260 }}><span className="small">น้อยกว่า</span><TextInput type="number" min={1} max={14} value={d.closeSoonDays} onChange={(v) => D.set('closeSoonDays', v)} /><span className="small">วันสุดท้าย</span></div>
          </FRow>
        </Card>
      </div>
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { WorkshopEditor, WorkshopList, WorkshopOptions, wsBadge };
