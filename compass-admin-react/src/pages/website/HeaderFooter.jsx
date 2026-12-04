import React, { useState } from 'react';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { SectionTitle } from '../../components/PageBuilder';
import { Repeater } from '../../components/Repeater';
import { LinkPicker, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar, Tabs } from '../../components/layout';
import { setPendingTab, useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= Header / Footer ================= */
function HeaderFooter() {
  const { db } = useStore(); const go = useNav();
  const D = useDraft('nav', 'หน้าเว็บไซต์ › Header / Footer');
  const [tab, setTab] = useState('header'); const d = D.draft;
  const c = db.settings.contact;
  return (
    <>
      <PageHeader title="Header / Navigation / Footer" desc="เมนูด้านบนและส่วนท้ายที่แสดงทุกหน้า" crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'Header / Navigation / Footer' }]} actions={<HistoryButton filter="หน้าเว็บไซต์ › Header / Footer" />} />
      <Callout><span className="ct">ข้อมูลติดต่อและโซเชียลใน Footer ดึงจาก ตั้งค่าเว็บ › ข้อมูลติดต่อกลาง ส่วนลิงก์นโยบายดึงจากเมนูเงื่อนไขและนโยบาย</span></Callout>
      <div style={{ height: 14 }} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'header', label: 'Header และเมนู' }, { key: 'footer', label: 'Footer' }]} />
      {tab === 'header' && (
        <div className="stack">
          <Card>
            <FRow label="โลโก้" hint="จัดการที่ตั้งค่าเว็บ › ข้อมูลเว็บไซต์"><button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => go('site-config')}>{db.settings.logo ? 'ดู/เปลี่ยนโลโก้' : 'ยังไม่ได้อัปโหลดโลโก้ – ไปอัปโหลด'}</button></FRow>
            <FRow label="ปุ่มตะกร้าสินค้า"><Toggle checked={d.header.cartShow} onChange={(v) => D.set('header.cartShow', v)} label="แสดงไอคอนตะกร้า" /></FRow>
            <FRow label="ชื่อปุ่มเข้าสู่ระบบ"><TextInput value={d.header.loginLabel} onChange={(v) => D.set('header.loginLabel', v)} maxLength={20} /></FRow>
          </Card>
          <SectionTitle title="เมนูหลัก" desc="ลากเพื่อเรียงลำดับ แนะนำไม่เกิน 6 เมนูเพื่อไม่ให้ล้นบนจอเล็ก" />
          <Repeater items={d.header.menu} onChange={(v) => D.set('header.menu', v)} max={7} showToggleKey="show" collapsible={false} addLabel="เพิ่มเมนู" title={(m) => m.label || 'เมนูใหม่'} newItem={() => ({ label: '', link: '', show: true })}
            render={(m, up) => (<div className="grid2"><Field label="ชื่อเมนู" required><TextInput value={m.label} onChange={(v) => up({ label: v })} maxLength={25} /></Field><Field label="ลิงก์ปลายทาง" required><LinkPicker value={m.link} onChange={(v) => up({ link: v })} /></Field></div>)} />
        </div>
      )}
      {tab === 'footer' && (
        <div className="stack">
          <Card>
            <FRow label="โลโก้และคำอธิบายแบรนด์" hint="ดึงจากตั้งค่าเว็บ › ข้อมูลเว็บไซต์"><div className="callout lock"><Icon name="link" size={16} /><div className="ct">{db.settings.description}</div></div></FRow>
            <FRow label="ข้อมูลติดต่อ" hint="ดึงจากข้อมูลติดต่อกลาง: LINE, โทร, อีเมล, เวลาทำการ และโซเชียล">
              <Toggle checked={d.footer.contactShow} onChange={(v) => D.set('footer.contactShow', v)} label="แสดงคอลัมน์ติดต่อเรา" />
              {d.footer.contactShow && <TextInput value={d.footer.contactTitle} onChange={(v) => D.set('footer.contactTitle', v)} maxLength={30} />}
              <div className="small muted">LINE: {c.lineId} · โทร: {c.phone} · อีเมล: {c.email} · {c.hours}</div>
              <button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => { setPendingTab('contact'); go('site-config'); }}>แก้ไขข้อมูลติดต่อกลาง</button>
            </FRow>
            <FRow label="ลิงก์ติดต่องานองค์กร" hint="ลิงก์ไปที่ฟอร์มติดต่อองค์กรในหน้าติดต่อเรา"><Toggle checked={d.footer.corpShow} onChange={(v) => D.set('footer.corpShow', v)} label="แสดง" />{d.footer.corpShow && <TextInput value={d.footer.corpLabel} onChange={(v) => D.set('footer.corpLabel', v)} maxLength={40} />}</FRow>
            <FRow label="ลิงก์นโยบาย" hint="แสดงนโยบายที่เปิด “แสดงใน Footer” จากเมนูเงื่อนไขและนโยบาย"><Toggle checked={d.footer.policyShow} onChange={(v) => D.set('footer.policyShow', v)} label="แสดง" /><div className="small muted">{db.policies.filter((p) => p.footer && p.status === 'published').map((p) => p.title).join(' · ') || 'ยังไม่มี'}</div></FRow>
            <FRow label="ข้อความลิขสิทธิ์" required><TextInput value={d.footer.copyright} onChange={(v) => D.set('footer.copyright', v)} maxLength={100} /></FRow>
          </Card>
          <SectionTitle title="คอลัมน์ลิงก์" desc="สูงสุด 3 คอลัมน์ คอลัมน์ละไม่เกิน 6 ลิงก์" />
          <Repeater items={d.footer.columns} onChange={(v) => D.set('footer.columns', v)} max={3} addLabel="เพิ่มคอลัมน์" title={(c2) => c2.title || 'คอลัมน์ใหม่'} newItem={() => ({ title: '', links: [] })}
            render={(col, up) => (
              <div className="stack" style={{ gap: 10 }}>
                <Field label="หัวคอลัมน์" required><TextInput value={col.title} onChange={(v) => up({ title: v })} maxLength={25} /></Field>
                <Field label="ลิงก์">
                  <Repeater items={col.links} onChange={(v) => up({ links: v })} max={6} collapsible={false} addLabel="เพิ่มลิงก์" title={(l) => l.label || 'ลิงก์ใหม่'} newItem={() => ({ label: '', link: '' })}
                    render={(l, upl) => (<div className="grid2"><Field label="ชื่อลิงก์"><TextInput value={l.label} onChange={(v) => upl({ label: v })} maxLength={30} /></Field><Field label="ปลายทาง"><LinkPicker value={l.link} onChange={(v) => upl({ link: v })} /></Field></div>)} />
                </Field>
              </div>
            )} />
        </div>
      )}
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { HeaderFooter };
