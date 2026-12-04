import React, { useState } from 'react';
import { DataTable } from '../../components/DataTable';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { SeoEditor } from '../../components/SeoEditor';
import { Chips, ImageInput, Seg, Select, TagInput, TextArea, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, Modal, PageHeader, SaveBar, StatusBadge, Tabs } from '../../components/layout';
import { cx, fmtDateTime } from '../../lib/utils';
import { setPendingTab, takeTab, useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= ติดต่อเรา ================= */
const SOCIAL_ICON = { Facebook: 'f', LINE: 'L', Instagram: '◎', TikTok: '♪', YouTube: '▶', X: 'X', LinkedIn: 'in' };
function PageContact() {
  const { db } = useStore(); const go = useNav();
  const D = useDraft('pages.contact', 'หน้าเว็บไซต์ › ติดต่อเรา');
  const d = D.draft; const f = d.form;
  const [tab, setTab] = useState(() => takeTab('inbox'));
  const newCount = db.inquiries.filter((i) => i.status === 'new').length;
  const activeBranches = db.branches.filter((b) => b.status === 'active');
  const socials = db.settings.socials.filter((x) => x.show);
  return (
    <>
      <PageHeader title="ติดต่อเรา" desc="คำขอติดต่องานจากองค์กร การแสดงสาขาและโซเชียล ฟอร์มติดต่อ และแบนเนอร์" crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'ติดต่อเรา' }]} actions={<HistoryButton filter="หน้าเว็บไซต์ › ติดต่อเรา" />} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'inbox', label: 'คำขอที่ได้รับ', count: newCount }, { key: 'branch', label: 'การแสดงสาขาและโซเชียล' }, { key: 'form', label: 'ฟอร์มติดต่อองค์กร' }, { key: 'banner', label: 'แบนเนอร์' }, { key: 'seo', label: 'SEO' }]} />
      {tab !== 'inbox' && <><Callout><span className="ct">ข้อมูลสาขาแก้ที่เมนูสาขา ส่วนโซเชียลมีเดียแก้ที่ ตั้งค่าเว็บ › ข้อมูลติดต่อกลาง</span></Callout><div style={{ height: 14 }} /></>}
      {tab === 'banner' && (
        <Card>
          <FRow label="หัวข้อแบนเนอร์" required><TextInput value={d.bannerTitle} onChange={(v) => D.set('bannerTitle', v)} maxLength={50} /></FRow>
          <FRow label="ภาพประกอบ" hint="แสดงด้านซ้ายของหัวข้อ · PNG พื้นใส 400×300 px"><div style={{ maxWidth: 280 }}><ImageInput value={d.bannerImage} onChange={(v) => D.set('bannerImage', v)} ratio="4/3" /></div></FRow>
        </Card>
      )}
      {tab === 'branch' && (
        <div className="stack">
          <Card title="สาขา" desc="แต่ละสาขาเป็นแท็บด้านบน ผู้ใช้กดเพื่อสลับดูที่อยู่และแผนที่ สาขาที่ติ๊ก “สำนักงานใหญ่” จะเปิดเป็นแท็บแรก">
            <FRow label="หัวข้อส่วนที่อยู่"><TextInput value={d.branchHeading} onChange={(v) => D.set('branchHeading', v)} maxLength={30} /></FRow>
            <FRow label="ข้อมูลที่แสดงในแต่ละสาขา">
              <Toggle checked={d.showPhoto} onChange={(v) => D.set('showPhoto', v)} label="รูปสาขา" />
              <Toggle checked={d.showHours} onChange={(v) => D.set('showHours', v)} label="วันเวลาทำการ" />
              <Toggle checked={d.showMap} onChange={(v) => D.set('showMap', v)} label="แผนที่ Google Maps" />
              <Toggle checked={d.showNearby} onChange={(v) => D.set('showNearby', v)} label="สถานที่ใกล้เคียง (ดีไซน์ใหม่ไม่มีส่วนนี้)" />
            </FRow>
            <FRow label={`แท็บสาขา (${activeBranches.length})`} hint="เรียงตามลำดับในเมนูสาขา">
              <div className="chips">{activeBranches.map((b) => <span key={b.id} className={cx('chip', b.isHQ && 'on')}>{b.name}{b.isHQ ? ' (สำนักงานใหญ่)' : ''}</span>)}</div>
              <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => go('branches')}><Icon name="external" size={16} />ไปจัดการสาขา</button>
            </FRow>
          </Card>
          <Card title="โซเชียลมีเดีย" desc="แสดงใต้ปุ่มติดต่องานสำหรับองค์กร ดึงจากตั้งค่าเว็บ › ข้อมูลติดต่อกลาง">
            <FRow label="แสดงส่วนนี้"><Toggle checked={d.socialShow} onChange={(v) => D.set('socialShow', v)} label="แสดง" /></FRow>
            <FRow label="หัวข้อ"><TextInput value={d.socialTitle} onChange={(v) => D.set('socialTitle', v)} maxLength={30} /></FRow>
            <FRow label={`ช่องทางที่แสดง (${socials.length})`}>
              <div className="grid2">{socials.map((x) => <div key={x.id} className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><span className="avatar" style={{ width: 26, height: 26, fontSize: 12, borderRadius: 6 }}>{SOCIAL_ICON[x.platform] || '•'}</span><span><b style={{ fontWeight: 500 }}>{x.handle || x.platform}</b> <span className="small muted">{x.platform}</span></span></div>)}</div>
              <button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => { setPendingTab('contact'); go('site-config'); }}>แก้ไขช่องทางโซเชียล</button>
            </FRow>
          </Card>
        </div>
      )}
      {tab === 'form' && (
        <div className="split">
          <div className="stack">
            <Card title="ปุ่มและหัวฟอร์ม" desc="ฟอร์มเปิดเป็นหน้าต่างเมื่อกดปุ่มบนหน้าติดต่อเรา">
              <FRow label="เปิดรับคำขอ"><Toggle checked={f.show} onChange={(v) => D.set('form.show', v)} label="แสดงปุ่มและฟอร์มบนหน้าเว็บ" /></FRow>
              <FRow label="ชื่อปุ่มบนหน้าติดต่อเรา" required><TextInput value={f.buttonLabel} onChange={(v) => D.set('form.buttonLabel', v)} maxLength={40} /></FRow>
              <FRow label="หัวข้อฟอร์ม" required><TextInput value={f.title} onChange={(v) => D.set('form.title', v)} maxLength={60} /></FRow>
            </Card>
            <Card title="ช่องกรอกข้อมูล" desc="ช่องข้อมูลคงที่ 5 ช่องตามดีไซน์ แก้ชื่อช่อง ข้อความตัวอย่าง และการบังคับกรอกได้">
              {f.fields.map((x, i) => (
                <FRow key={x.key} label={x.label || x.key} hint={{ name: 'บังคับกรอกเสมอ', company: '', channel: 'ผู้ติดต่อเลือกก่อนว่าจะให้ติดต่อกลับทางไหน แล้วกรอกเบอร์หรืออีเมล ระบบตรวจรูปแบบให้อัตโนมัติ', message: 'ช่องข้อความยาว', file: 'กล่องวางไฟล์ เช่น หนังสือเชิญ' }[x.key]}>
                  <div className="grid2">
                    <Field label="ชื่อช่อง"><TextInput value={x.label} onChange={(v) => D.set(`form.fields.${i}.label`, v)} maxLength={50} /></Field>
                    <Field label="ข้อความตัวอย่างในช่อง"><TextInput value={x.placeholder} onChange={(v) => D.set(`form.fields.${i}.placeholder`, v)} maxLength={60} /></Field>
                  </div>
                  {x.key === 'channel' && <Field label="ตัวเลือกช่องทาง"><div className="chips">{f.channelOptions.map((o) => <span key={o} className="chip on">{o}</span>)}</div></Field>}
                  <Toggle checked={x.required} disabled={x.locked} onChange={(v) => D.set(`form.fields.${i}.required`, v)} label="บังคับกรอก" />
                </FRow>
              ))}
            </Card>
            <Card title="การแนบไฟล์">
              <FRow label="ประเภทไฟล์ที่รับ"><Chips value={f.fileTypes} onChange={(v) => D.set('form.fileTypes', v)} options={['PDF', 'JPG', 'JPEG', 'PNG', 'DOCX']} /></FRow>
              <FRow label="ขนาดและจำนวน">
                <div className="grid2">
                  <Field label="ขนาดสูงสุดต่อไฟล์ (MB)"><TextInput type="number" min={1} max={25} value={f.fileMaxMb} onChange={(v) => D.set('form.fileMaxMb', v)} /></Field>
                  <Field label="จำนวนไฟล์สูงสุด"><TextInput type="number" min={1} max={10} value={f.fileMaxCount} onChange={(v) => D.set('form.fileMaxCount', v)} /></Field>
                </div>
              </FRow>
            </Card>
            <Card title="การส่งและการแจ้งเตือน">
              <FRow label="ชื่อปุ่มส่ง"><TextInput value={f.submitLabel} onChange={(v) => D.set('form.submitLabel', v)} maxLength={20} /></FRow>
              <FRow label="ข้อความหลังส่งสำเร็จ"><TextInput value={f.successTitle} onChange={(v) => D.set('form.successTitle', v)} maxLength={40} /><TextArea value={f.successMsg} onChange={(v) => D.set('form.successMsg', v)} rows={2} maxLength={200} /></FRow>
              <FRow label="อีเมลรับแจ้งเตือน" hint="ระบบส่งอีเมลแจ้งทีมงานทุกครั้งที่มีคำขอใหม่ พิมพ์แล้วกด Enter"><TagInput value={f.notifyEmails} onChange={(v) => D.set('form.notifyEmails', v)} placeholder="name@compass-ed.com" /></FRow>
            </Card>
          </div>
          <div className="side-col">
            <Card title="ตัวอย่างฟอร์ม" pad>
              <div className="stack" style={{ gap: 10 }}>
                <b style={{ fontSize: 16 }}>{f.title}</b>
                {f.fields.map((x) => (
                  <div key={x.key} className="field">
                    <label>{x.label}{x.required && <span className="req"> *</span>}</label>
                    {x.key === 'message' ? <textarea className="textarea" rows={2} placeholder={x.placeholder} disabled />
                      : x.key === 'file' ? <div className="img-in" style={{ minHeight: 70 }}><Icon name="upload" size={18} /><span className="small">{x.placeholder}</span><span className="small">{f.fileTypes.join(', ')} · ไม่เกิน {f.fileMaxMb} MB</span></div>
                      : x.key === 'channel' ? <div className="inline-input"><select className="select" disabled style={{ width: 130 }}>{f.channelOptions.map((o) => <option key={o}>{o}</option>)}</select><input className="input" placeholder={x.placeholder} disabled /></div>
                      : <input className="input" placeholder={x.placeholder} disabled />}
                  </div>
                ))}
                <button className="btn primary" disabled style={{ opacity: 1 }}>{f.submitLabel}</button>
              </div>
            </Card>
          </div>
        </div>
      )}
      {tab === 'inbox' && <Inbox />}
      {tab === 'seo' && <SeoEditor value={d.seo} onChange={(v) => D.set('seo', v)} fallbackTitle="ติดต่อเรา" path="/contact" />}
      {tab !== 'inbox' && <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />}
    </>
  );
}
function Inbox() {
  const { db, mutate, toast } = useStore();
  const [q, setQ] = useState(''); const [st, setSt] = useState(''); const [open, setOpen] = useState(null);
  const rows = db.inquiries.filter((i) => (!st || i.status === st) && (!q || (i.contact + i.company + i.name).toLowerCase().includes(q.toLowerCase())));
  const cur = open && db.inquiries.find((i) => i.id === open);
  const setItem = (patch, action) => mutate((d) => ({ ...d, inquiries: d.inquiries.map((i) => (i.id === open ? { ...i, ...patch } : i)) }), 'หน้าเว็บไซต์ › ติดต่อเรา › คำขอ', action);
  const contactLink = (i) => (i.channel === 'อีเมล' ? <a href={'mailto:' + i.contact}>{i.contact}</a> : <a href={'tel:' + i.contact.replace(/[^\d+]/g, '')}>{i.contact}</a>);
  return (
    <Card>
      <div className="toolbar">
        <div className="grow"><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาชื่อบริษัท ชื่อผู้ติดต่อ เบอร์ หรืออีเมล" /></div>
        <Select value={st} onChange={setSt} placeholder="สถานะทั้งหมด" options={[['new', 'ใหม่'], ['contacting', 'กำลังติดต่อ'], ['closed', 'ปิดเรื่องแล้ว']]} style={{ width: 170 }} />
        <button className="btn" onClick={() => toast('ส่งออกไฟล์ Excel (ตัวอย่าง)')}><Icon name="download" size={16} />Export Excel</button>
      </div>
      <DataTable rows={rows} onRowClick={(r) => { setOpen(r.id); if (r.status === 'new') mutate((d) => ({ ...d, inquiries: d.inquiries.map((i) => (i.id === r.id ? { ...i, status: 'contacting' } : i)) })); }}
        columns={[
          { key: 'at', label: 'วันที่ส่ง', render: (r) => fmtDateTime(r.at), w: 140 },
          { key: 'company', label: 'บริษัท', render: (r) => <b>{r.company}</b> },
          { key: 'name', label: 'ผู้มาติดต่อ' },
          { key: 'contact', label: 'ให้ติดต่อกลับทาง', render: (r) => <><span className={cx('badge', r.channel === 'อีเมล' ? 'info' : 'pri')}>{r.channel}</span><div className="small" style={{ marginTop: 2 }}>{r.contact}</div></> },
          { key: 'files', label: 'ไฟล์แนบ', render: (r) => (r.files.length ? <span className="badge off"><Icon name="file" size={12} />{r.files.length}</span> : '-') },
          { key: 'status', label: 'สถานะ', render: (r) => <StatusBadge status={r.status} /> },
        ]} empty={<><b>ยังไม่มีคำขอ</b>เมื่อมีองค์กรส่งฟอร์มเข้ามา รายการจะแสดงที่นี่</>} />
      {cur && (
        <Modal drawer title={cur.company} onClose={() => setOpen(null)}>
          <div className="stack">
            <dl className="kv">
              <dt>วันที่ส่ง</dt><dd>{fmtDateTime(cur.at)}</dd><dt>ผู้มาติดต่อ</dt><dd>{cur.name}</dd>
              <dt>ให้ติดต่อกลับทาง</dt><dd>{cur.channel} · {contactLink(cur)}</dd>
            </dl>
            <Field label="ข้อความที่ต้องการติดต่อ"><div className="card" style={{ padding: 12, whiteSpace: 'pre-line' }}>{cur.message}</div></Field>
            <Field label="ไฟล์แนบ">{cur.files.length === 0 ? <span className="muted">ไม่มีไฟล์แนบ</span> : cur.files.map((fl) => (
              <div key={fl} className="row" style={{ gap: 8, padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 8 }}><Icon name="file" size={16} /><span style={{ flex: 1 }}>{fl}</span><button className="btn sm" onClick={() => toast('ดาวน์โหลดไฟล์ (ตัวอย่าง)')}>ดาวน์โหลด</button></div>
            ))}</Field>
            <Field label="สถานะ"><Seg value={cur.status} onChange={(v) => { setItem({ status: v }, 'เปลี่ยนสถานะคำขอ'); toast('อัปเดตสถานะแล้ว'); }} options={[['new', 'ใหม่'], ['contacting', 'กำลังติดต่อ'], ['closed', 'ปิดเรื่องแล้ว']]} /></Field>
            <Field label="บันทึกภายใน" help="เห็นเฉพาะแอดมิน"><TextArea value={cur.note} onChange={(v) => setItem({ note: v })} placeholder="เช่น นัดคุยวันที่…" /></Field>
          </div>
        </Modal>
      )}
    </Card>
  );
}

export { Inbox, PageContact, SOCIAL_ICON };
