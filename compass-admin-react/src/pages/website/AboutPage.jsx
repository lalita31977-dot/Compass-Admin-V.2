import React, { useState } from 'react';
import { BannerEditor } from '../../components/BannerEditor';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { PageBuilder, SectionTitle } from '../../components/PageBuilder';
import { Repeater } from '../../components/Repeater';
import { SeoEditor } from '../../components/SeoEditor';
import { SharedNotice } from '../../components/SharedNotice';
import { IconPicker, LinkPicker, Seg, Select, TextArea, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar } from '../../components/layout';
import { fmtBaht } from '../../lib/utils';
import { useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= รู้จัก Compass ================= */
function PageAbout() {
  const { db } = useStore(); const go = useNav();
  const D = useDraft('pages.about', 'หน้าเว็บไซต์ › รู้จัก Compass');
  const [sec, setSec] = useState('hero');
  const S = D.draft.sections;
  const sections = [
    { key: 'hero', label: 'แบนเนอร์หลัก', toggle: false }, { key: 'how', label: 'Compass ทำงานอย่างไร (แผนที่ 5 เกาะ)', kind: 'locked' },
    { key: 'why', label: 'ทำไม Compass ถึงแม่นยำ', kind: 'shared' }, { key: 'roles', label: 'Compass ตอบโจทย์กับใคร', kind: 'shared' },
    { key: 'benefits', label: 'สิ่งที่จะได้รับจาก Compass' }, { key: 'bazi', label: 'รู้จักศาสตร์ BaZi + ลองดู BaZi', isNew: true },
    { key: 'upgrade', label: 'อัปเกรด Compass + เครื่องคำนวณ', kind: 'auto' }, { key: 'sample', label: 'ตัวอย่าง Dashboard' },
    { key: 'pdpa', label: 'ความปลอดภัยของข้อมูล', kind: 'shared' },
    { key: 'seo', label: 'SEO ของหน้า', kind: 'meta', toggle: false },
  ];
  const ELN = Object.fromEntries((S.bazi.elements || []).map((e) => [e.key, e]));
  const [calc, setCalc] = useState({ from: 1, to: 4 });
  const pFrom = db.levels.find((l) => l.id === calc.from).price, pTo = db.levels.find((l) => l.id === calc.to).price;
  const deduct = Math.round(pFrom * db.upgrade.deductPercent / 100);
  return (
    <>
      <PageHeader title="รู้จัก Compass" desc="จัดการเนื้อหาหน้าแนะนำระบบ Compass" crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'รู้จัก Compass' }]} actions={<HistoryButton filter="หน้าเว็บไซต์ › รู้จัก Compass" />} />
      <PageBuilder sections={sections} active={sec} onSelect={setSec} getShow={(k) => (S[k] ? S[k].show : true)} setShow={(k, v) => D.set(`sections.${k}.show`, v)}>
        {sec === 'hero' && <><SectionTitle title="แบนเนอร์หลัก" /><BannerEditor value={D.draft.hero} onChange={(v) => D.set('hero', v)} /></>}
        {['why', 'roles', 'pdpa'].includes(sec) && <SharedNotice which={sec} pageName="หน้ารู้จัก Compass" show={S[sec].show} onShow={(v) => D.set(`sections.${sec}.show`, v)} />}
        {sec === 'how' && (
          <>
            <SectionTitle title="Compass ทำงานอย่างไร" desc="แผนที่เดินเรือ 5 เกาะ ผู้ใช้แตะเกาะเพื่อดูรายละเอียดแต่ละขั้นตอน" />
            <Callout kind="lock">จำนวนขั้นตอนล็อกไว้ที่ 5 เกาะตามภาพแผนที่ แก้ไขได้เฉพาะข้อความของแต่ละเกาะ</Callout>
            <Card>
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.how.show} onChange={(v) => D.set('sections.how.show', v)} label="แสดงบนหน้ารู้จัก Compass" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.how.heading} onChange={(v) => D.set('sections.how.heading', v)} maxLength={60} /></FRow>
              <FRow label="คำแนะนำการใช้งาน" hint="ข้อความเล็กใต้หัวข้อ"><TextArea value={S.how.sub} onChange={(v) => D.set('sections.how.sub', v)} rows={2} maxLength={150} /></FRow>
              <FRow label="ชื่อปุ่มเลื่อนเกาะ">
                <div className="grid2">
                  <Field label="ปุ่มไปข้างหน้า"><TextInput value={S.how.nextLabel} onChange={(v) => D.set('sections.how.nextLabel', v)} maxLength={20} /></Field>
                  <Field label="ปุ่มย้อนกลับ"><TextInput value={S.how.prevLabel} onChange={(v) => D.set('sections.how.prevLabel', v)} maxLength={20} /></Field>
                </div>
              </FRow>
            </Card>
            <Repeater items={S.how.steps} onChange={(v) => D.set('sections.how.steps', v)} locked numbered title={(s) => `${s.island} – ${s.en}`}
              render={(s, up) => (
                <div className="grid2">
                  <Field label="ชื่อเกาะ (แสดงบนแผนที่)" required><TextInput value={s.island} onChange={(v) => up({ island: v })} maxLength={30} /></Field>
                  <Field label="ชื่อขั้นตอน (อังกฤษ)" required><TextInput value={s.en} onChange={(v) => up({ en: v })} maxLength={20} /></Field>
                  <Field label="ชื่อขั้นตอน (ไทย)" required><TextInput value={s.th} onChange={(v) => up({ th: v })} maxLength={30} /></Field>
                  <Field label="คำโปรย"><TextInput value={s.quote} onChange={(v) => up({ quote: v })} maxLength={80} /></Field>
                  <Field label="รายละเอียด" required style={{ gridColumn: '1/-1' }}><TextArea value={s.desc} onChange={(v) => up({ desc: v })} maxLength={300} /></Field>
                </div>
              )} />
          </>
        )}
        {sec === 'benefits' && (
          <>
            <SectionTitle title="สิ่งที่จะได้รับจาก Compass" />
            <Card>
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.benefits.show} onChange={(v) => D.set('sections.benefits.show', v)} label="แสดงบนหน้ารู้จัก Compass" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.benefits.heading} onChange={(v) => D.set('sections.benefits.heading', v)} maxLength={60} /></FRow>
              <FRow label="รายการ" hint="แสดงเป็นการ์ดเรียงแถวเดียว แนะนำ 3–6 รายการ">
                <Repeater items={S.benefits.items} onChange={(v) => D.set('sections.benefits.items', v)} max={6} addLabel="เพิ่มรายการ" title={(x) => x.text || 'รายการใหม่'} newItem={() => ({ icon: 'star', text: '', desc: '' })}
                  render={(x, up) => (<div className="stack" style={{ gap: 10 }}><Field label="ไอคอน"><IconPicker value={x.icon} onChange={(v) => up({ icon: v })} /></Field><div className="grid2"><Field label="หัวข้อ" required><TextInput value={x.text} onChange={(v) => up({ text: v })} maxLength={40} /></Field><Field label="คำอธิบาย"><TextInput value={x.desc} onChange={(v) => up({ desc: v })} maxLength={70} /></Field></div></div>)} />
              </FRow>
            </Card>
          </>
        )}
        {sec === 'bazi' && (
          <>
            <SectionTitle title="รู้จักศาสตร์ BaZi (ปาจื่อ)" desc="ส่วนใหม่ในหน้ารู้จัก Compass: อธิบาย BaZi, ธาตุทั้ง 5 และฟอร์มลองดู BaZi ฟรี" />
            <Callout><span className="ct">ระบบคำนวณธาตุและหยิน/หยางจากวันเวลาเกิดอัตโนมัติ แล้วแสดงข้อความของคาแรกเตอร์ที่ตรงกันจาก 10 แบบด้านล่าง</span></Callout>
            <Card>
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.bazi.show} onChange={(v) => D.set('sections.bazi.show', v)} label="แสดงบนหน้ารู้จัก Compass" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.bazi.heading} onChange={(v) => D.set('sections.bazi.heading', v)} maxLength={60} /></FRow>
              <FRow label="คำอธิบาย"><TextArea value={S.bazi.intro} onChange={(v) => D.set('sections.bazi.intro', v)} rows={3} maxLength={400} /></FRow>
              <FRow label="ปุ่ม"><div className="grid2"><Field label="ชื่อปุ่ม"><TextInput value={S.bazi.ctaLabel} onChange={(v) => D.set('sections.bazi.ctaLabel', v)} maxLength={50} /></Field><Field label="ลิงก์"><LinkPicker value={S.bazi.ctaLink} onChange={(v) => D.set('sections.bazi.ctaLink', v)} /></Field></div></FRow>
              <FRow label="หยิน-หยาง และธาตุทั้ง 5" hint="จำนวนล็อกตามศาสตร์ BaZi (2 สภาวะ, 5 ธาตุ) แก้ได้เฉพาะคำอธิบาย">
                <div className="grid2">{S.bazi.polarity.map((p, i) => <Field key={p.key} label={`${p.glyph} ${p.name}`}><TextInput value={p.desc} onChange={(v) => D.set(`sections.bazi.polarity.${i}.desc`, v)} maxLength={50} /></Field>)}</div>
                <div className="grid3">{S.bazi.elements.map((e, i) => <Field key={e.key} label={`${e.glyph} ${e.name} (${e.en})`}><TextInput value={e.word} onChange={(v) => D.set(`sections.bazi.elements.${i}.word`, v)} maxLength={20} /></Field>)}</div>
              </FRow>
              <FRow label="ทำไม BaZi จึงสำคัญ" hint="การ์ด 4 ใบ">
                <TextInput value={S.bazi.whyHeading} onChange={(v) => D.set('sections.bazi.whyHeading', v)} maxLength={60} />
                <Repeater items={S.bazi.why} onChange={(v) => D.set('sections.bazi.why', v)} max={6} title={(x) => `${x.glyph} ${x.title}`} newItem={() => ({ glyph: '', title: '', desc: '' })}
                  render={(x, up) => (<div className="grid3"><Field label="อักษรจีน"><TextInput value={x.glyph} onChange={(v) => up({ glyph: v })} maxLength={4} /></Field><Field label="หัวข้อ" style={{ gridColumn: 'span 2' }}><TextInput value={x.title} onChange={(v) => up({ title: v })} maxLength={50} /></Field><Field label="คำอธิบาย" style={{ gridColumn: '1/-1' }}><TextArea value={x.desc} onChange={(v) => up({ desc: v })} rows={2} maxLength={200} /></Field></div>)} />
              </FRow>
              <FRow label="ฟอร์มลองดู BaZi" hint="ผู้ใช้กรอก ชื่อจริง สถานที่เกิด วันเกิด และเวลาเกิด แล้วเห็นผลทันที">
                <Toggle checked={S.bazi.formShow} onChange={(v) => D.set('sections.bazi.formShow', v)} label="แสดงฟอร์ม" />
                {S.bazi.formShow && <div className="grid3"><Field label="หัวข้อฟอร์ม"><TextInput value={S.bazi.formTitle} onChange={(v) => D.set('sections.bazi.formTitle', v)} /></Field><Field label="ชื่อปุ่มวิเคราะห์"><TextInput value={S.bazi.formButton} onChange={(v) => D.set('sections.bazi.formButton', v)} /></Field><Field label="ปุ่มดูทั้งหมด"><TextInput value={S.bazi.moreLabel} onChange={(v) => D.set('sections.bazi.moreLabel', v)} /></Field></div>}
                <div className="callout lock"><Icon name="shield" size={16} /><div className="ct">ไม่เก็บข้อมูลที่กรอกลงระบบ ใช้คำนวณผลแล้วทิ้ง เพราะเป็นข้อมูลวันเกิดของเด็ก (PDPA)</div></div>
              </FRow>
            </Card>
            <SectionTitle title="ผล BaZi ทั้ง 10 คาแรกเตอร์" desc="5 ธาตุ × หยิน/หยาง ใช้เป็นผลลัพธ์ของฟอร์ม และหน้าต่าง “ดู Bazi ทั้งหมด 10 รูปแบบ”" />
            <Repeater items={S.bazi.characters} onChange={(v) => D.set('sections.bazi.characters', v)} locked
              title={(c) => <>{(ELN[c.element] || {}).glyph} คนธาตุ{(ELN[c.element] || {}).name} {c.polarity === 'yin' ? 'พลังหยิน' : 'พลังหยาง'} <small>“{c.title}”</small></>}
              render={(c, up) => (
                <div className="stack" style={{ gap: 10 }}>
                  <Field label="คำเปรียบเปรย" required><TextInput value={c.title} onChange={(v) => up({ title: v })} maxLength={60} /></Field>
                  <Field label="ลักษณะนิสัย" required><TextArea value={c.personality} onChange={(v) => up({ personality: v })} rows={2} maxLength={250} /></Field>
                  <Field label="แนวทางการเรียน" required><TextArea value={c.learning} onChange={(v) => up({ learning: v })} rows={2} maxLength={250} /></Field>
                </div>
              )} />
          </>
        )}
        {sec === 'upgrade' && (
          <>
            <SectionTitle title="อัปเกรด Compass" desc="ราคาในเครื่องคำนวณดึงจากแพ็กเกจ Compass และกฎการหักเงินดึงจากเมนูแผนและ Upgrade" />
            <Callout><span className="ct">ราคาในเครื่องคำนวณดึงจากเมนูแพ็กเกจ Compass และกฎการอัปเกรดอัตโนมัติ</span></Callout>
            <Card>
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.upgrade.show} onChange={(v) => D.set('sections.upgrade.show', v)} label="แสดงบนหน้ารู้จัก Compass" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.upgrade.heading} onChange={(v) => D.set('sections.upgrade.heading', v)} maxLength={60} /></FRow>
              <FRow label="คำอธิบายใต้หัวข้อ"><TextInput value={S.upgrade.sub} onChange={(v) => D.set('sections.upgrade.sub', v)} maxLength={100} /></FRow>
              <FRow label="การ์ดจุดเด่น" hint="แสดงด้านซ้ายของเครื่องคำนวณ">
                <Repeater items={S.upgrade.cards} onChange={(v) => D.set('sections.upgrade.cards', v)} max={4} title={(x) => x.title || 'การ์ดใหม่'} newItem={() => ({ title: '', desc: '' })}
                  render={(x, up) => (<div className="stack" style={{ gap: 10 }}><Field label="หัวข้อ" required><TextInput value={x.title} onChange={(v) => up({ title: v })} maxLength={50} /></Field><Field label="คำอธิบาย"><TextArea value={x.desc} onChange={(v) => up({ desc: v })} rows={2} maxLength={200} /></Field></div>)} />
              </FRow>
              <FRow label="ข้อความในเครื่องคำนวณ">
                <div className="grid2">
                  <Field label="หัวข้อเครื่องคำนวณ"><TextInput value={S.upgrade.calcTitle} onChange={(v) => D.set('sections.upgrade.calcTitle', v)} /></Field>
                  <Field label="ขั้นที่ 1"><TextInput value={S.upgrade.step1} onChange={(v) => D.set('sections.upgrade.step1', v)} /></Field>
                  <Field label="ขั้นที่ 2"><TextInput value={S.upgrade.step2} onChange={(v) => D.set('sections.upgrade.step2', v)} /></Field>
                  <Field label="ขั้นที่ 3"><TextInput value={S.upgrade.step3} onChange={(v) => D.set('sections.upgrade.step3', v)} /></Field>
                  <Field label="ข้อความผลลัพธ์"><TextInput value={S.upgrade.resultLabel} onChange={(v) => D.set('sections.upgrade.resultLabel', v)} /></Field>
                  <Field label="ข้อความส่วนที่ประหยัด"><TextInput value={S.upgrade.savingLabel} onChange={(v) => D.set('sections.upgrade.savingLabel', v)} /></Field>
                </div>
              </FRow>
              <FRow label="ทดลองคำนวณ" hint={`หักมูลค่าแพ็กเกจเดิม ${db.upgrade.deductPercent}% ตามกฎการอัปเกรด`}>
                <div className="row">
                  <Select value={calc.from} onChange={(v) => setCalc({ from: Number(v), to: Math.max(Number(v) + 1, calc.to) })} options={db.levels.slice(0, 3).map((l) => [l.id, `${l.code} (${fmtBaht(l.price)})`])} style={{ maxWidth: 200 }} />
                  <Icon name="chevR" />
                  <Select value={calc.to} onChange={(v) => setCalc({ ...calc, to: Number(v) })} options={db.levels.filter((l) => l.id > calc.from).map((l) => [l.id, `${l.code} (${fmtBaht(l.price)})`])} style={{ maxWidth: 200 }} />
                </div>
                <div className="callout info"><Icon name="info" size={16} /><div className="ct">{S.upgrade.resultLabel} <b>{fmtBaht(pTo - deduct)}</b> · {S.upgrade.savingLabel} {fmtBaht(deduct)}</div></div>
                <div className="row"><button className="link-btn" onClick={() => go('upgrade-rules')}>แก้ไขกฎการอัปเกรด</button><button className="link-btn" onClick={() => go('product-compass')}>แก้ไขราคาแพ็กเกจ</button></div>
              </FRow>
            </Card>
          </>
        )}
        {sec === 'sample' && (
          <>
            <SectionTitle title="ตัวอย่าง Dashboard" desc="ข้อมูลตัวอย่างนักเรียนเพื่อโชว์รายงาน แสดงเป็นแถบกดเปิด-ปิดได้" />
            <Card>
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.sample.show} onChange={(v) => D.set('sections.sample.show', v)} label="แสดงบนหน้ารู้จัก Compass" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.sample.heading} onChange={(v) => D.set('sections.sample.heading', v)} maxLength={60} /></FRow>
            </Card>
            <Repeater items={S.sample.students} onChange={(v) => D.set('sections.sample.students', v)} max={5} addLabel="เพิ่มนักเรียนตัวอย่าง" title={(s) => `${s.name} (${s.grade})`}
              newItem={() => ({ name: '', grade: '', target: '', code: '', updated: '', items: [] })}
              render={(s, up) => (
                <div className="stack">
                  <div className="grid3">
                    <Field label="ชื่อนักเรียน" required><TextInput value={s.name} onChange={(v) => up({ name: v })} /></Field>
                    <Field label="ระดับชั้น"><TextInput value={s.grade} onChange={(v) => up({ grade: v })} placeholder="ม.4" /></Field>
                    <Field label="รหัสผลวิเคราะห์"><TextInput value={s.code} onChange={(v) => up({ code: v })} /></Field>
                    <Field label="เป้าหมาย" style={{ gridColumn: 'span 2' }}><TextInput value={s.target} onChange={(v) => up({ target: v })} /></Field>
                    <Field label="ข้อความอัปเดตล่าสุด"><TextInput value={s.updated} onChange={(v) => up({ updated: v })} placeholder="เมื่อวานนี้" /></Field>
                  </div>
                  <Field label="ผลวิเคราะห์ที่แสดงเมื่อกดเปิด">
                    <Repeater items={s.items} onChange={(v) => up({ items: v })} max={6} addLabel="เพิ่มผลวิเคราะห์" title={(x) => `${x.name || 'หัวข้อใหม่'} · ${x.percent}%`}
                      newItem={() => ({ name: '', percent: 80, level: '', kind: 'แนะนำ', text: '' })}
                      render={(x, upx) => (
                        <div className="grid3">
                          <Field label="หัวข้อ" style={{ gridColumn: 'span 2' }}><TextInput value={x.name} onChange={(v) => upx({ name: v })} /></Field>
                          <Field label="เปอร์เซ็นต์"><TextInput type="number" min={0} max={100} value={x.percent} onChange={(v) => upx({ percent: v })} /></Field>
                          <Field label="ระดับ (ข้อความ)"><TextInput value={x.level} onChange={(v) => upx({ level: v })} placeholder="ยอดเยี่ยม" /></Field>
                          <Field label="ประเภทคำแนะนำ" style={{ gridColumn: 'span 2' }}><Seg value={x.kind} onChange={(v) => upx({ kind: v })} options={[['แนะนำ', 'แนะนำ'], ['ข้อควรระวัง', 'ข้อควรระวัง']]} /></Field>
                          <Field label="ข้อความ" style={{ gridColumn: '1/-1' }}><TextInput value={x.text} onChange={(v) => upx({ text: v })} /></Field>
                        </div>
                      )} />
                  </Field>
                </div>
              )} />
          </>
        )}
        {sec === 'seo' && <><Callout><span className="ct">ช่องที่เว้นว่าง ระบบใช้ค่าจาก ตั้งค่าเว็บ › SEO ทั้งเว็บ</span></Callout><div style={{ height: 12 }} /><SeoEditor value={D.draft.seo} onChange={(v) => D.set('seo', v)} fallbackTitle="รู้จัก Compass" path="/about" /></>}
      </PageBuilder>
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { PageAbout };
