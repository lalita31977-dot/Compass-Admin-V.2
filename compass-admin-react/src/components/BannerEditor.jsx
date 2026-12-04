import React, { useState, Fragment } from 'react';
import { Repeater } from './Repeater';
import { ImageInput, LinkPicker, Seg, TextArea, TextInput, Toggle } from './inputs';
import { Card, FRow, Field } from './layout';
import { cx } from '../lib/utils';

/* ================= banner editor ================= */
function BannerPreview({ b, mobile }) {
  const img = mobile ? (b.imgMobile || b.imgDesktop) : b.imgDesktop;
  return (
    <div className={cx('pv-hero', mobile && 'mobile')}>
      {img && <img src={img} alt="" />}
      <div className="pv-in">
        {b.labelShow && b.label && <span className="pv-lb">{b.label}</span>}
        {b.headShow && <h4>{b.parts.map((p) => <Fragment key={p.id}>{p.newline && <br />}<span className={p.type === 'highlight' ? 'hl' : ''}>{p.text}</span>{' '}</Fragment>)}</h4>}
        {b.descShow && b.desc && <p>{b.desc}</p>}
        {b.ctaShow && b.ctas.length > 0 && <div className="pv-cta">{b.ctas.map((c) => <span key={c.id} className={c.style === 'secondary' ? 'sec' : ''}>{c.label || 'ปุ่ม'}</span>)}</div>}
      </div>
    </div>
  );
}
function BannerEditor({ value: b, onChange, nameHint }) {
  const set = (k, v) => onChange({ ...b, [k]: v });
  const [pv, setPv] = useState('desktop');
  return (
    <div className="stack">
      <Card title="ตัวอย่างการแสดงผล" actions={<Seg value={pv} onChange={setPv} options={[['desktop', 'Desktop'], ['mobile', 'Mobile']]} />} pad>
        <BannerPreview b={b} mobile={pv === 'mobile'} />
      </Card>
      <Card>
        <FRow label="รูปภาพพื้นหลัง" required hint="อัปโหลดรูป Desktop และ Mobile แยกกัน เพื่อให้แสดงผลเหมาะกับทุกอุปกรณ์ ถ้าไม่ใส่ Mobile ระบบจะใช้รูป Desktop แทน">
          <div className="grid2">
            <Field label="Desktop" required><ImageInput value={b.imgDesktop} onChange={(v) => set('imgDesktop', v)} ratio="36/12" hint="แนะนำ 1440×480 px · JPG, PNG, WebP · ไม่เกิน 5 MB" /></Field>
            <Field label="Mobile"><ImageInput value={b.imgMobile} onChange={(v) => set('imgMobile', v)} ratio="2/1" hint="แนะนำ 750×375 px · JPG, PNG, WebP · ไม่เกิน 5 MB" /></Field>
          </div>
        </FRow>
        <FRow label="ชื่อแบนเนอร์" required hint={nameHint || 'ใช้เรียกภายในระบบ ไม่แสดงบนหน้าเว็บ'}>
          <TextInput value={b.name} onChange={(v) => set('name', v)} placeholder="เช่น แบนเนอร์หน้า Home" maxLength={80} />
        </FRow>
        <FRow label="ป้ายกำกับ" hint="ข้อความขนาดเล็กเหนือหัวข้อหลัก">
          <Toggle checked={b.labelShow} onChange={(v) => set('labelShow', v)} label="แสดงป้ายกำกับ" />
          {b.labelShow && <TextInput value={b.label} onChange={(v) => set('label', v)} placeholder="เช่น โปรโมชันเดือนนี้" maxLength={40} />}
        </FRow>
        <FRow label="หัวข้อหลัก" required hint="แบ่งเป็นส่วนๆ เพื่อเลือกสีได้ ส่วนไฮไลท์จะเป็นสีส้มของแบรนด์ ส่วนปกติเป็นสีน้ำเงิน">
          <Toggle checked={b.headShow} onChange={(v) => set('headShow', v)} label="แสดงหัวข้อหลัก" />
          {b.headShow && (
            <Repeater items={b.parts} onChange={(v) => set('parts', v)} min={1} max={4} addLabel="เพิ่มส่วนของหัวข้อ" collapsible={false}
              title={(p, i) => <span className="row" style={{ gap: 8 }}>ส่วนที่ {i + 1}<span className={cx('badge', p.type === 'highlight' ? 'brand' : 'pri')}>{p.type === 'highlight' ? 'ข้อความไฮไลท์' : 'ข้อความปกติ'}</span></span>}
              newItem={() => ({ type: 'normal', text: '', newline: false })}
              render={(p, up, i) => (
                <div className="stack" style={{ gap: 10 }}>
                  <div className="row">
                    <Seg value={p.type} onChange={(v) => up({ type: v })} options={[['normal', 'ข้อความปกติ'], ['highlight', 'ข้อความไฮไลท์']]} />
                    {i > 0 && <Toggle checked={p.newline} onChange={(v) => up({ newline: v })} label="ขึ้นบรรทัดใหม่" />}
                  </div>
                  <TextInput value={p.text} onChange={(v) => up({ text: v })} placeholder="กรอกข้อความ" maxLength={80} />
                </div>
              )} />
          )}
        </FRow>
        <FRow label="คำอธิบาย" hint="ข้อความสั้นๆ ใต้หัวข้อหลัก กด Enter เพื่อขึ้นบรรทัดใหม่">
          <Toggle checked={b.descShow} onChange={(v) => set('descShow', v)} label="แสดงคำอธิบาย" />
          {b.descShow && <TextArea value={b.desc} onChange={(v) => set('desc', v)} placeholder="กรอกคำอธิบาย" maxLength={200} />}
        </FRow>
        <FRow label="ปุ่ม CTA" hint="สูงสุด 2 ปุ่ม แต่ละปุ่มต้องมีชื่อและลิงก์ปลายทาง">
          <Toggle checked={b.ctaShow} onChange={(v) => set('ctaShow', v)} label="แสดงปุ่ม" />
          {b.ctaShow && <CtaList items={b.ctas} onChange={(v) => set('ctas', v)} max={2} />}
        </FRow>
      </Card>
    </div>
  );
}
function CtaList({ items, onChange, max = 2 }) {
  return (
    <Repeater items={items} onChange={onChange} max={max} addLabel="เพิ่มปุ่ม" collapsible={false}
      title={(c, i) => c.label || `ปุ่มที่ ${i + 1}`} newItem={() => ({ label: '', link: '', style: items.length ? 'secondary' : 'primary' })}
      render={(c, up) => (
        <div className="grid2">
          <Field label="ชื่อปุ่ม" required><TextInput value={c.label} onChange={(v) => up({ label: v })} placeholder="เช่น เลือกแพ็คเกจ" maxLength={40} /></Field>
          <Field label="สีปุ่ม"><Seg value={c.style} onChange={(v) => up({ style: v })} options={[['primary', 'ส้ม (หลัก)'], ['secondary', 'น้ำเงิน (รอง)']]} /></Field>
          <Field label="ลิงก์ปลายทาง" required style={{ gridColumn: '1/-1' }}><LinkPicker value={c.link} onChange={(v) => up({ link: v })} /></Field>
        </div>
      )} />
  );
}

export { BannerEditor, BannerPreview, CtaList };
