import React, { useState } from 'react';
import { HistoryButton } from '../components/History';
import { Icon } from '../components/Icon';
import { NotifySettings } from '../components/NotificationBell';
import { Repeater } from '../components/Repeater';
import { ImageInput, Select, TextArea, TextInput } from '../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar, Tabs } from '../components/layout';
import { takeTab } from '../store/navigation';
import { useDraft, useStore } from '../store/store';

/* ================= ตั้งค่าเว็บ ================= */
function SiteConfig() {
  const { reset, confirm, toast } = useStore();
  const D = useDraft('settings', 'ตั้งค่าเว็บ'); const d = D.draft;
  const [tab, setTab] = useState(() => takeTab('general'));
  return (
    <>
      <PageHeader title="ตั้งค่าเว็บ" desc="ข้อมูลกลางที่ทุกหน้าดึงไปใช้ แก้ที่นี่ที่เดียว" crumbs={[{ label: 'ตั้งค่าเว็บ' }]} actions={<HistoryButton filter="ตั้งค่าเว็บ" />} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'general', label: 'ข้อมูลเว็บไซต์' }, { key: 'contact', label: 'ข้อมูลติดต่อกลาง' }, { key: 'notify', label: 'การแจ้งเตือน' }, { key: 'seo', label: 'SEO ทั้งเว็บ' }, { key: 'proto', label: 'ข้อมูลตัวอย่าง' }]} />
      {tab === 'general' && (
        <Card>
          <FRow label="ชื่อเว็บไซต์" required><TextInput value={d.siteName} onChange={(v) => D.set('siteName', v)} maxLength={40} /></FRow>
          <FRow label="โลโก้" hint="แสดงที่ Header และ Footer · SVG หรือ PNG พื้นใส"><div style={{ maxWidth: 260 }}><ImageInput value={d.logo} onChange={(v) => D.set('logo', v)} ratio="3/1" /></div></FRow>
          <FRow label="Favicon" hint="ไอคอนบนแท็บเบราว์เซอร์ · 512×512 px"><div style={{ width: 110 }}><ImageInput value={d.favicon} onChange={(v) => D.set('favicon', v)} ratio="1/1" label="ไอคอน" /></div></FRow>
          <FRow label="คำอธิบายแบรนด์" hint="แสดงใต้โลโก้ใน Footer"><TextArea value={d.description} onChange={(v) => D.set('description', v)} rows={3} maxLength={200} /></FRow>
        </Card>
      )}
      {tab === 'contact' && (
        <div className="stack">
          <Callout>ใช้แสดงที่: <b>Footer</b> และส่วน <b>โซเชียลมีเดีย</b> ในหน้าติดต่อเรา · เบอร์และเวลาทำการของแต่ละสาขาจัดการแยกที่เมนูสาขา</Callout>
          <Card title="ช่องทางติดต่อ">
            <FRow label="เบอร์โทรหลัก" required><TextInput value={d.contact.phone} onChange={(v) => D.set('contact.phone', v)} icon="phone" /></FRow>
            <FRow label="อีเมลหลัก" required><TextInput type="email" value={d.contact.email} onChange={(v) => D.set('contact.email', v)} icon="mail" /></FRow>
            <FRow label="เวลาทำการ (ข้อความ)" hint="แสดงใน Footer"><TextInput value={d.contact.hours} onChange={(v) => D.set('contact.hours', v)} /></FRow>
          </Card>
          <Card title="LINE Official Account">
            <FRow label="LINE ID" required><TextInput value={d.contact.lineId} onChange={(v) => D.set('contact.lineId', v)} placeholder="@idealcompass" /></FRow>
            <FRow label="ลิงก์เพิ่มเพื่อน"><TextInput value={d.contact.lineUrl} onChange={(v) => D.set('contact.lineUrl', v)} placeholder="https://line.me/R/ti/p/@..." icon="link" /></FRow>
            <FRow label="QR Code" hint="JPG หรือ PNG ไม่เกิน 2 MB"><div style={{ width: 160 }}><ImageInput value={d.contact.lineQr} onChange={(v) => D.set('contact.lineQr', v)} ratio="1/1" label="QR Code" /></div></FRow>
          </Card>
          <Card title="โซเชียลมีเดีย" desc="ไอคอนใน Footer และรายการในหน้าติดต่อเรา เรียงตามลำดับนี้">
            <div className="card-pad">
              <Repeater items={d.socials} onChange={(v) => D.set('socials', v)} max={8} showToggleKey="show" collapsible={false} addLabel="เพิ่มช่องทาง" title={(s) => `${s.platform || 'ช่องทางใหม่'}${s.handle ? ' · ' + s.handle : ''}`} newItem={() => ({ platform: 'Facebook', handle: '', url: '', show: true })}
                render={(s, up) => (<div className="grid3"><Field label="แพลตฟอร์ม"><Select value={s.platform} onChange={(v) => up({ platform: v })} options={['Facebook', 'Instagram', 'LINE', 'TikTok', 'YouTube', 'X', 'LinkedIn']} /></Field><Field label="ชื่อที่แสดง" help="เช่น iDeal Compass, @idealcompass"><TextInput value={s.handle} onChange={(v) => up({ handle: v })} maxLength={40} /></Field><Field label="ลิงก์"><TextInput value={s.url} onChange={(v) => up({ url: v })} placeholder="https://" /></Field></div>)} />
            </div>
          </Card>
        </div>
      )}
      {tab === 'notify' && <NotifySettings d={d} set={D.set} />}
      {tab === 'seo' && (
        <Card desc="ค่าเริ่มต้นของทุกหน้า หน้าไหนไม่ได้ตั้ง SEO ของตัวเอง จะใช้ค่านี้">
          <FRow label="ข้อความต่อท้าย title" hint="เช่น “ | Compass”"><TextInput value={d.seo.titleSuffix} onChange={(v) => D.set('seo.titleSuffix', v)} /></FRow>
          <FRow label="Meta description เริ่มต้น"><TextArea value={d.seo.description} onChange={(v) => D.set('seo.description', v)} maxLength={160} /></FRow>
          <FRow label="รูปตอนแชร์เริ่มต้น" hint="1200×630 px"><div style={{ maxWidth: 360 }}><ImageInput value={d.seo.ogImage} onChange={(v) => D.set('seo.ogImage', v)} ratio="1200/630" /></div></FRow>
        </Card>
      )}
      {tab === 'proto' && (
        <Card title="ข้อมูลตัวอย่างของ Prototype" pad>
          <p className="muted" style={{ marginTop: 0 }}>Prototype นี้เก็บการแก้ไขไว้ในเบราว์เซอร์ของคุณเท่านั้น กดปุ่มด้านล่างเพื่อล้างทุกอย่างกลับเป็นข้อมูลตั้งต้นจาก Figma</p>
          <button className="btn danger" onClick={async () => { if (await confirm({ title: 'รีเซ็ตข้อมูลทั้งหมด?', message: 'การแก้ไขทั้งหมดใน Prototype จะหายไป และกลับเป็นข้อมูลตั้งต้น', okLabel: 'รีเซ็ต', danger: true })) { reset(); toast('รีเซ็ตข้อมูลแล้ว'); } }}><Icon name="refresh" size={16} />รีเซ็ตข้อมูลตัวอย่าง</button>
        </Card>
      )}
      {tab !== 'proto' && <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />}
    </>
  );
}

export { SiteConfig };
